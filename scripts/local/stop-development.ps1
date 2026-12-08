$ErrorActionPreference = 'Stop'
$workspace = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$runtime = Join-Path $workspace '.local/shared-frontend-runtime'
$active = Join-Path $runtime 'active-run'
if (!(Test-Path -LiteralPath $active)) {
    Write-Host 'No managed launcher is running.'
    return
}

$runId = [IO.File]::ReadAllText($active)
if ($runId -notmatch '^[a-f0-9]{32}$') { throw 'Invalid launcher state.' }
$lockPath = Join-Path $runtime 'launcher.lock'
try { $lock = [IO.File]::Open($lockPath, 'Open', 'ReadWrite', 'None') }
catch [IO.IOException] { $lock = $null }
if ($lock) {
    $lock.Dispose()
    throw 'The launcher record is stale. Check process and container ownership before clearing it.'
}
[IO.File]::WriteAllText((Join-Path $runtime "$runId.stop"),'stop')
$deadline = [DateTime]::UtcNow.AddSeconds(30)
while (Test-Path -LiteralPath $active) {
    if ([DateTime]::UtcNow -ge $deadline) { throw 'The launcher did not confirm shutdown. Check the launcher terminal.' }
    Start-Sleep -Milliseconds 250
}
Write-Host 'Shared frontend stopped.'
