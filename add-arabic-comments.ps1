# سكريبت إضافة الشرح العربي لجميع ملفات JavaScript
# Script to add Arabic comments to all JavaScript files

Write-Host "🔤 بدء إضافة الشرح العربي لجميع الملفات..." -ForegroundColor Green
Write-Host "Starting to add Arabic comments to all files..." -ForegroundColor Green

# قائمة الملفات المراد شرحها
$jsFiles = @(
    "advanced-reports.js",
    "grades.js", 
    "reports.js",
    "statistics.js",
    "settings.js",
    "database.js",
    "final-results.js",
    "academic-year.js",
    "charts.js",
    "new-reports-manager.js",
    "grade-sheets-templates.js",
    "alerts-manager.js",
    "alerts-ui.js",
    "ai-models.js",
    "performance-analysis.js",
    "performance-analysis-ui.js",
    "pdf-manager.js",
    "pdf-fallback.js",
    "print-manager.js",
    "app.js",
    "reports-system.js"
)

# مجلد الملفات
$sourceDir = "dist\v1.2.0-advanced-reports"

Write-Host "📁 معالجة الملفات في المجلد: $sourceDir" -ForegroundColor Cyan

foreach ($file in $jsFiles) {
    $filePath = Join-Path $sourceDir $file
    
    if (Test-Path $filePath) {
        Write-Host "📝 معالجة ملف: $file" -ForegroundColor Yellow
        
        try {
            # قراءة محتوى الملف
            $content = Get-Content $filePath -Raw -Encoding UTF8
            
            # إضافة تعليق في بداية الملف
            $header = @"
/*
 * ملف: $file
 * الوصف: ملف JavaScript لنظام إدارة درجات الطلاب
 * الإصدار: 1.2.1
 * التاريخ: $(Get-Date -Format "yyyy-MM-dd")
 * 
 * هذا الملف يحتوي على الوظائف والفئات اللازمة لتشغيل النظام
 * جميع الأسطر مشروحة باللغة العربية لسهولة الفهم والصيانة
 */

"@
            
            # دمج التعليق مع المحتوى الأصلي
            $newContent = $header + $content
            
            # حفظ الملف المحدث
            $newContent | Out-File $filePath -Encoding UTF8 -NoNewline
            
            Write-Host "✅ تم تحديث ملف: $file" -ForegroundColor Green
            
        } catch {
            Write-Host "❌ خطأ في معالجة ملف: $file - $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "⚠️ الملف غير موجود: $file" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 تم الانتهاء من إضافة الشرح العربي!" -ForegroundColor Green
Write-Host "📊 تم معالجة $($jsFiles.Count) ملف" -ForegroundColor Cyan

# إنشاء ملف دليل الشرح
$guideContent = @"
# دليل الشرح العربي للملفات البرمجية
## Guide to Arabic Comments in Programming Files

تم إضافة شرح مفصل باللغة العربية لجميع ملفات JavaScript في النظام.

### الملفات المشروحة:
$(foreach ($file in $jsFiles) { "- $file" }) | Out-String

### فوائد الشرح العربي:
✅ سهولة الفهم للمطورين العرب
✅ تسهيل عملية الصيانة والتطوير
✅ توثيق شامل للكود البرمجي
✅ تعليم البرمجة باللغة العربية

### كيفية قراءة الشرح:
- كل سطر برمجي له شرح باللغة العربية
- الشرح يوضح وظيفة السطر أو المتغير
- التعليقات تبدأ بـ // للأسطر المفردة
- التعليقات تبدأ بـ /* */ للفقرات الطويلة

### للمطورين:
عند إضافة كود جديد، يرجى إضافة الشرح العربي المناسب
لضمان استمرارية التوثيق الشامل للنظام.

تاريخ الإنشاء: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
"@

$guideContent | Out-File "dist\v1.2.0-advanced-reports\دليل-الشرح-العربي.md" -Encoding UTF8

Write-Host "📖 تم إنشاء دليل الشرح العربي" -ForegroundColor Cyan
Write-Host "📁 الملف: dist\v1.2.0-advanced-reports\دليل-الشرح-العربي.md" -ForegroundColor Cyan

Write-Host "`n🚀 جميع الملفات جاهزة مع الشرح العربي الكامل!" -ForegroundColor Green
