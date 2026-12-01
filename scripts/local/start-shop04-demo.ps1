param([string]$RegistrationEnv)
$ErrorActionPreference = 'Stop'

$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$local = Join-Path $repo '.local/postgres'
$node = (Get-Command node -CommandType Application).Source
$pgCtl = Join-Path $local 'distribution-17.12-2/pgsql/bin/pg_ctl.exe'
$cluster = Join-Path $local 'test-data'
$pointer = Join-Path $local 'shop04-registration.path'
$market = 'http://127.0.0.1:4320/marketplace'

function Test-Port([int]$port) {
    $tcp = [Net.Sockets.TcpClient]::new()
    try { $tcp.Connect('127.0.0.1', $port); return $true }
    catch [Net.Sockets.SocketException] { return $false }
    finally { $tcp.Dispose() }
}

function Test-Catalog([int]$port) {
    try {
        $base = "http://127.0.0.1:$port/api/v1/catalog"
        $categories = Invoke-RestMethod "$base/categories" -TimeoutSec 2
        $item = Invoke-RestMethod "$base/products/shop03-demo-local-guides" -TimeoutSec 2
        return ($categories.items.Count -eq 10 -and $item.slug -eq 'shop03-demo-local-guides' -and
            $item.illustrative -eq $true -and $item.salesStatus -eq 'closed' -and
            $item.price.mode -eq 'quote-only' -and $null -eq $item.price.amount)
    } catch { return $false }
}

function Wait-Catalog([int]$port, $process, [string]$log) {
    for ($i = 0; $i -lt 30; $i++) {
        if (Test-Catalog $port) { return }
        if ($process.HasExited) { break }
        Start-Sleep -Milliseconds 500
    }
    throw "Catalog on port $port did not become ready. See $log."
}

function Resolve-Registration([string]$path) {
    if (!$path -or !(Test-Path -LiteralPath $path -PathType Leaf)) { return $null }
    $file = Get-Item -LiteralPath $path
    if ($file.Directory.FullName -ne (Resolve-Path -LiteralPath $local).Path -or
        $file.Name -notmatch '^lead-b-[a-f0-9]{16}\.env$') {
        throw 'Expected a disposable registration env file in .local/postgres.'
    }
    return $file
}

function Test-Registration($file) {
    if (!$file) { return $false }
    $probe = @"
import { disposableConfig } from './apps/api/tests/support/disposable-config.ts';
import { verifyPool } from './apps/api/tests/support/database-target-guard.ts';
import { createPool } from './apps/api/src/database/pool.ts';
try {
  const { record, config } = await disposableConfig('runtime');
  const pool = createPool(config, () => {});
  try { await verifyPool(pool, record, 'runtime'); } finally { await pool.end(); }
} catch { process.exitCode = 1; }
"@
    & $node ("--env-file=" + $file.FullName) --input-type=module -e $probe
    return ($LASTEXITCODE -eq 0)
}

if (!(Test-Path -LiteralPath $cluster -PathType Container)) {
    throw 'The existing PostgreSQL test cluster .local/postgres/test-data is required.'
}
$lock = [IO.File]::Open((Join-Path $local 'shop04-start.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
Push-Location $repo
$apiProcess = $null
$webProcess = $null
try {
    if (!(Test-Port 55432)) {
        if (!(Test-Path -LiteralPath $pgCtl -PathType Leaf)) { throw 'The registered PostgreSQL 17.12 executable is missing.' }
        & $pgCtl start -D $cluster -l (Join-Path $local 'shop04-postgres.log') -w -t 20
        if ($LASTEXITCODE -ne 0) { throw 'PostgreSQL test startup failed.' }
    }
    if (Test-Port 4319) {
        if (!(Test-Catalog 4319)) { throw 'Port 4319 is occupied by a listener that did not pass the Catalog demo probe.' }
        Write-Output 'Reused healthy Catalog API on 4319.'
    } else {
        $saved = if ($RegistrationEnv) { $RegistrationEnv }
            elseif (Test-Path -LiteralPath $pointer) { (Get-Content -LiteralPath $pointer -Raw).Trim() }
        $file = Resolve-Registration $saved
        if (!(Test-Registration $file)) {
            $registration = & $node apps/api/tests/support/provision-disposable.ts | ConvertFrom-Json
            if ($LASTEXITCODE -ne 0) { throw 'Guarded disposable database provisioning failed.' }
            $file = Resolve-Registration $registration.envFile
            if (!(Test-Registration $file)) { throw 'The new disposable registration did not pass the database guard.' }
        }
        $envArg = '--env-file=.local/postgres/' + $file.Name
        & $node $envArg apps/api/tests/support/seed-catalog.ts
        if ($LASTEXITCODE -ne 0) { throw 'Catalog demo seed failed.' }
        $file.FullName | Set-Content -LiteralPath $pointer -Encoding utf8
        $apiLog = Join-Path $local 'shop04-start-api.err'
        $apiProcess = Start-Process -FilePath $node -WorkingDirectory $repo -WindowStyle Hidden -PassThru `
            -ArgumentList $envArg,'apps/api/tests/support/catalog-demo.ts' `
            -RedirectStandardOutput (Join-Path $local 'shop04-start-api.out') -RedirectStandardError $apiLog
        Wait-Catalog 4319 $apiProcess $apiLog
    }
    if (Test-Port 4320) {
        if (!(Test-Catalog 4320)) { throw 'Port 4320 is occupied by a listener that did not pass the same-origin Catalog probe.' }
        Write-Output 'Reused healthy SHOP-04 Web on 4320.'
    } else {
        $webLog = Join-Path $local 'shop04-start-web.err'
        $webProcess = Start-Process -FilePath $node -WorkingDirectory (Join-Path $repo 'apps/web') -WindowStyle Hidden -PassThru `
            -ArgumentList '../../node_modules/vite/bin/vite.js','--config','vite.catalog.config.js' `
            -RedirectStandardOutput (Join-Path $local 'shop04-start-web.out') -RedirectStandardError $webLog
        Wait-Catalog 4320 $webProcess $webLog
    }
    $page = Invoke-WebRequest $market -UseBasicParsing -TimeoutSec 5
    if ($page.StatusCode -ne 200 -or $page.Headers['Content-Type'] -notmatch '^text/html') { throw 'Marketplace did not return its HTML entry point.' }
    Write-Output "Marketplace: $market"
} catch {
    foreach ($process in @($webProcess, $apiProcess)) {
        if ($process -and !$process.HasExited) { Stop-Process -InputObject $process -ErrorAction SilentlyContinue }
    }
    throw
} finally {
    Pop-Location
    $lock.Dispose()
}
