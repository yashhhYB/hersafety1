@echo off
cd /d "%~dp0.."
rem If .env has EXPO_TOKEN=... (expo.dev -> Account settings -> Access tokens) the build runs without asking you to log in.
for /f "usebackq tokens=1,* delims==" %%A in (".env") do if /i "%%A"=="EXPO_TOKEN" set "EXPO_TOKEN=%%B"
echo Building the Play Store bundle (.aab, production profile) on Expo EAS.
echo EAS creates and keeps the signing key for you. Upload the .aab in Play Console - Internal testing first.
rem Link this folder to an EAS project on your Expo account (first run only), then build without any prompts.
if not exist .eas-linked ( call npx --yes eas-cli@latest init --non-interactive --force && echo linked> .eas-linked )
call npx --yes eas-cli@latest build -p android --profile production --non-interactive
pause
