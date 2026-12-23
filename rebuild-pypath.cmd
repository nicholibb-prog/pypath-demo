@echo off
setlocal EnableExtensions
cd /d "%~dp0"
call "%~dp0scripts\clean-install.cmd" %*
set "RC=%ERRORLEVEL%"
exit /b %RC%
