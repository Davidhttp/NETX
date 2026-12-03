param([int]$Port = 8000)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath '.env')) {
    throw 'Configura primero .env a partir de .env.example con tu conexión MySQL.'
}
$phpCommand = Get-Command php -ErrorAction Stop
try {
    & $phpCommand.Source -r 'exit(extension_loaded("pdo_mysql") && extension_loaded("mbstring") ? 0 : 1);'
    if ($LASTEXITCODE -ne 0) { throw 'PHP requiere las extensiones pdo_mysql y mbstring.' }
} catch {
    throw "PHP no puede ejecutarse o no tiene las extensiones necesarias. Detalle: $($_.Exception.Message)"
}
& $phpCommand.Source backend/scripts/migrate.php
if ($LASTEXITCODE -ne 0) { throw 'No fue posible migrar la base. Revisa MySQL y .env antes de iniciar.' }
Write-Host "NETX local: http://127.0.0.1:$Port/frontend/login.html"
Write-Host 'Conserva esta terminal abierta. Ctrl+C detiene el servidor.'
& $phpCommand.Source -S "127.0.0.1:$Port" router.php
