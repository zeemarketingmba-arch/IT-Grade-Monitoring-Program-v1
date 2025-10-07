@echo off
chcp 65001 >nul
title نظام إدارة درجات الطلاب

echo.
echo ========================================
echo    نظام إدارة درجات الطلاب
echo ========================================
echo.

REM التحقق من وجود Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ خطأ: Node.js غير مثبت
    echo.
    echo يرجى تحميل وتثبيت Node.js من:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM عرض إصدار Node.js
echo ✅ Node.js مثبت - الإصدار:
node --version
echo.

REM التحقق من وجود package.json
if not exist "package.json" (
    echo ❌ خطأ: ملف package.json غير موجود
    echo تأكد من أنك في المجلد الصحيح للمشروع
    echo.
    pause
    exit /b 1
)

REM التحقق من وجود node_modules
if not exist "node_modules" (
    echo 📦 تثبيت التبعيات لأول مرة...
    echo هذا قد يستغرق بضع دقائق...
    echo.
    npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ فشل في تثبيت التبعيات
        echo.
        pause
        exit /b 1
    )
    echo ✅ تم تثبيت التبعيات بنجاح
    echo.
)

REM إنشاء مجلد قاعدة البيانات إذا لم يكن موجوداً
if not exist "database" (
    echo 📁 إنشاء مجلد قاعدة البيانات...
    mkdir database
    echo ✅ تم إنشاء مجلد database
    echo.
)

REM إنشاء مجلد الأصول إذا لم يكن موجوداً
if not exist "assets" (
    echo 🎨 إنشاء مجلد الأصول...
    mkdir assets
    echo ✅ تم إنشاء مجلد assets
    echo.
)

echo 🚀 بدء تشغيل التطبيق...
echo.
echo للإغلاق: اضغط Ctrl+C في هذه النافذة
echo أو أغلق نافذة التطبيق
echo.

REM محاولة تشغيل التطبيق العادي أولاً
echo 📝 محاولة تشغيل الإصدار الكامل...
npm start

REM في حالة فشل الإصدار العادي، جرب الإصدار المبسط
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ⚠️ فشل الإصدار الكامل، جاري تجربة الإصدار المبسط...
    echo.

    REM نسخ ملف package-simple.json إلى package.json
    if exist "package-simple.json" (
        copy "package-simple.json" "package.json" >nul
        echo ✅ تم التبديل إلى الإصدار المبسط
        echo.

        REM تشغيل الإصدار المبسط
        npm start
    ) else (
        echo ❌ ملف الإصدار المبسط غير موجود
    )
)

REM في حالة الخطأ
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ حدث خطأ في تشغيل التطبيق
    echo.
    echo للمساعدة:
    echo 1. تأكد من تثبيت Node.js الإصدار 16 أو أحدث
    echo 2. شغل الأمر: npm install
    echo 3. تحقق من ملف README-DESKTOP.md
    echo.
)

pause
