# سكريبت بناء الإصدار 1.2.0 - التقارير المتطورة
# Build Script for Version 1.2.0 - Advanced Reports

Write-Host "🚀 بدء بناء الإصدار 1.2.0 - التقارير المتطورة" -ForegroundColor Green
Write-Host "Starting build for Version 1.2.0 - Advanced Reports" -ForegroundColor Green

# التحقق من وجود Node.js و npm
Write-Host "🔍 فحص المتطلبات..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
    Write-Host "✅ npm: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ خطأ: Node.js غير مثبت أو غير متاح في PATH" -ForegroundColor Red
    Write-Host "يرجى تثبيت Node.js من https://nodejs.org" -ForegroundColor Red
    exit 1
}

# التحقق من وجود electron-builder
Write-Host "🔍 فحص electron-builder..." -ForegroundColor Yellow
try {
    $electronBuilderVersion = npx electron-builder --version
    Write-Host "✅ electron-builder: $electronBuilderVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️ electron-builder غير موجود، جاري التثبيت..." -ForegroundColor Yellow
    npm install electron-builder --save-dev
}

# تنظيف مجلد dist القديم
Write-Host "🧹 تنظيف الملفات القديمة..." -ForegroundColor Yellow
if (Test-Path "dist") {
    # الاحتفاظ بمجلد v1.2.0-advanced-reports
    if (Test-Path "dist\v1.2.0-advanced-reports") {
        Write-Host "📁 الاحتفاظ بمجلد v1.2.0-advanced-reports" -ForegroundColor Cyan
        Move-Item "dist\v1.2.0-advanced-reports" "temp-v1.2.0-backup" -Force
    }
    
    Remove-Item "dist" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ تم تنظيف مجلد dist" -ForegroundColor Green
    
    # استعادة المجلد المحفوظ
    if (Test-Path "temp-v1.2.0-backup") {
        New-Item -ItemType Directory -Path "dist" -Force | Out-Null
        Move-Item "temp-v1.2.0-backup" "dist\v1.2.0-advanced-reports" -Force
        Write-Host "✅ تم استعادة مجلد v1.2.0-advanced-reports" -ForegroundColor Green
    }
}

# إنشاء مجلد dist إذا لم يكن موجوداً
if (-not (Test-Path "dist")) {
    New-Item -ItemType Directory -Path "dist" -Force | Out-Null
}

# تحديث dependencies
Write-Host "📦 تحديث التبعيات..." -ForegroundColor Yellow
npm install

# بناء التطبيق
Write-Host "🔨 بناء التطبيق..." -ForegroundColor Yellow
Write-Host "هذا قد يستغرق عدة دقائق..." -ForegroundColor Cyan

