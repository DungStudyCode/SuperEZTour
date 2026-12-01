[CmdletBinding()]
param(
    [ValidateSet('Web', 'API', 'Admin', 'All')][string]$Target = 'Web',
    [Alias('PreflightOnly')][switch]$DryRun,
    [string]$HostName = '103.75.187.40',
    [int]$Port = 24700,
    [string]$User = 'root',
    [string]$KeyPath = "$env:USERPROFILE\.ssh\superez_deploy"
)

. (Join-Path $PSScriptRoot 'ReleaseTools.ps1')
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$commit = (Invoke-Native 'git.exe' @('-C', $root, 'rev-parse', 'HEAD')).Trim()
if ($commit -notmatch '^[a-f0-9]{40}$') { throw 'Unexpected Git object ID.' }
$apps = if ($Target -eq 'All') { @('Web', 'API', 'Admin') } else { @($Target) }
Write-Host "Source Git HEAD: $commit (archived independently of the working tree)."
if ($DryRun) {
    foreach ($app in $apps) { Write-Host "$app would build, verify, upload and run health checks." }
    return
}

$tempRoot = (Resolve-Path -LiteralPath $env:TEMP).Path
$work = Join-Path $tempRoot ('superez-release-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$status = [ordered]@{}
try {
    $snapshot = Join-Path $work 'source'
    $archive = Join-Path $work 'source.tar'
    New-Item -ItemType Directory -Path $snapshot | Out-Null
    Invoke-Native 'git.exe' @('-C', $root, 'archive', '--format=tar', '-o', $archive, $commit,
        'package.json', 'package-lock.json', 'apps', 'packages')
    Invoke-Native 'tar.exe' @('-xf', $archive, '-C', $snapshot, '--exclude=.env', '--exclude=*/.env', '--exclude=*/.env.*')
    $dependenciesReady = $false
    foreach ($app in $apps) {
        $id = '{0}-{1}-{2}' -f (Get-Date -Format 'yyyyMMdd-HHmmss'), $commit.Substring(0, 7), [guid]::NewGuid().ToString('N').Substring(0, 8)
        try {
            if ($app -ne 'API' -and !$dependenciesReady) {
                Push-Location $snapshot
                try { Invoke-Native 'npm.cmd' @('ci', '--no-audit', '--no-fund') }
                finally { Pop-Location }
                $dependenciesReady = $true
            }
            $artifact = New-ReleaseArtifact $app $snapshot $work $id
            $result = @(Publish-Release deploy $app $id $artifact)
            $result | Out-Host
            $status[$app] = if ($result -contains 'Admin artifact staged. HTTPS ingress is pending.') {
                "STAGED ($id, ingress pending)"
            } else { "DEPLOYED ($id)" }
        } catch {
            $status[$app] = 'FAILED'
            Write-Warning ('{0}: {1}' -f $app, $_.Exception.Message)
        }
    }
} catch {
    Write-Warning $_.Exception.Message
} finally {
    foreach ($app in $apps) {
        if (!$status.Contains($app)) { $status[$app] = 'SKIPPED' }
        Write-Host ('{0}: {1}' -f $app, $status[$app])
    }
    $resolved = (Resolve-Path -LiteralPath $work).Path
    $item = Get-Item -LiteralPath $work
    if ($resolved -eq $work -and (Split-Path -Parent $resolved) -eq $tempRoot -and
        -not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        Remove-Item -LiteralPath $resolved -Recurse -Force
    }
}
if (@($status.Values | Where-Object { $_ -notlike 'DEPLOYED*' -and $_ -notlike 'STAGED*' }).Count) { exit 1 }
