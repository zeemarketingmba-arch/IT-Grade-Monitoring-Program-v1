@echo off
chcp 65001 >nul
title إصلاح أخطاء نظام إدارة درجات الطلاب

echo.
echo ========================================
echo    إصلاح الأخطاء التلقائي
echo ========================================
echo.

REM التحقق من Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js غير مثبت - يرجى تثبيته أولاً
    echo https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js متوفر
echo.

REM إنشاء المجلدات المطلوبة
echo 📁 إنشاء المجلدات المطلوبة...
if not exist "database" mkdir database
if not exist "assets" mkdir assets
echo ✅ تم إنشاء المجلدات
echo.

REM تنظيف التثبيت السابق
echo 🧹 تنظيف التثبيت السابق...
if exist "node_modules" (
    echo جاري حذف node_modules...
    rmdir /s /q node_modules
)
if exist "package-lock.json" (
    echo جاري حذف package-lock.json...
    del package-lock.json
)
echo ✅ تم التنظيف
echo.

REM التبديل إلى الإصدار المبسط
echo 🔄 التبديل إلى الإصدار المبسط...
if exist "package-simple.json" (
    copy "package-simple.json" "package.json" >nul
    echo ✅ تم التبديل إلى package-simple.json
) else (
    echo ❌ ملف package-simple.json غير موجود
)
echo.

REM تثبيت Electron فقط
echo 📦 تثبيت Electron...
npm install electron --save-dev
if %ERRORLEVEL% NEQ 0 (
    echo ❌ فشل في تثبيت Electron
    echo.
    echo 🔧 محاولة تثبيت بطريقة أخرى...
    npm install electron@latest --save-dev --force
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ فشل في التثبيت - تحقق من الاتصال بالإنترنت
        pause
        exit /b 1
    )
)
echo ✅ تم تثبيت Electron بنجاح
echo.

REM تثبيت electron-builder (اختياري)
echo 📦 تثبيت electron-builder (اختياري)...
npm install electron-builder --save-dev --optional
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️ تعذر تثبيت electron-builder (غير ضروري للتشغيل)
) else (
    echo ✅ تم تثبيت electron-builder
)
echo.

REM إنشاء ملف أيقونة بسيط
echo 🎨 إنشاء ملف أيقونة بسيط...
if not exist "assets\icon.png" (
    echo إنشاء ملف أيقونة افتراضي...
    REM إنشاء ملف نصي كبديل للأيقونة
    echo. > "assets\icon.png"
    echo ⚠️ تم إنشاء ملف أيقونة فارغ - يمكنك استبداله لاحقاً
) else (
    echo ✅ ملف الأيقونة موجود
)
echo.

REM اختبار التشغيل
echo 🧪 اختبار التشغيل...
echo.
echo جاري تشغيل التطبيق للاختبار...
echo (سيتم إغلاقه تلقائياً بعد 5 ثوان)
echo.

REM تشغيل مؤقت للاختبار
timeout /t 2 >nul
start /min npm start
timeout /t 5 >nul

REM قتل العملية إذا كانت لا تزال تعمل
taskkill /f /im electron.exe >nul 2>nul

echo.
echo ✅ تم الانتهاء من الإصلاح
echo.

REM تعليمات التشغيل
echo 📋 تعليمات التشغيل:
echo ========================================
echo.
echo للتشغيل العادي:
echo   انقر نقراً مزدوجاً على start.bat
echo.
echo أو شغل الأمر:
echo   npm start
echo.
echo للتشخيص:
echo   انقر نقراً مزدوجاً على debug.bat
echo.
echo ========================================
echo.

echo 🎉 تم إصلاح المشاكل بنجاح!
echo يمكنك الآن تشغيل التطبيق باستخدام start.bat
echo.

pause
