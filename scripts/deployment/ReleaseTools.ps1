$ErrorActionPreference = 'Stop'

function Invoke-Native {
    param([string]$Program, [string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program exited with code $LASTEXITCODE." }
}

function Invoke-ReleaseSsh {
    param([string]$Command)
    Invoke-Native 'ssh.exe' ($script:SshOptions + @('-p', "$Port", "$User@$HostName", $Command))
}

function Publish-Release {
    param([string]$Action, [string]$App, [string]$Id, [string]$Archive)
    if ($HostName -notmatch '^[A-Za-z0-9][A-Za-z0-9.-]*$' -or $User -notmatch '^[A-Za-z_][A-Za-z0-9_-]*$' -or
        $Port -lt 1 -or $Port -gt 65535) { throw 'Invalid deployment SSH destination.' }
    if (!(Test-Path -LiteralPath $KeyPath -PathType Leaf)) { throw 'Deployment key is unavailable.' }
    $script:SshOptions = @('-i', $KeyPath, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes',
        '-o', 'StrictHostKeyChecking=yes', '-o', 'UpdateHostKeys=no', '-o', 'ConnectTimeout=10')
    $remote = (Invoke-ReleaseSsh 'mktemp -d /tmp/superez-release.XXXXXXXX').Trim()
    if ($remote -notmatch '^/tmp/superez-release\.[a-zA-Z0-9]+$') { throw 'Unexpected staging path.' }
    $destination = "$User@${HostName}:$remote"
    try {
        Invoke-Native 'scp.exe' ($script:SshOptions + @('-P', "$Port", (Join-Path $PSScriptRoot 'release.sh'), "$destination/release.sh"))
        $hash = 'none'
        if ($Archive) {
            $hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $Archive).Hash.ToLowerInvariant()
            Invoke-Native 'scp.exe' ($script:SshOptions + @('-P', "$Port", $Archive, "$destination/artifact.tar"))
        }
        Invoke-ReleaseSsh "bash $remote/release.sh $Action $App $Id $hash $remote"
    } finally {
        try { Invoke-ReleaseSsh "rm -f $remote/release.sh $remote/artifact.tar && { test ! -d $remote || rmdir $remote; }" }
        catch { Write-Warning 'Remote staging cleanup could not be confirmed.' }
    }
}

function New-ReleaseArtifact {
    param([string]$App, [string]$Snapshot, [string]$BundleDirectory, [string]$Id)
    Push-Location $Snapshot
    try {
        switch ($App) {
            'Web' {
                Invoke-Native 'npm.cmd' @('run', 'build:web') | Out-Host
                $output = Join-Path $Snapshot 'apps/web/dist'
                if ($env:VITE_MARKETPLACE_ENABLED -ceq 'true') {
                    Set-Content -LiteralPath (Join-Path $output '.superez-requires-catalog') -Value '1' -Encoding ASCII
                }
            }
            'Admin' {
                Invoke-Native 'npm.cmd' @('run', 'build', '--workspace', '@superez/admin') | Out-Host
                $output = Join-Path $Snapshot 'apps/admin/dist'
            }
            'API' {
                $output = Join-Path $BundleDirectory 'api'
                New-Item -ItemType Directory -Path $output | Out-Null
                $image = "superez-api:$Id".ToLowerInvariant()
                Invoke-Native 'docker.exe' @('build', '--platform', 'linux/amd64', '-f', 'apps/api/Dockerfile', '-t', $image, '.') | Out-Host
                Invoke-Native 'docker.exe' @('save', '-o', (Join-Path $output 'image.tar'), $image) | Out-Host
                Set-Content -Encoding ASCII -LiteralPath (Join-Path $output 'image.txt') -Value $image -NoNewline
                Copy-Item -LiteralPath (Join-Path $PSScriptRoot '../../infrastructure/docker/compose.prod.yml') -Destination $output
            }
        }
        if ($App -ne 'API') {
            $html = Get-Content -Raw -LiteralPath (Join-Path $output 'index.html')
            $entries = [regex]::Matches($html, '(?:src|href)="(?:/admin)?(/assets/[^"]+\.(?:js|css))"')
            if (!$entries.Count) { throw "$App build has no JS/CSS entries." }
            foreach ($entry in $entries) {
                if (!(Test-Path -LiteralPath (Join-Path $output $entry.Groups[1].Value.TrimStart('/')) -PathType Leaf)) {
                    throw "$App build references a missing asset."
                }
            }
        }
        $archive = Join-Path $BundleDirectory "$App.tar"
        Invoke-Native 'tar.exe' @('-cf', $archive, '-C', $output, '.') | Out-Host
        return $archive
    } finally { Pop-Location }
}
