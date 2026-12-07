@echo off
cd /d "%~dp0.."
echo Publishing the family live page + privacy policy (the docs folder) to Vercel - free static hosting.
echo First time: a browser window asks you to log in to Vercel (GitHub/Google/email). Then it deploys in ~30 s.
echo.
call npx --yes vercel@latest deploy docs --prod --yes --name hersafety-pages
echo.
echo Copy the https://....vercel.app address above - tell Claude and it will wire it into the app automatically.
pause
