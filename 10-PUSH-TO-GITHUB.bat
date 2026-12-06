@echo off
setlocal
cd /d "%~dp0"
set REPO=https://github.com/yashhhYB/hersafety1.git
echo Pushing HerSafety to %REPO%
echo (.env, .vercel and node_modules are ignored - no secrets leave this PC.)
echo.

rem --- find git: PATH, then GitHub Desktop's bundled copy ---
set GIT=git
where git >nul 2>nul
if errorlevel 1 (
  for /d %%D in ("%LOCALAPPDATA%\GitHubDesktop\app-*") do (
    if exist "%%D\resources\app\git\cmd\git.exe" set "GIT=%%D\resources\app\git\cmd\git.exe"
  )
)
"%GIT%" --version || (echo Git not found. Install GitHub Desktop or Git for Windows, then run again. & pause & exit /b 1)

if not exist .git "%GIT%" init
"%GIT%" config user.name "yashhhYB"
"%GIT%" config user.email "yashhhYB@users.noreply.github.com"
"%GIT%" checkout -B main
"%GIT%" rm -r -q --cached _to_delete >nul 2>nul
"%GIT%" add -A
"%GIT%" commit -m "v2 step 4: design v3 port - floating tab bar, Home, Care hub + 4 topic screens, Safety hub, Nearby, Guardians, Guardian alert/respond, Become a guardian, SOS Active (merged with Cursor S1b/S2-lite)" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_01GjJwfdhvoRz7oVqFFctDf4" || echo (nothing new to commit)
"%GIT%" remote remove origin >nul 2>nul
"%GIT%" remote add origin %REPO%
echo.
echo If a browser window opens, sign in / click Authorize for GitHub (one time).
"%GIT%" push -u origin main
if errorlevel 1 (
  echo.
  echo The repository already has commits (e.g. a README). Merging them in and pushing again...
  "%GIT%" pull --rebase --allow-unrelated-histories origin main
  "%GIT%" push -u origin main
)
echo.
echo Done. Check https://github.com/yashhhYB/hersafety1
pause
