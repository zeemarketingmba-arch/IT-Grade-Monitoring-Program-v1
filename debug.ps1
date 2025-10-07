# تشخيص أخطاء نظام إدارة درجات الطلاب - PowerShell
# تشغيل: .\debug.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    تشخيص أخطاء النظام" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# التحقق من Node.js
Write-Host "🔍 فحص Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✅ Node.js مثبت" -ForegroundColor Green
    Write-Host "   الإصدار: $nodeVersion" -ForegroundColor White
    Write-Host "   npm: $npmVersion" -ForegroundColor White
} catch {
    Write-Host "❌ Node.js غير مثبت" -ForegroundColor Red
    Write-Host ""
    Write-Host "يرجى تحميل وتثبيت Node.js من:" -ForegroundColor Yellow
    Write-Host "https://nodejs.org/" -ForegroundColor Cyan
    Write-Host ""
    Read-Host "اضغط Enter للخروج"
    exit 1
}

Write-Host ""

# التحقق من ملفات المشروع
Write-Host "🔍 فحص ملفات المشروع..." -ForegroundColor Yellow

$files = @(
    @{Name="package.json"; Required=$true},
    @{Name="main.js"; Required=$true},
    @{Name="main-simple.js"; Required=$false},
    @{Name="index.html"; Required=$true},
    @{Name="database.js"; Required=$true},
    @{Name="database-electron.js"; Required=$false}
)

foreach ($file in $files) {
    if (Test-Path $file.Name) {
        Write-Host "✅ $($file.Name) موجود" -ForegroundColor Green
    } else {
        if ($file.Required) {
            Write-Host "❌ $($file.Name) غير موجود" -ForegroundColor Red
        } else {
            Write-Host "⚠️ $($file.Name) غير موجود (اختياري)" -ForegroundColor Yellow
        }
    }
}

Write-Host ""

# التحقق من المجلدات
Write-Host "🔍 فحص المجلدات..." -ForegroundColor Yellow

if (!(Test-Path "database")) {
    Write-Host "⚠️ مجلد database غير موجود - سيتم إنشاؤه" -ForegroundColor Yellow
    New-Item -ItemType Directory -Name "database" | Out-Null
    Write-Host "✅ تم إنشاء مجلد database" -ForegroundColor Green
} else {
    Write-Host "✅ مجلد database موجود" -ForegroundColor Green
}

if (!(Test-Path "assets")) {
    Write-Host "⚠️ مجلد assets غير موجود - سيتم إنشاؤه" -ForegroundColor Yellow
    New-Item -ItemType Directory -Name "assets" | Out-Null
    Write-Host "✅ تم إنشاء مجلد assets" -ForegroundColor Green
} else {
    Write-Host "✅ مجلد assets موجود" -ForegroundColor Green
}

Write-Host ""

# التحقق من التبعيات
Write-Host "🔍 فحص التبعيات..." -ForegroundColor Yellow

if (!(Test-Path "node_modules")) {
    Write-Host "⚠️ node_modules غير موجود" -ForegroundColor Yellow
    Write-Host "📦 جاري تثبيت التبعيات..." -ForegroundColor Yellow
    try {
        npm install
        Write-Host "✅ تم تثبيت التبعيات بنجاح" -ForegroundColor Green
    } catch {
        Write-Host "❌ فشل في تثبيت التبعيات" -ForegroundColor Red
        Write-Host ""
        Write-Host "🔧 محاولة تثبيت Electron فقط..." -ForegroundColor Yellow
        try {
            npm install electron --save-dev
            Write-Host "✅ تم تثبيت Electron بنجاح" -ForegroundColor Green
        } catch {
            Write-Host "❌ فشل في تثبيت Electron" -ForegroundColor Red
            Read-Host "اضغط Enter للخروج"
            exit 1
        }
    }
} else {
    Write-Host "✅ node_modules موجود" -ForegroundColor Green
}

Write-Host ""

# فحص Electron
Write-Host "🔍 فحص Electron..." -ForegroundColor Yellow
if (Test-Path "node_modules\electron") {
    Write-Host "✅ Electron مثبت" -ForegroundColor Green
} else {
    Write-Host "❌ Electron غير مثبت" -ForegroundColor Red
    Write-Host "📦 جاري تثبيت Electron..." -ForegroundColor Yellow
    try {
        npm install electron --save-dev
        Write-Host "✅ تم تثبيت Electron بنجاح" -ForegroundColor Green
    } catch {
        Write-Host "❌ فشل في تثبيت Electron" -ForegroundColor Red
    }
}

