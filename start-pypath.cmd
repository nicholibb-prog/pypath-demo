@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title PyPath

echo PyPath
echo Canonical URL: http://127.0.0.1:4173
echo Expected PC: Nick's local machine, Windows hostname WORKSTATION.
echo Progress is saved in the browser for that address only.
echo Use 127.0.0.1, not localhost. Leave this window open while you use the app.
echo.

if /I "%~1"=="--dry-run" goto :dryrun

where node >nul 2>&1
if errorlevel 1 goto :no_node
where npm >nul 2>&1
if errorlevel 1 goto :no_npm
if not exist "package.json" goto :no_pkg

if exist node_modules\ goto :have_modules
echo node_modules is missing. Installing from package-lock.json with npm ci.
call npm ci
if errorlevel 1 goto :install_failed
:have_modules

echo Starting PyPath at http://127.0.0.1:4173
echo.
call npm start
if errorlevel 1 goto :start_failed
exit /b 0

:no_node
echo Node.js was not found on PATH.
echo Install Node.js, open a new window, then run start-pypath.cmd again.
echo Steps: docs\local machine-INSTALL.md
pause
exit /b 1

:no_npm
echo npm was not found on PATH. It ships with Node.js.
echo Steps: docs\local machine-INSTALL.md
pause
exit /b 1

:no_pkg
echo package.json was not found. Run start-pypath.cmd from the PyPath repo root.
pause
exit /b 1

:install_failed
echo npm ci failed. Close other PyPath windows and run rebuild-pypath.cmd.
echo Steps: docs\local machine-INSTALL.md
pause
exit /b 1

:start_failed
echo.
echo PyPath stopped.
echo If you closed it on purpose, close this window.
echo If port 4173 is busy, close the other PyPath window, then run this again.
echo If the browser shows ERR_CONNECTION_REFUSED, run this script again.
echo Keep using http://127.0.0.1:4173
echo For a lockfile reinstall plus production preview, run rebuild-pypath.cmd.
pause
exit /b 1

:dryrun
echo DRY RUN - would run from %CD%
echo   where node
echo   where npm
echo   if node_modules is missing: npm ci
echo   npm start
echo npm start is: vite --host 127.0.0.1 --port 4173 --strictPort
echo URL: http://127.0.0.1:4173
exit /b 0
