@echo off
setlocal
set "NETX_PHP_EXE="
for /d %%D in ("%LOCALAPPDATA%\Microsoft\WinGet\Packages\PHP.PHP.8.3_*") do if exist "%%~fD\php.exe" set "NETX_PHP_EXE=%%~fD\php.exe"
if defined NETX_PHP_EXE goto run
where php.exe >nul 2>nul
if errorlevel 1 (
  echo Falta PHP 8.3. Consulta docs\INSTALACION_LOCAL.md.
  exit /b 1
)
set "NETX_PHP_EXE=php.exe"
:run
"%NETX_PHP_EXE%" %*
exit /b %errorlevel%
