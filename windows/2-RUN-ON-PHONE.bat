@echo off
cd /d "%~dp0.."
echo Install "Expo Go" from the Play Store on your phone.
echo Scan the QR code below with Expo Go (phone and laptop on the same Wi-Fi).
echo If it does not connect, close this and run: npx expo start --go --tunnel
echo.
call npx expo start --go
pause
