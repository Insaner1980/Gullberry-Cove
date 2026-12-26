@echo off
title Gullberry Cove
cd /d "%~dp0"
if not exist "dist\standalone\index.html" call npm run build:standalone
echo.
echo Keep this window open while you play. Close it to stop the game.
call npm run play -- --open
if errorlevel 1 pause
