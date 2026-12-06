param(
    [Parameter(Mandatory = $true)]
    [Uri]$ProtectedBridge,
    [Uri]$BrowserOrigin = 'https://localhost:3443',
    [ValidateRange(1024, 65535)]
    [int]$WebPort = 3000,
    [ValidateRange(1024, 65535)]
    [int]$AdminPort = 4302
)

$ErrorActionPreference = 'Stop'

function Assert-LoopbackOrigin([Uri]$Origin) {
    if (!$Origin.IsAbsoluteUri -or $Origin.Scheme -ne 'https' -or
        $Origin.Host -notin @('localhost', '127.0.0.1') -or $Origin.IsDefaultPort -or
        $Origin.UserInfo -or $Origin.AbsolutePath -ne '/' -or $Origin.Query -or $Origin.Fragment) {
        throw 'Expected an exact loopback HTTPS origin with a dedicated port.'
    }
}

Assert-LoopbackOrigin $ProtectedBridge
Assert-LoopbackOrigin $BrowserOrigin
if (@($ProtectedBridge.Port, $BrowserOrigin.Port, $WebPort, $AdminPort) | Group-Object | Where-Object Count -gt 1) {
    throw 'Bridge, browser ingress, Web and Admin ports must be distinct.'
}

$bridge = $ProtectedBridge.GetLeftPart([UriPartial]::Authority)
$origin = $BrowserOrigin.GetLeftPart([UriPartial]::Authority)
$http = @{ UseBasicParsing = $true; MaximumRedirection = 0; TimeoutSec = 5 }
$ready = Invoke-WebRequest @http -Uri "$bridge/health/ready"
if ($ready.StatusCode -ne 200 -or ($ready.Content | ConvertFrom-Json).status -ne 'ready' -or
    $ready.Headers['X-Superez-Shared-Environment'] -ne 'canonical') {
    throw 'The protected Shared API bridge did not pass readiness and canonical identity checks.'
}

try {
    Invoke-WebRequest @http -Uri "$bridge/api/v1/admin/auth/me" -Headers @{ Origin = $origin } | Out-Null
    throw 'Expected an unauthenticated Admin session challenge.'
} catch {
    $response = $_.Exception.Response
    if (!$response -or [int]$response.StatusCode -ne 401) { throw }
}

$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$vite = Join-Path $repo 'node_modules/vite/bin/vite.js'
if (!(Test-Path -LiteralPath $vite -PathType Leaf)) { throw 'Vite dependencies are missing.' }
$node = (Get-Command node.exe -CommandType Application).Source
$settings = @{
    SUPEREZ_WEB_PORT = "$WebPort"
    SUPEREZ_API_ORIGIN = $bridge
    SUPEREZ_ADMIN_ORIGIN = "http://127.0.0.1:$AdminPort"
    SUPEREZ_ADMIN_API_ORIGIN = $bridge
    VITE_MARKETPLACE_ENABLED = 'true'
}
$previous = @{}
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
            $start = @{
                FilePath = $node
                WorkingDirectory = Join-Path $repo "apps/$($app.Name)"
                WindowStyle = 'Hidden'
                PassThru = $true
                ArgumentList = @(('"{0}"' -f $vite), '--host', '127.0.0.1', '--port', "$($app.Port)", '--strictPort')
                RedirectStandardOutput = Join-Path $logDir "$($app.Name).out"
                RedirectStandardError = Join-Path $logDir "$($app.Name).err"
            }
            $children += Start-Process @start
        }
    } finally {
        foreach ($key in $previous.Keys) {
            [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process')
        }
    }
    $frontends = @("http://127.0.0.1:$WebPort/", "http://127.0.0.1:$AdminPort/admin/login", "$origin/", "$origin/admin/login")
    $deadline = [DateTime]::UtcNow.AddSeconds(30)
    foreach ($url in $frontends) {
        do {
            if (@($children | Where-Object HasExited).Count) { throw 'A frontend exited during startup.' }
            try {
                $frontendReady = (Invoke-WebRequest @http -Uri $url).StatusCode -eq 200
            } catch { $frontendReady = $false }
            if (!$frontendReady) { Start-Sleep -Milliseconds 250 }
        } while (!$frontendReady -and [DateTime]::UtcNow -lt $deadline)
        if (!$frontendReady) { throw 'Protected frontend ingress did not become ready.' }
    }
    Write-Host "Frontend ready through the protected browser ingress at $origin"
    while ($true) {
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
