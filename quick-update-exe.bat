@echo off
chcp 65001 >nul
title تحديث سريع للملف التنفيذي

echo ========================================
echo     تحديث سريع للملف التنفيذي
echo     Quick Executable Update
echo ========================================
echo.

echo 🚀 بدء التحديث السريع...
echo.

REM حذف مجلد dist
if exist "dist" (
    echo 🗑️  حذف الملفات القديمة...
    rmdir /s /q "dist" >nul 2>&1
    echo ✅ تم حذف مجلد dist
)

REM بناء الملف التنفيذي
echo 🔨 بناء الملف التنفيذي...
npm run build

if %errorlevel% equ 0 (
    echo.
    echo ✅ تم التحديث بنجاح!
    echo.
    
    REM عرض الملفات المُنشأة
    if exist "dist" (
        echo 📁 الملفات المُنشأة:
        if exist "dist\*.exe" (
            for %%f in ("dist\*.exe") do echo    🔧 %%~nxf
        )
        if exist "dist\win-unpacked\*.exe" (
            for %%f in ("dist\win-unpacked\*.exe") do echo    💻 %%~nxf
        )
    )
    
    echo.
    echo 🎉 التحديث مكتمل!
) else (
    echo.
    echo ❌ فشل التحديث
    echo جرب: update-exe-simple.bat للحصول على تفاصيل أكثر
)

echo.
pause