Write-Host ""

# اختبار تشغيل سريع
Write-Host "🧪 اختبار تشغيل سريع..." -ForegroundColor Yellow
Write-Host ""

Write-Host "📝 محاولة 1: الإصدار الكامل" -ForegroundColor Cyan
Start-Sleep -Seconds 2

# تشغيل مؤقت للاختبار
$process = $null
try {
    $process = Start-Process -FilePath "npm" -ArgumentList "start" -PassThru -WindowStyle Hidden -RedirectStandardError "error.log"
    Start-Sleep -Seconds 5
    
    if (!$process.HasExited) {
        Write-Host "✅ الإصدار الكامل يعمل" -ForegroundColor Green
        $fullVersionResult = 0
    } else {
        Write-Host "❌ فشل الإصدار الكامل" -ForegroundColor Red
        $fullVersionResult = 1
    }
    
    # إغلاق العملية
    try {
        Stop-Process -Name "electron" -Force -ErrorAction SilentlyContinue
    } catch {}
    
} catch {
    Write-Host "❌ فشل الإصدار الكامل" -ForegroundColor Red
    $fullVersionResult = 1
}

if ($fullVersionResult -ne 0) {
    Write-Host ""
    Write-Host "📝 محاولة 2: الإصدار المبسط" -ForegroundColor Cyan
    
    if (Test-Path "package-simple.json") {
        Copy-Item "package-simple.json" "package.json" -Force
        
        try {
            $process = Start-Process -FilePath "npm" -ArgumentList "start" -PassThru -WindowStyle Hidden -RedirectStandardError "error-simple.log"
            Start-Sleep -Seconds 5
            
            if (!$process.HasExited) {
                Write-Host "✅ الإصدار المبسط يعمل" -ForegroundColor Green
                $simpleVersionResult = 0
            } else {
                Write-Host "❌ فشل الإصدار المبسط أيضاً" -ForegroundColor Red
                $simpleVersionResult = 1
            }
            
            # إغلاق العملية
            try {
                Stop-Process -Name "electron" -Force -ErrorAction SilentlyContinue
            } catch {}
            
        } catch {
            Write-Host "❌ فشل الإصدار المبسط أيضاً" -ForegroundColor Red
            $simpleVersionResult = 1
        }
    } else {
        Write-Host "❌ ملف الإصدار المبسط غير موجود" -ForegroundColor Red
        $simpleVersionResult = 1
    }
}

Write-Host ""

# عرض تقرير الأخطاء
Write-Host "📋 تقرير الأخطاء:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if (Test-Path "error.log") {
    Write-Host "🔴 أخطاء الإصدار الكامل:" -ForegroundColor Red
    Get-Content "error.log" | Write-Host
    Write-Host ""
}

if (Test-Path "error-simple.log") {
    Write-Host "🟡 أخطاء الإصدار المبسط:" -ForegroundColor Yellow
    Get-Content "error-simple.log" | Write-Host
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# توصيات الحلول
Write-Host "💡 توصيات الحلول:" -ForegroundColor Green
Write-Host ""

if ($fullVersionResult -ne 0) {
    Write-Host "1. شغل: .\fix-errors.ps1" -ForegroundColor White
    Write-Host "2. جرب: npm install sqlite3 --optional" -ForegroundColor White
    Write-Host "3. جرب: npm install electron-store --optional" -ForegroundColor White
    Write-Host "4. استخدم الإصدار المبسط: Copy-Item package-simple.json package.json" -ForegroundColor White
    Write-Host "5. أعد تثبيت Node.js من https://nodejs.org/" -ForegroundColor White
    Write-Host "6. شغل PowerShell كمدير" -ForegroundColor White
}

Write-Host "7. تحقق من ملف README-DESKTOP.md للمزيد من المساعدة" -ForegroundColor White
Write-Host "8. تحقق من ملف INSTALLATION-GUIDE.md" -ForegroundColor White
Write-Host ""

Write-Host "📞 للحصول على المساعدة:" -ForegroundColor Cyan
Write-Host "- شغل: .\fix-errors.ps1 للإصلاح التلقائي" -ForegroundColor White
Write-Host "- راجع ملف TROUBLESHOOTING.md" -ForegroundColor White
Write-Host ""

Read-Host "اضغط Enter للخروج"
