@echo off
cd /d "%~dp0"
echo Building the installable Android APK (preview) on Expo EAS. You may be asked to log in to expo.dev the first time.
echo Takes 10-20 minutes in the cloud. The download link appears at the end.
call npx --yes eas-cli@latest build -p android --profile preview
pause
