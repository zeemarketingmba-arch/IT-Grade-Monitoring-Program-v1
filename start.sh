#!/bin/bash

# تعيين الترميز
export LANG=ar_SA.UTF-8

# ألوان للنص
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo
echo "========================================"
echo "    نظام إدارة درجات الطلاب"
echo "========================================"
echo

# التحقق من وجود Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ خطأ: Node.js غير مثبت${NC}"
    echo
    echo "يرجى تحميل وتثبيت Node.js من:"
    echo "https://nodejs.org/"
    echo
    echo "أو استخدم مدير الحزم:"
    echo "Ubuntu/Debian: sudo apt install nodejs npm"
    echo "macOS: brew install node"
    echo "CentOS/RHEL: sudo yum install nodejs npm"
    echo
    read -p "اضغط Enter للمتابعة..."
    exit 1
fi

# عرض إصدار Node.js
echo -e "${GREEN}✅ Node.js مثبت - الإصدار:${NC}"
node --version
echo

# التحقق من وجود package.json
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ خطأ: ملف package.json غير موجود${NC}"
    echo "تأكد من أنك في المجلد الصحيح للمشروع"
    echo
    read -p "اضغط Enter للمتابعة..."
    exit 1
fi

# التحقق من وجود node_modules
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 تثبيت التبعيات لأول مرة...${NC}"
    echo "هذا قد يستغرق بضع دقائق..."
    echo
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ فشل في تثبيت التبعيات${NC}"
        echo
        read -p "اضغط Enter للمتابعة..."
        exit 1
    fi
    echo -e "${GREEN}✅ تم تثبيت التبعيات بنجاح${NC}"
    echo
fi

# إنشاء مجلد قاعدة البيانات إذا لم يكن موجوداً
if [ ! -d "database" ]; then
    echo -e "${BLUE}📁 إنشاء مجلد قاعدة البيانات...${NC}"
    mkdir -p database
    echo -e "${GREEN}✅ تم إنشاء مجلد database${NC}"
    echo
fi

# إنشاء مجلد الأصول إذا لم يكن موجوداً
if [ ! -d "assets" ]; then
    echo -e "${BLUE}🎨 إنشاء مجلد الأصول...${NC}"
    mkdir -p assets
    echo -e "${GREEN}✅ تم إنشاء مجلد assets${NC}"
    echo
fi

# التحقق من صلاحيات الكتابة
if [ ! -w "database" ]; then
    echo -e "${YELLOW}⚠️ تحذير: لا توجد صلاحية كتابة في مجلد database${NC}"
    echo "قد تحتاج لتشغيل الأمر بصلاحيات أعلى أو تغيير صلاحيات المجلد"
    echo
fi

echo -e "${GREEN}🚀 بدء تشغيل التطبيق...${NC}"
echo
echo "للإغلاق: اضغط Ctrl+C في هذا Terminal"
echo "أو أغلق نافذة التطبيق"
echo

# تشغيل التطبيق
npm start

# في حالة الخطأ
if [ $? -ne 0 ]; then
    echo
    echo -e "${RED}❌ حدث خطأ في تشغيل التطبيق${NC}"
    echo
    echo "للمساعدة:"
    echo "1. تأكد من تثبيت Node.js الإصدار 16 أو أحدث"
    echo "2. شغل الأمر: npm install"
    echo "3. تحقق من صلاحيات المجلد"
    echo "4. راجع ملف README-DESKTOP.md"
    echo
    read -p "اضغط Enter للمتابعة..."
fi
