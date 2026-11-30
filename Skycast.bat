@echo off
rem Starts the local Skycast server (if not already running) and opens it as an app window.
cd /d "%~dp0"
set PORT=8123
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient('127.0.0.1',%PORT%)).Close(); exit 0 } catch { exit 1 }"
if errorlevel 1 start "Skycast server" /min node serve.js %PORT%
timeout /t 1 /nobreak >nul
start "" msedge --app=http://localhost:%PORT%/
