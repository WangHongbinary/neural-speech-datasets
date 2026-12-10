param([switch]$Check)
$ErrorActionPreference = 'Stop'
$pythonCommand = Get-Command python -ErrorAction SilentlyContinue
$bundledPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
if ($pythonCommand -and $pythonCommand.Source -notlike '*\WindowsApps\*') {
    $pythonExecutable = $pythonCommand.Source
} elseif (Test-Path -LiteralPath $bundledPython) {
    $pythonExecutable = $bundledPython
} else {
    throw 'Python 3.10+ was not found. Install Python and run this script again.'
}
$buildScript = Join-Path $PSScriptRoot 'build.py'
if ($Check) { & $pythonExecutable $buildScript --check } else { & $pythonExecutable $buildScript }
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
