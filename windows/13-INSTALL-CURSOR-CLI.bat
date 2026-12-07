@echo off
cd /d "%~dp0.."
echo Installing Cursor CLI (official Windows installer from cursor.com)...
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm 'https://cursor.com/install?win32=true' | iex"
set "PATH=%LOCALAPPDATA%\cursor-agent;%PATH%"
echo.
echo Checking...
call agent --version || (echo Install did not finish. Open PowerShell and run:  irm 'https://cursor.com/install?win32=true' ^| iex & pause & exit /b 1)
echo.
echo Now sign in with YOUR Cursor account (a browser tab opens - approve it there, then come back).
call agent login
echo.
echo Done. 12-CURSOR-AGENT.bat can now run sprints hands-free.
pause
