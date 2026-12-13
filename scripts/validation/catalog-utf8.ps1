# Run before catalog import. Pass paths directly instead of piping Get-Content.
param([Parameter(Mandatory, ValueFromRemainingArguments)][string[]]$Paths)
$ErrorActionPreference = 'Stop'
$oldConsole = [Console]::OutputEncoding
$oldPython = $env:PYTHONUTF8
$oldIO = $env:PYTHONIOENCODING
try {
    $OutputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    $env:PYTHONUTF8 = '1'
    $env:PYTHONIOENCODING = 'utf-8'
    $files = @(foreach ($path in $Paths) {
        if (Test-Path -LiteralPath $path -PathType Container) {
            Get-ChildItem -LiteralPath $path -File -Recurse -Filter '*.json' | Select-Object -ExpandProperty FullName
        } else {
            (Resolve-Path -LiteralPath $path).Path
        }
    })
    node "$PSScriptRoot/catalog-utf8.mjs" @files
    if ($LASTEXITCODE) { throw 'Catalog UTF-8 validation failed' }
} finally {
    [Console]::OutputEncoding = $oldConsole
    $env:PYTHONUTF8 = $oldPython
    $env:PYTHONIOENCODING = $oldIO
}
