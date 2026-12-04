@echo off
cd /d "%~dp0"
call "%~dp0scripts\php-command.cmd" backend\scripts\local.php prepare
pause
