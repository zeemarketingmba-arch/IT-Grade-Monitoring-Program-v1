# ===================================================================
# سكريبت التحديث السريع - نظام إدارة درجات الطلاب
# Quick Update Script - Student Grades Management System
# ===================================================================

Write-Host "🚀 التحديث السريع..." -ForegroundColor Cyan

# حذف مجلد dist
if (Test-Path "dist") {
    Remove-Item "dist" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ تم حذف الملفات القديمة" -ForegroundColor Green
}

# بناء الملف التنفيذي
Write-Host "🔨 بناء الملف التنفيذي..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ تم التحديث بنجاح!" -ForegroundColor Green
    
    # عرض الملفات المُنشأة
    if (Test-Path "dist") {
        $files = @()
        if (Test-Path "dist\*Setup*.exe") { $files += "ملف التثبيت" }
        if (Test-Path "dist\win-unpacked\*.exe") { $files += "محمول 64-bit" }
        if (Test-Path "dist\win-ia32-unpacked\*.exe") { $files += "محمول 32-bit" }
        
        Write-Host "تم إنشاء: $($files -join ', ')" -ForegroundColor Cyan
    }
} else {
    Write-Host "❌ فشل التحديث" -ForegroundColor Red
}

Write-Host "تم الانتهاء." -ForegroundColor Gray
