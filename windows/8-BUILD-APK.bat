@echo off
cd /d "%~dp0.."
rem If .env has EXPO_TOKEN=... (expo.dev -> Account settings -> Access tokens) the build runs without asking you to log in.
for /f "usebackq tokens=1,* delims==" %%A in (".env") do if /i "%%A"=="EXPO_TOKEN" set "EXPO_TOKEN=%%B"
echo Building the installable Android APK (preview) on Expo EAS. You may be asked to log in to expo.dev the first time.
echo Takes 10-20 minutes in the cloud. The download link appears at the end.
rem Link this folder to an EAS project on your Expo account (first run only), then build without any prompts.
if not exist .eas-linked ( call npx --yes eas-cli@latest init --non-interactive --force && echo linked> .eas-linked )
call npx --yes eas-cli@latest build -p android --profile preview --non-interactive
pause
