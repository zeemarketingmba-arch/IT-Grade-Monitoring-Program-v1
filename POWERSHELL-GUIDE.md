# 🔷 دليل PowerShell - نظام إدارة درجات الطلاب

## ⚡ التشغيل السريع في PowerShell

### 🎯 الأوامر الأساسية:

```powershell
# الإصلاح التلقائي (موصى به أولاً)
.\fix-errors.ps1

# تشغيل التطبيق
.\start.ps1

# تشخيص المشاكل
.\debug.ps1
```

## 🔧 الفرق بين PowerShell و Command Prompt

### ❌ في PowerShell لا تعمل:
```powershell
# هذه الأوامر لا تعمل في PowerShell:
fix-errors.bat
start.bat
debug.bat
```

### ✅ في PowerShell استخدم:
```powershell
# الطريقة الصحيحة في PowerShell:
.\fix-errors.ps1
.\start.ps1
.\debug.ps1

# أو للملفات .bat:
.\fix-errors.bat
.\start.bat
.\debug.bat
```

## 🚀 خطوات التشغيل الأولى

### 1. فتح PowerShell:
```powershell
# اضغط Win + X
# اختر "Windows PowerShell" أو "Terminal"
# انتقل إلى مجلد المشروع:
cd "C:\Users\MASTER\Desktop\macrk-flask"
```

### 2. تشغيل الإصلاح التلقائي:
```powershell
# شغل الإصلاح التلقائي:
.\fix-errors.ps1

# انتظر انتهاء العملية
# ستظهر رسالة "تم إصلاح المشاكل بنجاح!"
```

### 3. تشغيل التطبيق:
```powershell
# شغل التطبيق:
.\start.ps1

# يجب أن يفتح التطبيق بدون أخطاء
```

## 🔍 حل مشاكل PowerShell الشائعة

### **مشكلة: "Execution Policy"**
```powershell
# إذا ظهرت رسالة خطأ حول Execution Policy:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# ثم جرب مرة أخرى:
.\fix-errors.ps1
```

### **مشكلة: "File not found"**
```powershell
# تأكد من أنك في المجلد الصحيح:
Get-Location

# يجب أن يظهر:
# C:\Users\MASTER\Desktop\macrk-flask

# إذا لم تكن في المجلد الصحيح:
cd "C:\Users\MASTER\Desktop\macrk-flask"
```

### **مشكلة: "Access Denied"**
```powershell
# شغل PowerShell كمدير:
# 1. اضغط Win + X
# 2. اختر "Windows PowerShell (Admin)"
# 3. انتقل إلى مجلد المشروع
# 4. شغل الأوامر
```

## 📋 أوامر مفيدة في PowerShell

### **فحص الملفات:**
```powershell
# عرض محتويات المجلد:
Get-ChildItem

# فحص ملف معين:
Test-Path "package.json"
Test-Path "main.js"

# عرض محتوى ملف:
Get-Content "package.json"
```

### **إدارة العمليات:**
```powershell
# عرض العمليات الجارية:
Get-Process electron

# إيقاف عملية:
Stop-Process -Name "electron" -Force
```

### **فحص Node.js:**
```powershell
# فحص إصدار Node.js:
node --version
npm --version

# فحص المسار:
Get-Command node
Get-Command npm
```

## 🎯 سيناريوهات الاستخدام

### **السيناريو 1: تشغيل لأول مرة**
```powershell
# 1. فتح PowerShell في مجلد المشروع
cd "C:\Users\MASTER\Desktop\macrk-flask"

# 2. تشغيل الإصلاح التلقائي
.\fix-errors.ps1

# 3. تشغيل التطبيق
.\start.ps1
```

### **السيناريو 2: مشكلة في التشغيل**
```powershell
# 1. تشخيص المشكلة
.\debug.ps1

# 2. قراءة التقرير والتوصيات

# 3. تطبيق الإصلاح المقترح
.\fix-errors.ps1

# 4. إعادة المحاولة
.\start.ps1
```

### **السيناريو 3: تحديث التطبيق**
```powershell
# 1. تنظيف التثبيت السابق
Remove-Item -Recurse -Force "node_modules"
Remove-Item "package-lock.json"

# 2. إعادة التثبيت
.\fix-errors.ps1

# 3. تشغيل التطبيق
.\start.ps1
```

## 🔄 التبديل بين الإصدارات

### **استخدام الإصدار الكامل:**
```powershell
# نسخ الإصدار الكامل:
Copy-Item "package.json.backup" "package.json" -Force

# تثبيت التبعيات الكاملة:
npm install

# تشغيل:
npm start
```

### **استخدام الإصدار المبسط:**
```powershell
# نسخ الإصدار المبسط:
Copy-Item "package-simple.json" "package.json" -Force

# تثبيت Electron فقط:
npm install electron --save-dev

# تشغيل:
npm start
```

## 🛠️ أدوات التشخيص المتقدمة

### **فحص شامل للنظام:**
```powershell
# معلومات النظام:
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion

# معلومات PowerShell:
$PSVersionTable

# فحص المتغيرات البيئية:
$env:PATH -split ';' | Where-Object { $_ -like "*node*" }
```

### **فحص الشبكة:**
```powershell
# اختبار الاتصال بالإنترنت:
Test-NetConnection -ComputerName "registry.npmjs.org" -Port 443

# فحص إعدادات npm:
npm config list
```

## 📞 الحصول على المساعدة

### **معلومات مطلوبة للدعم:**
```powershell
# شغل هذه الأوامر وأرسل النتائج:
Write-Host "=== معلومات النظام ===" -ForegroundColor Cyan
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion
Write-Host "=== إصدار PowerShell ===" -ForegroundColor Cyan
$PSVersionTable.PSVersion
Write-Host "=== إصدار Node.js ===" -ForegroundColor Cyan
node --version
npm --version
Write-Host "=== محتويات المجلد ===" -ForegroundColor Cyan
Get-ChildItem -Name
Write-Host "=== حالة التبعيات ===" -ForegroundColor Cyan
Test-Path "node_modules"
Test-Path "package.json"
```

## 🎉 نصائح للنجاح

### **✅ افعل:**
- استخدم ملفات `.ps1` في PowerShell
- شغل `.\fix-errors.ps1` عند أول مشكلة
- احتفظ بنسخة احتياطية من `package.json`
- استخدم PowerShell كمدير عند الحاجة

### **❌ لا تفعل:**
- لا تنس النقطة والشرطة المائلة `.\`
- لا تخلط بين أوامر PowerShell و Command Prompt
- لا تتجاهل رسائل Execution Policy
- لا تشغل عدة نسخ من التطبيق

---

## 🚀 الخلاصة

**للتشغيل السريع في PowerShell:**

```powershell
# 1. انتقل إلى مجلد المشروع
cd "C:\Users\MASTER\Desktop\macrk-flask"

# 2. شغل الإصلاح التلقائي
.\fix-errors.ps1

# 3. شغل التطبيق
.\start.ps1
```

**الآن يجب أن يعمل التطبيق بنجاح! 🎯**
