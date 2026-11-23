@echo off
REM Pembungkus agar skrip bisa dijalankan tanpa mengubah ExecutionPolicy global.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-db.ps1" %*
echo.
pause
