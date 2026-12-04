@echo off
cd /d "%~dp0"
echo Building the Play Store bundle (.aab, production profile) on Expo EAS.
echo EAS creates and keeps the signing key for you. Upload the .aab in Play Console - Internal testing first.
call npx --yes eas-cli@latest build -p android --profile production
pause
