$ErrorActionPreference = 'Stop'

$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$postgres = Join-Path $repo '.local/postgres'
$cluster = Join-Path $postgres 'dev-data'
$pgCtl = Join-Path $postgres 'distribution-17.12-2/pgsql/bin/pg_ctl.exe'
$node = (Get-Command node.exe -CommandType Application).Source
$origin = 'http://localhost:3000'

function Test-Port([int]$port) {
    foreach ($address in @('127.0.0.1', '::1')) {
        $tcp = New-Object Net.Sockets.TcpClient -ArgumentList ([Net.IPAddress]::Parse($address).AddressFamily)
        try { $tcp.Connect([Net.IPAddress]::Parse($address), $port); return $true }
        catch [Net.Sockets.SocketException] { }
        finally { $tcp.Dispose() }
    }
    return $false
}

function Read-Response([string]$url) {
    try {
        $request = [Net.HttpWebRequest]::Create($url)
        $request.Proxy = $null
        $request.AllowAutoRedirect = $false
        $request.Timeout = 2500
        $request.ReadWriteTimeout = 2500
        $request.Headers['Origin'] = $origin
        try { $response = $request.GetResponse() }
        catch [Net.WebException] {
            $response = $_.Exception.Response
            if (!$response) { return $null }
        }
        try {
            $reader = New-Object IO.StreamReader($response.GetResponseStream())
            try { return @{ status = [int]$response.StatusCode; body = $reader.ReadToEnd(); type = $response.ContentType } }
            finally { $reader.Dispose() }
        } finally { $response.Dispose() }
    } catch { return $null }
}

function Test-Api([string]$base, [string]$healthPath) {
    $ready = Read-Response "$base$healthPath"
    $catalog = Read-Response "$base/api/v1/catalog/products?limit=1"
    $inventory = Read-Response "$base/api/v1/admin/catalog/inventory"
    $sse = Read-Response "$base/api/v1/admin/notifications/stream"
    return $ready.status -eq 200 -and $ready.body -match '"status":"ready"' -and
        $catalog.status -eq 200 -and $catalog.type -match 'application/json' -and
        $catalog.body -match '"items":\[' -and $sse.status -eq 401 -and
        $inventory.status -eq 401 -and $inventory.body -match '"code":"AUTH_REQUIRED"'
}

function Test-Admin([string]$base) {
    $page = Read-Response "$base/admin/"
    return $page.status -eq 200 -and $page.body -match '/admin/src/main\.tsx'
}

function Test-Web {
    $page = Read-Response "$origin/marketplace"
    return $page.status -eq 200 -and $page.type -match 'text/html' -and (Test-Admin $origin) -and
        (Test-Api $origin '/api/health/ready')
}

function Test-CustomerVite {
    $page = Read-Response "$origin/"
    $marketplace = Read-Response "$origin/src/pages/Marketplace/paths.js"
    return $page.status -eq 200 -and $page.body -match 'src="/src/main\.jsx(?:\?[^"]*)?"' -and
        $page.body -match 'Super EZ' -and $marketplace.status -eq 200 -and
        $marketplace.body -match '"VITE_MARKETPLACE_ENABLED"\s*:\s*"true"'
}

function Wait-Ready([string]$service, [scriptblock]$check, $process) {
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        if (& $check) { return }
        if ($process) { $process.Refresh(); if ($process.HasExited) { break } }
        Start-Sleep -Milliseconds 500
    }
    throw "$service did not pass readiness. See .local/runtime logs."
}

function Start-ServiceProcess([string]$service, [string]$directory, [string[]]$arguments) {
    return Start-Process -FilePath $node -WorkingDirectory $directory -WindowStyle Hidden -PassThru `
        -ArgumentList $arguments -RedirectStandardOutput (Join-Path $logDir "$service.out") `
        -RedirectStandardError (Join-Path $logDir "$service.err")
}

