# 🚀 دليل البناء السريع

## ❌ مشكلة في build.ps1؟

إذا واجهت خطأ في `build.ps1`، استخدم البدائل التالية:

## ✅ الحلول السريعة

### **1. البناء السريع (موصى به):**
```powershell
.\quick-build.ps1
```

### **2. البناء البسيط:**
```powershell
.\build-simple.ps1
```

### **3. البناء اليدوي:**
```powershell
# نسخ إعدادات الإنتاج
Copy-Item "package-production.json" "package.json" -Force

# تنظيف
Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue

# تثبيت وبناء
npm install
npm run build-win

# استعادة الإعدادات
Copy-Item "package.json.backup" "package.json" -Force
```

### **4. استخدام Command Prompt:**
```cmd
build.bat
```

## 🎯 النتيجة المتوقعة

بعد نجاح البناء:
```
BUILD SUCCESS!
Files are in: C:\Users\MASTER\Desktop\macrk-flask\dist
Executable: C:\Users\MASTER\Desktop\macrk-flask\dist\win-unpacked\نظام إدارة درجات الطلاب.exe
```

## 🧪 اختبار الملف المبني

```powershell
# انتقل إلى مجلد النتائج
cd dist\win-unpacked

# شغل الملف التنفيذي
.\نظام إدارة درجات الطلاب.exe

# يجب أن يفتح بدون أخطاء
```

## 🔧 حل المشاكل

### **مشكلة: PowerShell Execution Policy**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### **مشكلة: Node.js غير موجود**
```powershell
# حمل وثبت من:
# https://nodejs.org/
```

### **مشكلة: فشل التثبيت**
```powershell
# تنظيف الكاش
npm cache clean --force

# إعادة المحاولة
npm install
```

### **مشكلة: فشل البناء**
```powershell
# تأكد من المساحة الكافية (2+ GB)
# شغل PowerShell كمدير
# تحقق من الاتصال بالإنترنت
```

## 📁 الملفات المطلوبة

تأكد من وجود هذه الملفات:
- ✅ `package-production.json`
- ✅ `main-production.js`
- ✅ `index.html`
- ✅ جميع ملفات JavaScript الأخرى

## 🎉 النجاح!

إذا نجح البناء:
1. ستجد الملفات في مجلد `dist`
2. الملف التنفيذي في `dist\win-unpacked\`
3. يمكنك تشغيله مباشرة
4. لا مزيد من رسائل "JavaScript error"

---

**جرب الآن:**
```powershell
.\quick-build.ps1
```
