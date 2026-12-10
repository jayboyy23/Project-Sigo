$ErrorActionPreference = 'Stop'
$project = Join-Path (Split-Path $PSScriptRoot) 'mobile'

function Invoke-Checked($program, [string[]]$arguments) {
    & $program @arguments
    if ($LASTEXITCODE -ne 0) { throw "$program exited with code $LASTEXITCODE." }
}

if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    $nodeDirectory = Join-Path $env:ProgramFiles 'nodejs'
    if (-not (Test-Path (Join-Path $nodeDirectory 'npm.cmd'))) {
        Invoke-Checked 'winget.exe' @('install', '--id', 'OpenJS.NodeJS.LTS', '--exact', '--source', 'winget')
    }
    $env:Path = "$nodeDirectory;$env:Path"
}

Push-Location (Split-Path $project)
try {
    if (-not (Test-Path (Join-Path $project 'package.json'))) {
        Invoke-Checked 'npx.cmd' @('--yes', 'create-expo-app@latest', 'mobile', '--template', 'blank', '--no-install')
    }
    Set-Location $project
    if (-not (Test-Path 'node_modules/expo-router/package.json')) {
        Invoke-Checked 'npm.cmd' @('install')
    }
    if (-not (Test-Path 'node_modules/react-native-web/package.json') -or
        -not (Test-Path 'node_modules/react-dom/package.json') -or
        -not (Test-Path 'node_modules/@expo/metro-runtime/package.json')) {
        Invoke-Checked 'npx.cmd' @('expo', 'install', 'react-dom', 'react-native-web', '@expo/metro-runtime')
    }
    Invoke-Checked 'npx.cmd' @('expo', 'start', '--web')
} finally {
    Pop-Location
}
