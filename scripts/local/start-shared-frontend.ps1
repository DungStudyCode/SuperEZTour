param(
    [Parameter(Mandatory = $true)]
    [Uri]$ProtectedBridge,
    [Uri]$BrowserOrigin = 'https://localhost:3443',
    [ValidateRange(1024, 65535)]
    [int]$WebPort = 3000,
    [ValidateRange(1024, 65535)]
    [int]$AdminPort = 4302,
    [string]$CaFile,
    [Parameter(Mandatory = $true)]
    [string]$StopFile,
    [switch]$VerifyOnly
)

$ErrorActionPreference = 'Stop'
if ($env:NODE_TLS_REJECT_UNAUTHORIZED -eq '0') {
    throw 'Shared frontend startup requires Node TLS verification.'
}

function Assert-LoopbackOrigin([Uri]$Origin) {
    if (!$Origin.IsAbsoluteUri -or $Origin.Scheme -ne 'https' -or
        $Origin.Host -notin @('localhost', '127.0.0.1') -or $Origin.IsDefaultPort -or
        $Origin.UserInfo -or $Origin.AbsolutePath -ne '/' -or $Origin.Query -or $Origin.Fragment) {
        throw 'Expected an exact loopback HTTPS origin with a dedicated port.'
    }
}

Assert-LoopbackOrigin $ProtectedBridge
Assert-LoopbackOrigin $BrowserOrigin
if ($ProtectedBridge -ne $BrowserOrigin -or $env:SUPEREZ_LOCAL_GATEWAY_PROOF -notmatch '^[a-f0-9]{64}$') {
    throw 'Use the official start-development.ps1 launcher.'
}

$bridge = $ProtectedBridge.GetLeftPart([UriPartial]::Authority)
$origin = $BrowserOrigin.GetLeftPart([UriPartial]::Authority)
$node = (Get-Command node.exe -CommandType Application).Source
if ($CaFile) { $CaFile = (Resolve-Path -LiteralPath $CaFile).Path }
$probe = Join-Path $PSScriptRoot 'shared-frontend-probe.mjs'
function Test-Endpoint([string]$Url, [string]$Kind) {
    & $node --use-system-ca $probe $Url $Kind $origin $CaFile
    return $LASTEXITCODE -eq 0
}

if (!(Test-Endpoint "$bridge/api/health/ready" 'ready')) {
    throw 'The protected Shared API bridge did not pass readiness and canonical identity checks.'
}
if (!(Test-Endpoint "$bridge/api/v1/admin/auth/me" 'auth')) {
    throw 'Expected an unauthenticated Admin session challenge.'
}

$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$vite = Join-Path $repo 'node_modules/vite/bin/vite.js'
$config = Join-Path $PSScriptRoot 'shared-vite.config.js'
if (!(Test-Path -LiteralPath $vite -PathType Leaf)) { throw 'Vite dependencies are missing.' }
$settings = @{
    SUPEREZ_WEB_PORT = "$WebPort"
    SUPEREZ_API_ORIGIN = $bridge
    SUPEREZ_ADMIN_ORIGIN = "http://127.0.0.1:$AdminPort"
    SUPEREZ_ADMIN_API_ORIGIN = $bridge
    VITE_MARKETPLACE_ENABLED = 'true'
}
if ($CaFile) { $settings['NODE_EXTRA_CA_CERTS'] = $CaFile }
$previous = @{}
$previousApp = $env:SUPEREZ_INTERNAL_APP
$children = @()
$logDir = Join-Path $repo '.local/shared-frontend-runtime'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
$lock = [IO.File]::Open((Join-Path $logDir 'startup.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
try {
    foreach ($key in $settings.Keys) {
        $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
        [Environment]::SetEnvironmentVariable($key, $settings[$key], 'Process')
    }
    try {
        foreach ($app in @(@{Name='web'; Port=$WebPort}, @{Name='admin'; Port=$AdminPort})) {
            $env:SUPEREZ_INTERNAL_APP = $app.Name
            $start = @{
                FilePath = $node
                WorkingDirectory = Join-Path $repo "apps/$($app.Name)"
                WindowStyle = 'Hidden'
                PassThru = $true
                ArgumentList = @('--use-system-ca', ('"{0}"' -f $vite), '--config', ('"{0}"' -f $config), '--host', '127.0.0.1', '--port', "$($app.Port)", '--strictPort')
                RedirectStandardOutput = Join-Path $logDir "$($app.Name).out"
                RedirectStandardError = Join-Path $logDir "$($app.Name).err"
            }
            $children += Start-Process @start
        }
    } finally {
        $env:SUPEREZ_INTERNAL_APP = $previousApp
        foreach ($key in $previous.Keys) {
            [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process')
        }
    }
    $frontends = @("$origin/", "$origin/admin/login")
    $deadline = [DateTime]::UtcNow.AddSeconds(30)
    foreach ($url in $frontends) {
        do {
            if (Test-Path -LiteralPath $StopFile) { return }
            if (@($children | Where-Object HasExited).Count) { throw 'A frontend exited during startup.' }
            $frontendReady = Test-Endpoint $url 'frontend'
            if (!$frontendReady) { Start-Sleep -Milliseconds 250 }
        } while (!$frontendReady -and [DateTime]::UtcNow -lt $deadline)
        if (!$frontendReady) { throw 'Protected frontend ingress did not become ready.' }
    }
    Write-Host "Frontend ready through the protected browser ingress at $origin"
    if ($VerifyOnly) { return }
    while (!(Test-Path -LiteralPath $StopFile)) {
        Start-Sleep -Seconds 1
        foreach ($child in $children) {
            $child.Refresh()
            if ($child.HasExited) { throw 'A frontend exited. Check the Shared Frontend runtime logs.' }
        }
    }
} finally {
    foreach ($child in $children) {
        $child.Refresh()
        if (!$child.HasExited) { Stop-Process -InputObject $child }
    }
    $lock.Dispose()
}
