@echo off
cd /d "%~dp0.."
echo Testing Ask HerSafety against the real Adaption AI (6 questions, ~1 minute)...
echo (Your key is read from .env on this computer only.)
call node scripts\test-adaption-live.mjs
pause
