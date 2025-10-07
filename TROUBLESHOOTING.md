# 🔧 دليل حل المشاكل - نظام إدارة درجات الطلاب

## ❌ خطأ: "A JavaScript error occurred in the main process"

### 🎯 الأسباب المحتملة:
1. **مكتبات مفقودة**: `sqlite3` أو `electron-store` غير مثبتة
2. **إصدار Node.js قديم**: يحتاج الإصدار 16 أو أحدث
3. **ملفات تالفة**: تلف في ملفات المشروع
4. **صلاحيات النظام**: عدم وجود صلاحيات كافية

### 🚀 الحلول السريعة:

#### **الحل الأول: الإصلاح التلقائي**
```bash
# انقر نقراً مزدوجاً على:
fix-errors.bat

# أو شغل يدوياً:
npm install electron --save-dev
```

#### **الحل الثاني: استخدام الإصدار المبسط**
```bash
# نسخ الإصدار المبسط
copy package-simple.json package.json

# تشغيل التطبيق
npm start
```

#### **الحل الثالث: إعادة التثبيت الكامل**
```bash
# حذف المجلدات القديمة
rmdir /s /q node_modules
del package-lock.json

# إعادة التثبيت
npm install
```

## 🔍 تشخيص المشاكل

### **أداة التشخيص التلقائي:**
```bash
# انقر نقراً مزدوجاً على:
debug.bat

# سيفحص:
# ✅ Node.js والإصدار
# ✅ ملفات المشروع
# ✅ المجلدات المطلوبة
# ✅ التبعيات
# ✅ اختبار التشغيل
```

### **فحص يدوي:**
```bash
# فحص Node.js
node --version
npm --version

# فحص الملفات
dir package.json
dir main.js
dir index.html

# فحص التبعيات
dir node_modules\electron
```

## 🛠️ مشاكل شائعة وحلولها

### **1. "Cannot find module 'sqlite3'"**
```bash
# الحل:
npm install sqlite3 --optional

# أو استخدم الإصدار المبسط:
copy package-simple.json package.json
npm start
```

### **2. "Cannot find module 'electron-store'"**
```bash
# الحل:
npm install electron-store --optional

# أو استخدم الإصدار المبسط:
copy package-simple.json package.json
npm start
```

### **3. "Node.js version not supported"**
```bash
# حمل Node.js الأحدث من:
# https://nodejs.org/

# تحقق من الإصدار:
node --version
# يجب أن يكون 16.0.0 أو أحدث
```

### **4. "Permission denied" أو "Access denied"**
```bash
# Windows: شغل Command Prompt كمدير
# انقر بالزر الأيمن على Command Prompt
# اختر "Run as administrator"

# أو غير صلاحيات المجلد:
# انقر بالزر الأيمن على مجلد المشروع
# Properties > Security > Edit
# أعط Full Control للمستخدم الحالي
```

### **5. "ENOENT: no such file or directory"**
```bash
# إنشاء المجلدات المفقودة:
mkdir database
mkdir assets

# أو شغل:
fix-errors.bat
```

### **6. "Electron failed to install"**
```bash
# تنظيف الكاش:
npm cache clean --force

# إعادة المحاولة:
npm install electron --save-dev

# أو تحميل يدوي:
npm install electron@latest --save-dev --force
```

## 🔄 خطوات الإصلاح المتدرجة

### **المستوى 1: إصلاح بسيط**
```bash
1. شغل: fix-errors.bat
2. انتظر انتهاء العملية
3. شغل: start.bat
```

### **المستوى 2: إصلاح متوسط**
```bash
1. احذف مجلد node_modules
2. احذف package-lock.json
3. شغل: npm install electron --save-dev
4. شغل: npm start
```

### **المستوى 3: إصلاح متقدم**
```bash
1. تأكد من إصدار Node.js (16+)
2. شغل Command Prompt كمدير
3. انتقل إلى مجلد المشروع
4. شغل:
   npm cache clean --force
   rmdir /s /q node_modules
   del package-lock.json
   copy package-simple.json package.json
   npm install
   npm start
```

### **المستوى 4: إعادة بناء كاملة**
```bash
1. حمل Node.js الأحدث من nodejs.org
2. أعد تثبيت Node.js
3. أعد تشغيل الكمبيوتر
4. انسخ ملفات المشروع إلى مجلد جديد
5. شغل fix-errors.bat في المجلد الجديد
```

## 📋 قائمة فحص المتطلبات

### **✅ متطلبات النظام:**
- [ ] Windows 10/11, macOS 10.14+, أو Linux
- [ ] Node.js الإصدار 16 أو أحدث
- [ ] 4 GB RAM (الحد الأدنى)
- [ ] 500 MB مساحة تخزين
- [ ] اتصال إنترنت (للتثبيت الأول)

### **✅ ملفات المشروع:**
- [ ] package.json موجود
- [ ] main.js موجود
- [ ] main-simple.js موجود (نسخة احتياطية)
- [ ] index.html موجود
- [ ] مجلد database موجود
- [ ] مجلد assets موجود

### **✅ التبعيات:**
- [ ] electron مثبت
- [ ] node_modules موجود
- [ ] لا توجد أخطاء في npm install

## 🆘 طلب المساعدة

### **معلومات مطلوبة للدعم:**
```bash
# شغل هذه الأوامر وأرسل النتائج:
node --version
npm --version
npm list electron
dir package.json
dir main.js

# محتوى ملف الخطأ (إن وجد):
type error.log
```

### **خطوات إعادة إنتاج المشكلة:**
1. اذكر نظام التشغيل والإصدار
2. اذكر الخطوات التي قمت بها
3. اذكر رسالة الخطأ الكاملة
4. اذكر متى بدأت المشكلة

### **ملفات مفيدة للدعم:**
- `error.log` - سجل أخطاء الإصدار الكامل
- `error-simple.log` - سجل أخطاء الإصدار المبسط
- `package.json` - إعدادات المشروع
- `settings.json` - إعدادات التطبيق

## 🎯 نصائح الوقاية

### **✅ افعل:**
- احتفظ بنسخة احتياطية من مجلد المشروع
- حدث Node.js بانتظام
- استخدم fix-errors.bat عند أول مشكلة
- اقرأ رسائل الخطأ بعناية

### **❌ لا تفعل:**
- لا تحذف ملفات المشروع الأساسية
- لا تعدل package.json يدوياً إلا إذا كنت متأكداً
- لا تثبت إصدارات قديمة من Node.js
- لا تشغل عدة نسخ من التطبيق في نفس الوقت

---

## 🎉 النجاح!

إذا نجحت في حل المشكلة:
1. احتفظ بنسخة احتياطية من المجلد الكامل
2. اكتب ملاحظة عن الحل الذي نجح معك
3. شارك الحل مع الآخرين إذا أمكن

**التطبيق يجب أن يعمل الآن بنجاح! 🚀**
