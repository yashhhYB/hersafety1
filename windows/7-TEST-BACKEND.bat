@echo off
cd /d "%~dp0.."
echo Testing the live backend: Ask AI (Adaption via Supabase), live sharing, hosted pages (about 1 minute)...
call node scripts\test-backend.mjs
pause