$version = (& $node --version).Trim()
if ($version -notmatch '^v24\.') { throw 'Unified runtime requires Node.js 24.' }
foreach ($file in @($cluster, $pgCtl, (Join-Path $postgres 'dev.env'), (Join-Path $postgres 'dev-managed.env'),
    (Join-Path $repo 'node_modules/vite/bin/vite.js'))) {
    if (!(Test-Path -LiteralPath $file)) { throw "Required development dependency is missing: $file" }
}
$logDir = Join-Path $repo '.local/runtime'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
try {
    $lock = [IO.File]::Open((Join-Path $logDir 'startup.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
} catch [IO.IOException] {
    throw 'Another development launcher holds the startup lock. Let it finish before retrying.'
}
$started = @()
Push-Location $repo
try {
    if (!(Test-Port 55431)) {
        & $pgCtl start -D $cluster -l (Join-Path $logDir 'postgres.log') -w -t 60
        if ($LASTEXITCODE) { throw 'Development PostgreSQL startup failed.' }
    }
    $apiRunning = Test-Port 3103
    $adminRunning = Test-Port 4302
    $webRunning = Test-Port 3000
    if ($apiRunning -and !(Test-Api 'http://127.0.0.1:3103' '/health/ready')) {
        Start-Sleep -Milliseconds 600
        if (!(Test-Api 'http://127.0.0.1:3103' '/health/ready')) {
            throw 'Port 3103 is occupied by a runtime that does not pass unified readiness. Coordinate with its owner.'
        }
    }
    if ($adminRunning -and !(Test-Admin 'http://127.0.0.1:4302')) {
        throw 'Port 4302 is occupied by an incompatible listener. Coordinate with its owner.'
    }
    if ($webRunning -and !(Test-CustomerVite)) {
        throw 'Port 3000 is occupied by an incompatible listener. Coordinate with its owner.'
    }
    if (!$apiRunning) {
        & $node --env-file=.local/postgres/dev.env --env-file=.local/postgres/dev-managed.env apps/api/tests/support/prepare-development-catalog.ts
        if ($LASTEXITCODE) { throw 'Development Catalog preparation failed.' }
        $settings = @{
            NODE_ENV = 'development'; HOST = '127.0.0.1'; PORT = '3103'; ADMIN_ENABLED = 'true'
            ADMIN_ORIGIN = $origin; ADMIN_LEADS_ENABLED = 'true'; ADMIN_NOTIFICATIONS_ENABLED = 'true'
            DATABASE_SSL_MODE = 'disable'; CATALOG_ENABLED = 'true'; CATALOG_PREVIEW_ENABLED = 'false'
            ADMIN_PRODUCTION_TUNNEL_ONLY = 'false'; ADMIN_PUBLIC_INGRESS = 'false'; TRUSTED_PROXY_IPV4 = ''
            LEAD_INTAKE_ENABLED = 'false'; OPENAPI_ENABLED = 'false'
        }
        $previous = @{}
        try {
            foreach ($key in $settings.Keys) {
                $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
                [Environment]::SetEnvironmentVariable($key, $settings[$key], 'Process')
            }
            $api = Start-ServiceProcess 'api' $repo @('--env-file=.local/postgres/dev-managed.env','apps/api/src/server.ts')
            $started += $api
        } finally {
            foreach ($key in $previous.Keys) { [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process') }
        }
        Wait-Ready 'API' { Test-Api 'http://127.0.0.1:3103' '/health/ready' } $api
    }
    if (!$adminRunning) {
        $admin = Start-ServiceProcess 'admin' (Join-Path $repo 'apps/admin') @('../../node_modules/vite/bin/vite.js')
        $started += $admin
        Wait-Ready 'Admin' { Test-Admin 'http://127.0.0.1:4302' } $admin
    }
    if (!$webRunning) {
        $priorMarketplace = $env:VITE_MARKETPLACE_ENABLED
        try {
            $env:VITE_MARKETPLACE_ENABLED = 'true'
            $web = Start-ServiceProcess 'web' (Join-Path $repo 'apps/web') @('../../node_modules/vite/bin/vite.js')
        } finally {
            [Environment]::SetEnvironmentVariable('VITE_MARKETPLACE_ENABLED', $priorMarketplace, 'Process')
        }
        $started += $web
        Wait-Ready 'Customer Web' { (Test-CustomerVite) -and (Test-Web) } $web
    }
    Wait-Ready 'Unified routing' { Test-Web } $null
    Write-Output "Super EZ Tour is ready at $origin/"
} catch {
    foreach ($process in $started) {
        $process.Refresh()
        if (!$process.HasExited) { Stop-Process -InputObject $process -ErrorAction SilentlyContinue }
    }
    throw
} finally {
    Pop-Location
    $lock.Dispose()
}