try {
    # بناء للويندوز 64-bit و 32-bit
    npx electron-builder --win --x64 --ia32 --publish=never
    
    Write-Host "✅ تم بناء التطبيق بنجاح!" -ForegroundColor Green
    
    # التحقق من الملفات المُنشأة
    Write-Host "📁 فحص الملفات المُنشأة..." -ForegroundColor Yellow
    
    $setupFiles = Get-ChildItem "dist" -Filter "*.exe" | Where-Object { $_.Name -like "*Setup*" }
    $portableFiles = Get-ChildItem "dist" -Directory | Where-Object { $_.Name -like "*unpacked*" }
    
    if ($setupFiles.Count -gt 0) {
        Write-Host "✅ ملفات التثبيت:" -ForegroundColor Green
        foreach ($file in $setupFiles) {
            $sizeInMB = [math]::Round($file.Length / 1MB, 2)
            Write-Host "   📦 $($file.Name) ($sizeInMB MB)" -ForegroundColor Cyan
        }
    }
    
    if ($portableFiles.Count -gt 0) {
        Write-Host "✅ النسخ المحمولة:" -ForegroundColor Green
        foreach ($dir in $portableFiles) {
            Write-Host "   📁 $($dir.Name)" -ForegroundColor Cyan
        }
    }
    
} catch {
    Write-Host "❌ فشل في بناء التطبيق:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

# إنشاء ملف معلومات الإصدار
Write-Host "📝 إنشاء ملف معلومات الإصدار..." -ForegroundColor Yellow

$releaseInfo = @"
# معلومات الإصدار 1.2.0 - التقارير المتطورة
تاريخ البناء: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
رقم الإصدار: 1.2.0
اسم الإصدار: Advanced Reports with Landscape Printing

## الميزات الجديدة:
✅ 8 أنواع تقارير متطورة
✅ طباعة أفقية احترافية (A4 Landscape)
✅ ربط بيانات المدرسة من الإعدادات
✅ واجهة مضغوطة ومحسنة
✅ 12 عمود للدرجات التفصيلية
✅ رأس صفحة مضغوط مع بيانات حقيقية
✅ إزالة الرسائل المبثقة المزعجة

## الملفات المُنشأة:
"@

# إضافة معلومات الملفات المُنشأة
if ($setupFiles.Count -gt 0) {
    $releaseInfo += "`n### ملفات التثبيت:`n"
    foreach ($file in $setupFiles) {
        $sizeInMB = [math]::Round($file.Length / 1MB, 2)
        $releaseInfo += "- $($file.Name) ($sizeInMB MB)`n"
    }
}

if ($portableFiles.Count -gt 0) {
    $releaseInfo += "`n### النسخ المحمولة:`n"
    foreach ($dir in $portableFiles) {
        $releaseInfo += "- $($dir.Name)`n"
    }
}

$releaseInfo += @"

## طريقة التثبيت:
1. حمل ملف Setup للتثبيت العادي
2. أو استخدم النسخة المحمولة (unpacked)
3. شغل التطبيق واستمتع بالميزات الجديدة!

## الدعم:
- اقرأ ملف README.md للتعليمات
- راجع CHANGELOG-v1.2.0.md لتفاصيل التحديثات
- استخدم QUICK-START-v1.2.0.md للبدء السريع
"@

$releaseInfo | Out-File "dist\RELEASE-INFO-v1.2.0.md" -Encoding UTF8

# إنشاء ملف تشغيل سريع
$quickRunScript = @"
@echo off
echo 🚀 تشغيل نظام إدارة درجات الطلاب - الإصدار 1.2.0
echo Starting Student Grades Manager - Version 1.2.0
echo.
echo ✨ الميزات الجديدة:
echo - 8 أنواع تقارير متطورة
echo - طباعة أفقية احترافية
echo - ربط بيانات المدرسة
echo.
pause
start "" "نظام إدارة درجات الطلاب.exe"
"@

$quickRunScript | Out-File "dist\تشغيل-سريع-v1.2.0.bat" -Encoding UTF8

Write-Host "✅ تم إنشاء ملف معلومات الإصدار" -ForegroundColor Green

# إنشاء نسخة محمولة مضغوطة
Write-Host "📦 إنشاء النسخة المحمولة المضغوطة..." -ForegroundColor Yellow

try {
    if (Test-Path "dist\win-unpacked") {
        $zipName = "Student-Grades-Manager-Portable-1.2.0-$(Get-Date -Format 'yyyy-MM-dd').zip"
        $zipPath = "dist\$zipName"
        
        # استخدام PowerShell لضغط الملفات
        Compress-Archive -Path "dist\win-unpacked\*" -DestinationPath $zipPath -Force
        
        $zipSize = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
        Write-Host "✅ تم إنشاء النسخة المحمولة: $zipName ($zipSize MB)" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️ تعذر إنشاء النسخة المحمولة المضغوطة" -ForegroundColor Yellow
}

# ملخص النتائج
Write-Host "`n🎉 تم إكمال البناء بنجاح!" -ForegroundColor Green
Write-Host "📁 الملفات متوفرة في مجلد: dist" -ForegroundColor Cyan
Write-Host "📖 اقرأ ملف: dist\RELEASE-INFO-v1.2.0.md للتفاصيل" -ForegroundColor Cyan

# فتح مجلد dist
Write-Host "`n🔍 فتح مجلد النتائج..." -ForegroundColor Yellow
Start-Process "explorer.exe" "dist"

Write-Host "`n✨ الإصدار 1.2.0 جاهز للتوزيع!" -ForegroundColor Green
Write-Host "🚀 استمتع بالتقارير المتطورة والطباعة الأفقية!" -ForegroundColor Green
