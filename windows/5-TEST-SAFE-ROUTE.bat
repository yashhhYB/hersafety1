@echo off
cd /d "%~dp0.."
echo Testing SafeWalk safe-route planning against the free map services (about 1-2 minutes)...
call node scripts\route-check.mjs
pause
