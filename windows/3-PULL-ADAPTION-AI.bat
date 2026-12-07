@echo off
cd /d "%~dp0.."
echo Bringing the Adaption-generated answers into HerSafety...
echo (Your key is read from the .env file on this computer only.)
echo.
call node scripts\pull-adaption-kb.mjs
pause
