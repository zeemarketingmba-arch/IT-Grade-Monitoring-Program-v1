@echo off
chcp 65001 >nul
title تشخيص أخطاء نظام إدارة درجات الطلاب

echo.
echo ========================================
echo    تشخيص أخطاء النظام
echo ========================================
echo.

REM التحقق من Node.js
echo 🔍 فحص Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js غير مثبت
    echo.
    echo يرجى تحميل وتثبيت Node.js من:
    echo https://nodejs.org/
    echo.
    goto :end
) else (
    echo ✅ Node.js مثبت
    node --version
    npm --version
    echo.
)

REM التحقق من ملفات المشروع
echo 🔍 فحص ملفات المشروع...

if not exist "package.json" (
    echo ❌ package.json غير موجود
) else (
    echo ✅ package.json موجود
)

if not exist "main.js" (
    echo ❌ main.js غير موجود
) else (
    echo ✅ main.js موجود
)

if not exist "main-simple.js" (
    echo ❌ main-simple.js غير موجود
) else (
    echo ✅ main-simple.js موجود (نسخة احتياطية)
)

if not exist "index.html" (
    echo ❌ index.html غير موجود
) else (
    echo ✅ index.html موجود
)

echo.

REM التحقق من المجلدات
echo 🔍 فحص المجلدات...

if not exist "database" (
    echo ⚠️ مجلد database غير موجود - سيتم إنشاؤه
    mkdir database
    echo ✅ تم إنشاء مجلد database
) else (
    echo ✅ مجلد database موجود
)

if not exist "assets" (
    echo ⚠️ مجلد assets غير موجود - سيتم إنشاؤه
    mkdir assets
    echo ✅ تم إنشاء مجلد assets
) else (
    echo ✅ مجلد assets موجود
)

echo.

REM التحقق من التبعيات
echo 🔍 فحص التبعيات...

if not exist "node_modules" (
    echo ⚠️ node_modules غير موجود
    echo 📦 جاري تثبيت التبعيات...
    npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ فشل في تثبيت التبعيات
        echo.
        echo 🔧 محاولة تثبيت Electron فقط...
        npm install electron --save-dev
        if %ERRORLEVEL% NEQ 0 (
            echo ❌ فشل في تثبيت Electron
            goto :end
        )
    )
) else (
    echo ✅ node_modules موجود
)

echo.

REM فحص Electron
echo 🔍 فحص Electron...
if exist "node_modules\electron" (
    echo ✅ Electron مثبت
) else (
    echo ❌ Electron غير مثبت
    echo 📦 جاري تثبيت Electron...
    npm install electron --save-dev
)

echo.

REM اختبار تشغيل سريع
echo 🧪 اختبار تشغيل سريع...
echo.

echo 📝 محاولة 1: الإصدار الكامل
timeout /t 2 >nul
npm start --timeout=10000 2>error.log
set FULL_VERSION_RESULT=%ERRORLEVEL%

if %FULL_VERSION_RESULT% NEQ 0 (
    echo ❌ فشل الإصدار الكامل
    echo.
    echo 📝 محاولة 2: الإصدار المبسط
    
    if exist "package-simple.json" (
        copy "package-simple.json" "package.json" >nul
        npm start --timeout=10000 2>error-simple.log
        set SIMPLE_VERSION_RESULT=%ERRORLEVEL%
        
        if %SIMPLE_VERSION_RESULT% NEQ 0 (
            echo ❌ فشل الإصدار المبسط أيضاً
        ) else (
            echo ✅ الإصدار المبسط يعمل
        )
    ) else (
        echo ❌ ملف الإصدار المبسط غير موجود
    )
) else (
    echo ✅ الإصدار الكامل يعمل
)

echo.

REM عرض تقرير الأخطاء
echo 📋 تقرير الأخطاء:
echo ========================================

if exist "error.log" (
    echo 🔴 أخطاء الإصدار الكامل:
    type error.log
    echo.
)

if exist "error-simple.log" (
    echo 🟡 أخطاء الإصدار المبسط:
    type error-simple.log
    echo.
)

echo ========================================
echo.

REM توصيات الحلول
echo 💡 توصيات الحلول:
echo.

if %FULL_VERSION_RESULT% NEQ 0 (
    echo 1. جرب تشغيل: npm install sqlite3 --optional
    echo 2. جرب تشغيل: npm install electron-store --optional
    echo 3. استخدم الإصدار المبسط: copy package-simple.json package.json
    echo 4. أعد تثبيت Node.js من https://nodejs.org/
    echo 5. شغل Command Prompt كمدير
)

echo 6. تحقق من ملف README-DESKTOP.md للمزيد من المساعدة
echo 7. تحقق من ملف INSTALLATION-GUIDE.md
echo.

:end
echo اضغط أي مفتاح للخروج...
pause >nul
