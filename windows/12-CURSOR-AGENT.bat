@echo off
cd /d "%~dp0.."
rem Runs Cursor's command-line agent on one sprint prompt from docs\dev\prompts\CURSOR-SPRINTS.md, hands-free.
rem First time: install the Cursor CLI from https://cursor.com/cli and run  agent login  once (your Cursor account).
set SPRINT=%1
if "%SPRINT%"=="" set SPRINT=S0
set "PATH=%LOCALAPPDATA%\cursor-agent;%PATH%"
where agent >nul 2>nul || (echo Cursor CLI "agent" not found. Run 13-INSTALL-CURSOR-CLI.bat first. & pause & exit /b 1)
echo Running Cursor agent for sprint %SPRINT% ...
call agent -p "Open docs/dev/prompts/CURSOR-SPRINTS.md and carry out sprint %SPRINT% exactly as written. Follow .cursor/rules/hersafety.mdc. When done run: npx tsc --noEmit && npm test, fix failures, then stop." --force
pause
