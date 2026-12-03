@echo off
setlocal
cd /d "%~dp0"
call scripts\php-command.cmd backend\scripts\notifications.php
exit /b %errorlevel%
