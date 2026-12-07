@echo off
cd /d "%~dp0.."
echo ==========================================
echo   HerSafety - installing (takes 3-6 min)
echo ==========================================
call npm install
if errorlevel 1 (echo. & echo Install failed - send a screenshot of this window to Claude. & pause & exit /b 1)
echo.
echo Running the automatic tests...
call npm test
echo.
echo Checking the code for mistakes...
call npx tsc --noEmit && echo No mistakes found.
echo.
echo DONE. Now double-click 2-RUN-ON-PHONE.bat
pause
