@echo off
chcp 65001 >nul
title بناء نظام إدارة درجات الطلاب

echo.
echo ========================================
echo    بناء تطبيق سطح المكتب
echo ========================================
echo.

REM التحقق من Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js غير مثبت
    echo يرجى تحميل وتثبيت Node.js من: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js متوفر
node --version
npm --version
echo.

REM إنشاء نسخة احتياطية من package.json الحالي
if exist "package.json" (
    echo 📋 إنشاء نسخة احتياطية من package.json...
    copy "package.json" "package.json.backup" >nul
    echo ✅ تم إنشاء النسخة الاحتياطية
)

REM التبديل إلى إصدار الإنتاج
echo 🔄 التبديل إلى إصدار الإنتاج...
if exist "package-production.json" (
    copy "package-production.json" "package.json" >nul
    echo ✅ تم التبديل إلى package-production.json
) else (
    echo ❌ ملف package-production.json غير موجود
    pause
    exit /b 1
)

echo.

REM تنظيف البناء السابق
echo 🧹 تنظيف البناء السابق...
if exist "dist" (
    rmdir /s /q "dist"
    echo ✅ تم حذف مجلد dist السابق
)
if exist "node_modules" (
    rmdir /s /q "node_modules"
    echo ✅ تم حذف node_modules السابق
)
if exist "package-lock.json" (
    del "package-lock.json"
    echo ✅ تم حذف package-lock.json
)

echo.

REM تثبيت التبعيات للبناء
echo 📦 تثبيت تبعيات البناء...
npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ فشل في تثبيت التبعيات
    goto :restore_backup
)
echo ✅ تم تثبيت التبعيات بنجاح

echo.

REM إنشاء أيقونة افتراضية إذا لم تكن موجودة
if not exist "assets" mkdir assets
if not exist "assets\icon.png" (
    echo 🎨 إنشاء أيقونة افتراضية...
    echo. > "assets\icon.png"
    echo ⚠️ تم إنشاء أيقونة فارغة - يمكنك استبدالها بأيقونة حقيقية
)

echo.

REM بناء التطبيق
echo 🔨 بناء التطبيق...
echo هذا قد يستغرق عدة دقائق...
echo.

npm run build-win
if %ERRORLEVEL% NEQ 0 (
    echo ❌ فشل في بناء التطبيق
    goto :restore_backup
)

echo.
echo ✅ تم بناء التطبيق بنجاح!

REM عرض معلومات الملفات المبنية
echo.
echo 📁 الملفات المبنية:
echo ========================================
if exist "dist" (
    dir "dist" /b
    echo.
    echo 📍 مسار الملفات: %CD%\dist
    echo.
    
    REM البحث عن الملف التنفيذي
    for /r "dist" %%f in (*.exe) do (
        echo 🎯 الملف التنفيذي: %%f
    )
) else (
    echo ❌ مجلد dist غير موجود
)

echo.

REM استعادة package.json الأصلي
:restore_backup
echo 🔄 استعادة package.json الأصلي...
if exist "package.json.backup" (
    copy "package.json.backup" "package.json" >nul
    del "package.json.backup"
    echo ✅ تم استعادة package.json الأصلي
)

echo.
echo ========================================
echo    انتهى البناء
echo ========================================
echo.

if exist "dist" (
    echo 🎉 تم بناء التطبيق بنجاح!
    echo.
    echo 📋 التعليمات:
    echo 1. انتقل إلى مجلد dist
    echo 2. ابحث عن ملف .exe
    echo 3. شغل الملف لاختبار التطبيق
    echo 4. وزع الملف أو المجلد حسب الحاجة
    echo.
    
    REM فتح مجلد dist
    echo هل تريد فتح مجلد الملفات المبنية؟ (y/n)
    set /p choice=
    if /i "%choice%"=="y" (
        explorer "dist"
    )
) else (
    echo ❌ فشل في البناء
    echo.
    echo 💡 نصائح لحل المشاكل:
    echo 1. تأكد من اتصال الإنترنت
    echo 2. شغل Command Prompt كمدير
    echo 3. تأكد من وجود مساحة كافية على القرص
    echo 4. جرب حذف node_modules وإعادة npm install
)

echo.
pause
