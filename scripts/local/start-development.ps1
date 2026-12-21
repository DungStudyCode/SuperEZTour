param([switch]$VerifyOnly)

$ErrorActionPreference = 'Stop'
if ($env:NODE_TLS_REJECT_UNAUTHORIZED -eq '0') { throw 'Shared frontend startup requires Node TLS verification.' }

$workspace = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$device = Join-Path $workspace '.local/g3-device-po-du-g3-001'
$trust = Join-Path $device 'browser-trust.pem'
foreach ($name in 'fullchain.pem','privkey.pem','browser-trust.pem','device.pem','device-key.pem') {
    if (!(Test-Path -LiteralPath (Join-Path $device $name) -PathType Leaf)) { throw 'The Shared API requires a provisioned local device and local HTTPS certificate.' }
}

$runtime = Join-Path $workspace '.local/shared-frontend-runtime'
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
$lock = [IO.File]::Open((Join-Path $runtime 'launcher.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
$runId = [Guid]::NewGuid().ToString('N')
$active = Join-Path $runtime 'active-run'
$stop = Join-Path $runtime "$runId.stop"
$bridge = $null
$config = Join-Path $runtime "$runId.conf"
try {
    foreach ($port in 3443,3000,4302) {
        $probe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$port)
        try { $probe.Start() } catch { throw "Local port $port is already in use. Coordinate with its owner before starting." }
        finally { $probe.Stop() }
    }
    function Test-DockerReady {
        $prev = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        try {
            & docker info --format '{{.ServerVersion}}' 2>$null | Out-Null
            return ($LASTEXITCODE -eq 0)
        } finally {
            $ErrorActionPreference = $prev
        }
    }
    if (!(Test-DockerReady)) {
        $dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
        $derivedExe = if ($dockerCmd) {
            Join-Path (Split-Path (Split-Path (Split-Path $dockerCmd.Source -Parent) -Parent) -Parent) 'Docker Desktop.exe'
        } else { $null }
        $dockerExe = @(
            $derivedExe,
            (Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\Docker Desktop.exe'),
            (Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'),
            (Join-Path $env:LOCALAPPDATA 'Docker\Docker Desktop.exe')
        ) | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
        if (!$dockerExe) { throw 'Docker Engine is not running and Docker Desktop was not found.' }
        Write-Host 'Docker is not running. Starting Docker Desktop and waiting for engine...'
        Start-Process -FilePath $dockerExe | Out-Null
        $dockerDeadline = [DateTime]::UtcNow.AddSeconds(90)
        while (!(Test-DockerReady)) {
            if ([DateTime]::UtcNow -ge $dockerDeadline) {
                throw 'Docker Engine did not become ready within 90 seconds.'
            }
            Start-Sleep -Seconds 2
        }
        Write-Host 'Docker Engine is ready.'
    }
    docker image inspect nginx:alpine --format '{{.Id}}' | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'The local HTTPS bridge image is unavailable.' }

    $random = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($random) } finally { $rng.Dispose() }
    $proof = [BitConverter]::ToString($random).Replace('-','').ToLowerInvariant()
    $template = Join-Path $workspace 'infrastructure/nginx/superez-local-shared-bridge.conf.example'
    $content = [IO.File]::ReadAllText($template)
    # Docker Desktop may also resolve an unreachable IPv6 gateway. Use its current IPv4 address.
    $records = docker run --rm --pull never nginx:alpine getent ahostsv4 host.docker.internal
    $gateway = (($records | Select-Object -First 1) -split '\s+')[0]
    if ($LASTEXITCODE -ne 0 -or $gateway -notmatch '^([0-9]{1,3}\.){3}[0-9]{1,3}$') { throw 'Docker Desktop IPv4 gateway unavailable.' }
    $content = $content.Replace('__LOCAL_GATEWAY_PROOF__',$proof).
        Replace('listen 127.0.0.1:3443 ssl;','listen 3443 ssl;').
        Replace('http://127.0.0.1:3000',"http://${gateway}:3000").
        Replace('http://127.0.0.1:4302',"http://${gateway}:4302").
        Replace('/etc/superez/local-browser/edge-trust.pem','/etc/ssl/certs/ca-certificates.crt')
    [IO.File]::WriteAllText($config,$content,[Text.UTF8Encoding]::new($false))
    [IO.File]::WriteAllText($active,$runId)

    $bridge = docker run --rm -d --pull never --name superez-local-shared-api `
        --label "superez.local.run=$runId" -p '127.0.0.1:3443:3443' `
        --mount "type=bind,source=$device,target=/etc/superez/local-browser,readonly" `
        --mount "type=bind,source=$config,target=/etc/nginx/conf.d/default.conf,readonly" nginx:alpine
    if ($LASTEXITCODE -ne 0 -or $bridge -notmatch '^[a-f0-9]{64}$') { throw 'Could not start the protected local HTTPS bridge.' }

    $deadline = [DateTime]::UtcNow.AddSeconds(12)
    do {
        if (Test-Path -LiteralPath $stop) { return }
        & node --use-system-ca (Join-Path $PSScriptRoot 'shared-frontend-probe.mjs') `
            'https://localhost:3443/api/health/ready' 'ready' 'https://localhost:3443' $trust
        if ($LASTEXITCODE -eq 0) { break }
        if ([DateTime]::UtcNow -ge $deadline) { throw 'The protected Shared API did not become ready.' }
        Start-Sleep -Milliseconds 300
    } while ($true)
    $savedProof = $env:SUPEREZ_LOCAL_GATEWAY_PROOF
    try {
        $env:SUPEREZ_LOCAL_GATEWAY_PROOF = $proof
        & (Join-Path $PSScriptRoot 'start-shared-frontend.ps1') -ProtectedBridge 'https://localhost:3443' `
            -CaFile $trust -StopFile $stop -VerifyOnly:$VerifyOnly
    } finally { $env:SUPEREZ_LOCAL_GATEWAY_PROOF = $savedProof }
} finally {
    try {
        if ($bridge -match '^[a-f0-9]{64}$') {
            docker stop $bridge | Out-Null
            if ($LASTEXITCODE -ne 0) { throw 'Could not stop the launcher bridge.' }
        }
        foreach ($file in $active,$stop,$config) {
            if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file }
        }
    } finally { $lock.Dispose() }
}
