@echo off
cd /d "%~dp0"
call "%~dp0scripts\php-command.cmd" backend\scripts\local.php start
if errorlevel 1 pause
