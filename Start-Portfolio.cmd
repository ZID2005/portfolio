@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 LTS from https://nodejs.org/ to preview the portfolio locally.
  echo You can upload the project to GitHub without installing Node.js.
  pause
  exit /b 1
)
node.exe "scripts\dev.mjs" --open
if errorlevel 1 pause
