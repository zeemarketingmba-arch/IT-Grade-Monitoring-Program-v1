@echo off
chcp 65001 >nul
title بناء الإصدار 1.2.0 - التقارير المتطورة

echo.
echo ========================================
echo 🚀 بناء الإصدار 1.2.0 - التقارير المتطورة
echo Build Version 1.2.0 - Advanced Reports  
echo ========================================
echo.

echo 📋 الميزات الجديدة في هذا الإصدار:
echo ✅ 8 أنواع تقارير متطورة
echo ✅ طباعة أفقية احترافية (A4 Landscape)
echo ✅ ربط بيانات المدرسة من الإعدادات
echo ✅ واجهة مضغوطة ومحسنة
echo ✅ 12 عمود للدرجات التفصيلية
echo ✅ رأس صفحة مضغوط مع بيانات حقيقية
echo ✅ إزالة الرسائل المبثقة المزعجة
echo.

echo ⚠️  تحذير: هذه العملية قد تستغرق 5-10 دقائق
echo ⚠️  Warning: This process may take 5-10 minutes
echo.

set /p confirm="هل تريد المتابعة؟ (y/n): "
if /i not "%confirm%"=="y" (
    echo تم إلغاء العملية
    pause
    exit /b
)

echo.
echo 🔄 تشغيل سكريبت PowerShell...
echo Running PowerShell script...

powershell -ExecutionPolicy Bypass -File "build-v1.2.0.ps1"

if %errorlevel% equ 0 (
    echo.
    echo ✅ تم البناء بنجاح!
    echo ✅ Build completed successfully!
    echo.
    echo 📁 الملفات متوفرة في مجلد dist
    echo 📁 Files available in dist folder
) else (
    echo.
    echo ❌ فشل في البناء
    echo ❌ Build failed
    echo.
    echo 💡 نصائح لحل المشاكل:
    echo - تأكد من تثبيت Node.js
    echo - تأكد من الاتصال بالإنترنت
    echo - جرب تشغيل الأمر كمدير
)

echo.
pause
