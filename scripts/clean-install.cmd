@echo off
setlocal EnableExtensions
cd /d "%~dp0.."
title PyPath clean install

echo PyPath clean install
echo Steps: npm ci, then npm run build, then npm run preview
echo Preview URL: http://127.0.0.1:4173
echo Expected PC: Nick's local machine, Windows hostname WORKSTATION.
echo.

if /I "%~1"=="--dry-run" goto :dryrun

where node >nul 2>&1
if errorlevel 1 goto :no_node
where npm >nul 2>&1
if errorlevel 1 goto :no_npm
if not exist "package.json" goto :no_pkg

echo [1/3] npm ci
call npm ci
if errorlevel 1 goto :failed

echo [2/3] npm run build
call npm run build
if errorlevel 1 goto :failed

echo [3/3] npm run preview
echo Keep this window open. App: http://127.0.0.1:4173
call npm run preview
if errorlevel 1 goto :failed
exit /b 0

:no_node
echo Node.js was not found on PATH.
echo Steps: docs\local machine-INSTALL.md
pause
exit /b 1

:no_npm
echo npm was not found on PATH. It ships with Node.js.
echo Steps: docs\local machine-INSTALL.md
pause
exit /b 1

:no_pkg
echo package.json was not found. Run this script from the PyPath repo.
pause
exit /b 1

:failed
echo.
echo Clean install stopped.
echo If port 4173 is busy, close the other PyPath window.
echo If npm ci reported a file lock, clone outside OneDrive.
echo Steps: docs\local machine-INSTALL.md
pause
exit /b 1

:dryrun
echo DRY RUN - commands that would run from %CD%:
echo   npm ci
echo   npm run build
echo   npm run preview
echo Preview would listen at http://127.0.0.1:4173
exit /b 0
