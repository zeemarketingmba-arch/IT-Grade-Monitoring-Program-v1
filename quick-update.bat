@echo off
echo ========================================
echo    Quick Update and Build
echo ========================================
echo.

echo Copying updated files to dist...
copy /Y "reports-system.js" "dist\win-unpacked\resources\app\reports-system.js" 2>nul
copy /Y "database.js" "dist\win-unpacked\resources\app\database.js" 2>nul
copy /Y "database-electron.js" "dist\win-unpacked\resources\app\database-electron.js" 2>nul

echo.
echo Files updated in dist folder!
echo.
echo You can now test the application with the latest changes.
echo.
pause
