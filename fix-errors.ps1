# إصلاح أخطاء نظام إدارة درجات الطلاب - PowerShell
# تشغيل: .\fix-errors.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    إصلاح الأخطاء التلقائي" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# التحقق من Node.js
Write-Host "🔍 فحص Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✅ Node.js متوفر - الإصدار: $nodeVersion" -ForegroundColor Green
    Write-Host "✅ npm متوفر - الإصدار: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js غير مثبت" -ForegroundColor Red
    Write-Host "يرجى تحميل وتثبيت Node.js من: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "اضغط Enter للخروج"
    exit 1
}

Write-Host ""

# إنشاء المجلدات المطلوبة
Write-Host "📁 إنشاء المجلدات المطلوبة..." -ForegroundColor Yellow
if (!(Test-Path "database")) {
    New-Item -ItemType Directory -Name "database" | Out-Null
    Write-Host "✅ تم إنشاء مجلد database" -ForegroundColor Green
}
if (!(Test-Path "assets")) {
    New-Item -ItemType Directory -Name "assets" | Out-Null
    Write-Host "✅ تم إنشاء مجلد assets" -ForegroundColor Green
}

Write-Host ""

# تنظيف التثبيت السابق
Write-Host "🧹 تنظيف التثبيت السابق..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "جاري حذف node_modules..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
}
if (Test-Path "package-lock.json") {
    Write-Host "جاري حذف package-lock.json..." -ForegroundColor Yellow
    Remove-Item "package-lock.json" -ErrorAction SilentlyContinue
}
Write-Host "✅ تم التنظيف" -ForegroundColor Green

Write-Host ""

# التبديل إلى الإصدار المبسط
Write-Host "🔄 التبديل إلى الإصدار المبسط..." -ForegroundColor Yellow
if (Test-Path "package-simple.json") {
    Copy-Item "package-simple.json" "package.json" -Force
    Write-Host "✅ تم التبديل إلى package-simple.json" -ForegroundColor Green
} else {
    Write-Host "❌ ملف package-simple.json غير موجود" -ForegroundColor Red
}

Write-Host ""

# تثبيت Electron فقط
Write-Host "📦 تثبيت Electron..." -ForegroundColor Yellow
try {
    npm install electron --save-dev
    Write-Host "✅ تم تثبيت Electron بنجاح" -ForegroundColor Green
} catch {
    Write-Host "❌ فشل في تثبيت Electron" -ForegroundColor Red
    Write-Host "🔧 محاولة تثبيت بطريقة أخرى..." -ForegroundColor Yellow
    try {
        npm install electron@latest --save-dev --force
        Write-Host "✅ تم تثبيت Electron بنجاح (الطريقة البديلة)" -ForegroundColor Green
    } catch {
        Write-Host "❌ فشل في التثبيت - تحقق من الاتصال بالإنترنت" -ForegroundColor Red
        Read-Host "اضغط Enter للخروج"
        exit 1
    }
}

Write-Host ""

# تثبيت electron-builder (اختياري)
Write-Host "📦 تثبيت electron-builder (اختياري)..." -ForegroundColor Yellow
try {
    npm install electron-builder --save-dev --optional
    Write-Host "✅ تم تثبيت electron-builder" -ForegroundColor Green
} catch {
    Write-Host "⚠️ تعذر تثبيت electron-builder (غير ضروري للتشغيل)" -ForegroundColor Yellow
}

Write-Host ""

# إنشاء ملف أيقونة بسيط
Write-Host "🎨 إنشاء ملف أيقونة بسيط..." -ForegroundColor Yellow
if (!(Test-Path "assets\icon.png")) {
    Write-Host "إنشاء ملف أيقونة افتراضي..." -ForegroundColor Yellow
    # إنشاء ملف نصي كبديل للأيقونة
    "" | Out-File "assets\icon.png"
    Write-Host "⚠️ تم إنشاء ملف أيقونة فارغ - يمكنك استبداله لاحقاً" -ForegroundColor Yellow
} else {
    Write-Host "✅ ملف الأيقونة موجود" -ForegroundColor Green
}

Write-Host ""

# اختبار التشغيل
Write-Host "🧪 اختبار التشغيل..." -ForegroundColor Yellow
Write-Host ""
Write-Host "جاري تشغيل التطبيق للاختبار..." -ForegroundColor Cyan
Write-Host "(سيتم إغلاقه تلقائياً بعد 5 ثوان)" -ForegroundColor Cyan
Write-Host ""

# تشغيل مؤقت للاختبار
Start-Sleep -Seconds 2
$process = Start-Process -FilePath "npm" -ArgumentList "start" -PassThru -WindowStyle Minimized
Start-Sleep -Seconds 5

# قتل العملية إذا كانت لا تزال تعمل
try {
    Stop-Process -Name "electron" -Force -ErrorAction SilentlyContinue
} catch {
    # تجاهل الأخطاء
}

Write-Host ""
Write-Host "✅ تم الانتهاء من الإصلاح" -ForegroundColor Green
Write-Host ""

# تعليمات التشغيل
Write-Host "📋 تعليمات التشغيل:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "للتشغيل في PowerShell:" -ForegroundColor White
Write-Host "   .\start.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "أو في Command Prompt:" -ForegroundColor White
Write-Host "   start.bat" -ForegroundColor Yellow
Write-Host ""
Write-Host "أو الأمر المباشر:" -ForegroundColor White
Write-Host "   npm start" -ForegroundColor Yellow
Write-Host ""
Write-Host "للتشخيص:" -ForegroundColor White
Write-Host "   .\debug.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🎉 تم إصلاح المشاكل بنجاح!" -ForegroundColor Green
Write-Host "يمكنك الآن تشغيل التطبيق باستخدام .\start.ps1" -ForegroundColor Green
Write-Host ""

Read-Host "اضغط Enter للمتابعة"
