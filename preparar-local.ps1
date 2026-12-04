param(
    [string]$PhpPath,
    [ValidatePattern('^[A-Za-z0-9._:-]+$')][string]$DbHost = '127.0.0.1',
    [ValidateRange(1,65535)][int]$DbPort = 3306,
    [ValidatePattern('^[A-Za-z0-9_]{1,64}$')][string]$DbName = 'netx_db',
    [string]$DbUser = 'root'
)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
. (Join-Path $PSScriptRoot 'scripts/local-tools.ps1')
$php = Resolve-NetxPhp $PhpPath
$phpRoot = Split-Path -Parent $php
$ini = Join-Path $phpRoot 'php.ini'
if (-not (Test-Path -LiteralPath $ini)) {
    $template = Join-Path $phpRoot 'php.ini-production'
    if (-not (Test-Path -LiteralPath $template)) { throw 'No se encontró php.ini-production. Configura PHP según docs/INSTALACION_LOCAL.md.' }
    $sessionPath = Join-Path $env:LOCALAPPDATA 'NETX/php-sessions'
    New-Item -ItemType Directory -Force -Path $sessionPath | Out-Null
    $contents = (Get-Content -LiteralPath $template -Raw).Replace(';extension=mbstring','extension=mbstring').Replace(';extension=pdo_mysql','extension=pdo_mysql').Replace(';extension=openssl','extension=openssl')
    $contents += "`nextension_dir = `"$phpRoot/ext`"`nsession.save_path = `"$sessionPath`"`ndate.timezone = America/Mexico_City`ndisplay_errors = Off`nlog_errors = On`n"
    [System.IO.File]::WriteAllText($ini,$contents,[System.Text.UTF8Encoding]::new($false))
}
Test-NetxPhp $php
if (-not (Test-Path -LiteralPath '.env')) {
    Write-Host 'Se guardará la conexión únicamente en el .env local (excluido de Git).'
    $secret = Read-Host "Contraseña MySQL para $DbUser" -AsSecureString
    $plain = ([System.Management.Automation.PSCredential]::new($DbUser,$secret)).GetNetworkCredential().Password
    $lines = @('APP_ENV=local','APP_DEBUG=false',"DB_HOST=$DbHost","DB_PORT=$DbPort","DB_NAME=$DbName",('DB_USER='+($DbUser | ConvertTo-Json -Compress)),('DB_PASS='+($plain | ConvertTo-Json -Compress)),'DB_CHARSET=utf8mb4','SESSION_NAME=NETXSESSID','SESSION_LIFETIME=28800')
    [System.IO.File]::WriteAllText((Join-Path $PSScriptRoot '.env'),($lines -join "`r`n")+"`r`n",[System.Text.UTF8Encoding]::new($false))
    Remove-Variable plain,secret,lines
} else { Write-Host 'Se utilizará el .env existente, sin reemplazarlo.' }
Start-NetxDatabaseIfConfigured $php
& $php backend/scripts/install.php
if ($LASTEXITCODE -ne 0) { throw 'La preparación de la base falló. Verifica que MySQL esté iniciado y que la conexión pueda crear la base.' }
& $php backend/scripts/migrate.php
if ($LASTEXITCODE -ne 0) { throw 'La migración falló. No se iniciará la aplicación.' }
$raw = & $php backend/scripts/doctor.php
if ($LASTEXITCODE -ne 0) { throw 'La conexión no pasó el diagnóstico. Ejecuta backend/scripts/doctor.php con PHP para revisar el estado.' }
$doctor = ($raw -join "`n") | ConvertFrom-Json
if (-not $doctor.hasAdmin) {
    Write-Host 'No existe un administrador activo. Crea tu primera cuenta (no son las credenciales de MySQL).'
    $env:NETX_ADMIN_NAME = Read-Host 'Nombre del administrador'
    $env:NETX_ADMIN_EMAIL = Read-Host 'Correo para iniciar sesión'
    $newSecret = Read-Host 'Contraseña NETX (mínimo 10 caracteres)' -AsSecureString
    $env:NETX_ADMIN_PASSWORD = ([System.Management.Automation.PSCredential]::new('NETX',$newSecret)).GetNetworkCredential().Password
    try {
        & $php backend/scripts/create-admin.php
        if ($LASTEXITCODE -ne 0) { throw 'No se creó la cuenta. Vuelve a ejecutar preparar-local.ps1 para completar este paso.' }
    } finally {
        Remove-Item Env:NETX_ADMIN_NAME,Env:NETX_ADMIN_EMAIL,Env:NETX_ADMIN_PASSWORD -ErrorAction SilentlyContinue
        Remove-Variable newSecret
    }
} else { Write-Host 'La base ya tiene administrador; se conservó su cuenta y contraseña.' }
Write-Host 'Preparación completa. Ejecuta .\iniciar-local.ps1 y abre http://127.0.0.1:8000'
