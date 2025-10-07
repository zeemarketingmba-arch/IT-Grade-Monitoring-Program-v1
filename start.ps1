# تشغيل نظام إدارة درجات الطلاب - PowerShell
# تشغيل: .\start.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    نظام إدارة درجات الطلاب" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# التحقق من وجود Node.js
Write-Host "🔍 فحص Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js مثبت - الإصدار: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ خطأ: Node.js غير مثبت" -ForegroundColor Red
    Write-Host ""
    Write-Host "يرجى تحميل وتثبيت Node.js من:" -ForegroundColor Yellow
    Write-Host "https://nodejs.org/" -ForegroundColor Cyan
    Write-Host ""
    Read-Host "اضغط Enter للمتابعة"
    exit 1
}

Write-Host ""

# التحقق من وجود package.json
if (!(Test-Path "package.json")) {
    Write-Host "❌ خطأ: ملف package.json غير موجود" -ForegroundColor Red
    Write-Host "تأكد من أنك في المجلد الصحيح للمشروع" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "اضغط Enter للمتابعة"
    exit 1
}

# التحقق من وجود node_modules
if (!(Test-Path "node_modules")) {
    Write-Host "📦 تثبيت التبعيات لأول مرة..." -ForegroundColor Yellow
    Write-Host "هذا قد يستغرق بضع دقائق..." -ForegroundColor Yellow
    Write-Host ""
    try {
        npm install
        Write-Host "✅ تم تثبيت التبعيات بنجاح" -ForegroundColor Green
    } catch {
        Write-Host "❌ فشل في تثبيت التبعيات" -ForegroundColor Red
        Write-Host ""
        Read-Host "اضغط Enter للمتابعة"
        exit 1
    }
    Write-Host ""
}

# إنشاء مجلد قاعدة البيانات إذا لم يكن موجوداً
if (!(Test-Path "database")) {
    Write-Host "📁 إنشاء مجلد قاعدة البيانات..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Name "database" | Out-Null
    Write-Host "✅ تم إنشاء مجلد database" -ForegroundColor Green
    Write-Host ""
}

# إنشاء مجلد الأصول إذا لم يكن موجوداً
if (!(Test-Path "assets")) {
    Write-Host "🎨 إنشاء مجلد الأصول..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Name "assets" | Out-Null
    Write-Host "✅ تم إنشاء مجلد assets" -ForegroundColor Green
    Write-Host ""
}

Write-Host "🚀 بدء تشغيل التطبيق..." -ForegroundColor Green
Write-Host ""
Write-Host "للإغلاق: اضغط Ctrl+C في هذه النافذة" -ForegroundColor Cyan
Write-Host "أو أغلق نافذة التطبيق" -ForegroundColor Cyan
Write-Host ""

# محاولة تشغيل التطبيق العادي أولاً
Write-Host "📝 محاولة تشغيل الإصدار الكامل..." -ForegroundColor Yellow
try {
    npm start
    $fullVersionResult = $LASTEXITCODE
} catch {
    $fullVersionResult = 1
}

# في حالة فشل الإصدار العادي، جرب الإصدار المبسط
if ($fullVersionResult -ne 0) {
    Write-Host ""
    Write-Host "⚠️ فشل الإصدار الكامل، جاري تجربة الإصدار المبسط..." -ForegroundColor Yellow
    Write-Host ""
    
    # نسخ ملف package-simple.json إلى package.json
    if (Test-Path "package-simple.json") {
        Copy-Item "package-simple.json" "package.json" -Force
        Write-Host "✅ تم التبديل إلى الإصدار المبسط" -ForegroundColor Green
        Write-Host ""
        
        # تشغيل الإصدار المبسط
        try {
            npm start
        } catch {
            Write-Host "❌ فشل الإصدار المبسط أيضاً" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ ملف الإصدار المبسط غير موجود" -ForegroundColor Red
    }
}

# في حالة الخطأ
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ حدث خطأ في تشغيل التطبيق" -ForegroundColor Red
    Write-Host ""
    Write-Host "للمساعدة:" -ForegroundColor Yellow
    Write-Host "1. تأكد من تثبيت Node.js الإصدار 16 أو أحدث" -ForegroundColor White
    Write-Host "2. شغل الأمر: npm install" -ForegroundColor White
    Write-Host "3. شغل: .\fix-errors.ps1" -ForegroundColor White
    Write-Host "4. تحقق من ملف README-DESKTOP.md" -ForegroundColor White
    Write-Host ""
}

Read-Host "اضغط Enter للمتابعة"
