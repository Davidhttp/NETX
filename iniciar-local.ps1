param([ValidateRange(1024,65535)][int]$Port = 8000, [string]$PhpPath)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath '.env')) {
    throw 'Configura primero .env a partir de .env.example con tu conexión MySQL.'
}
. (Join-Path $PSScriptRoot 'scripts/local-tools.ps1')
$php = Resolve-NetxPhp $PhpPath
Test-NetxPhp $php
Start-NetxDatabaseIfConfigured $php
& $php backend/scripts/migrate.php
if ($LASTEXITCODE -ne 0) { throw 'No fue posible migrar la base. Revisa MySQL y .env antes de iniciar.' }
Write-Host "NETX local: http://127.0.0.1:$Port/frontend/login.html"
Write-Host 'Conserva esta terminal abierta. Ctrl+C detiene el servidor.'
& $php -S "127.0.0.1:$Port" router.php
