[CmdletBinding()]
param(
    [ValidateSet('Web', 'API', 'Admin')][string]$Target = 'Web',
    [switch]$DryRun,
    [switch]$Force,
    [string]$HostName = '103.75.187.40',
    [int]$Port = 24700,
    [string]$User = 'root',
    [string]$KeyPath = "$env:USERPROFILE\.ssh\superez_deploy"
)

. (Join-Path $PSScriptRoot 'ReleaseTools.ps1')
if ($DryRun) {
    Write-Host "$Target would activate previous release and verify health."
    return
}
if (!$Force -and (Read-Host "Type yes to roll back $Target") -ne 'yes') { return }
Publish-Release rollback $Target 'none'
