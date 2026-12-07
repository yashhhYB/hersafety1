@echo off
rem Sign the Cursor CLI in to YOUR Cursor account (a browser tab opens - approve it there within 2 minutes).
set "PATH=%LOCALAPPDATA%\cursor-agent;%PATH%"
call agent login
call agent status
pause
