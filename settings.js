/*
 * ملف: settings.js
 * الوصف: إدارة إعدادات النظام وبيانات المدرسة
 * الإصدار: 1.2.1
 * التاريخ: 2025-07-25
 *
 * هذا الملف يحتوي على فئة SettingsManager التي تدير
 * جميع إعدادات النظام وبيانات المؤسسة التعليمية
 */

// إدارة الإعدادات - الفئة الرئيسية لإدارة إعدادات النظام
class SettingsManager { // تعريف فئة إدارة الإعدادات
    constructor() { // دالة البناء للفئة
        this.defaultSettings = { // الإعدادات الافتراضية للنظام
            directorateName: '', // اسم الإدارة التعليمية
            schoolName: '', // اسم المدرسة
            supervisorName: '', // اسم المشرف أو مدير المدرسة
            teacherName: '', // اسم المعلم المسؤول
            academicYear: '2024-2025', // العام الدراسي الافتراضي
            semester: 'الأول', // الفصل الدراسي الافتراضي
            subjectName: 'تقنية المعلومات' // اسم المادة الافتراضي
        };
    }

    // تهيئة إدارة الإعدادات - بدء تشغيل نظام الإعدادات
    async init() { // دالة غير متزامنة للتهيئة
        await this.loadSettings(); // تحميل الإعدادات المحفوظة
        await this.loadAcademicYears(); // تحميل قائمة الأعوام الدراسية
        this.setupEventListeners(); // إعداد مستمعي الأحداث
        await this.updateSystemInfo(); // تحديث معلومات النظام
    }

    // إعداد مستمعي الأحداث - ربط الأحداث بالعناصر
    setupEventListeners() { // دالة لإعداد التفاعل مع المستخدم
        // نموذج الإعدادات - البحث عن نموذج إعدادات النظام
        const settingsForm = document.getElementById('settings-form'); // الحصول على نموذج الإعدادات
        if (settingsForm) { // التحقق من وجود النموذج
            settingsForm.addEventListener('submit', (e) => this.handleSettingsSubmit(e)); // ربط حدث الإرسال بدالة المعالجة
        }
    }

    // تحميل الإعدادات من قاعدة البيانات
    async loadSettings() {
        try {
            const settings = await database.getAllSettings();

            // دمج الإعدادات المحفوظة مع الافتراضية
            const finalSettings = { ...this.defaultSettings, ...settings };

            // إذا لم يكن هناك عام دراسي محفوظ، استخدم العام الحالي
            if (!finalSettings.academicYear) {
                finalSettings.academicYear = this.getCurrentAcademicYear();
                // حفظ العام الدراسي الافتراضي
                await database.saveSetting('academicYear', finalSettings.academicYear);
            }

            // ملء النموذج
            this.populateForm(finalSettings);

        } catch (error) {
            console.error('خطأ في تحميل الإعدادات:', error);
            // استخدام الإعدادات الافتراضية مع العام الحالي
            const defaultSettings = { ...this.defaultSettings };
            defaultSettings.academicYear = this.getCurrentAcademicYear();
            this.populateForm(defaultSettings);
        }
    }

    // تحميل السنوات الدراسية
    async loadAcademicYears() {
        try {
            // تحميل السنوات المحفوظة
            const savedYears = await database.getAcademicYears();

            // إنشاء قائمة السنوات الافتراضية
            const currentYear = new Date().getFullYear();
            const defaultYears = [];

            // إضافة السنوات من 3 سنوات ماضية إلى 3 سنوات قادمة
            for (let i = -3; i <= 3; i++) {
                const year = currentYear + i;
                defaultYears.push(`${year}-${year + 1}`);
            }

            // دمج السنوات المحفوظة مع الافتراضية
            const allYears = [...new Set([...defaultYears, ...savedYears])];
            allYears.sort();

            // ملء القائمة المنسدلة
            this.populateAcademicYearSelect(allYears);

        } catch (error) {
            console.error('خطأ في تحميل السنوات الدراسية:', error);
            // إنشاء سنوات افتراضية في حالة الخطأ
            this.createDefaultAcademicYears();
        }
    }

    // ملء القائمة المنسدلة للسنوات الدراسية
    populateAcademicYearSelect(years) {
        const select = document.getElementById('academic-year');
        if (!select) return;

        // مسح الخيارات الموجودة (عدا الخيار الأول)
        while (select.children.length > 1) {
            select.removeChild(select.lastChild);
        }

        // إضافة السنوات
        years.forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            select.appendChild(option);
        });

        // تحديد السنة الحالية إذا كانت موجودة
        const currentAcademicYear = this.getCurrentAcademicYear();
        if (years.includes(currentAcademicYear)) {
            select.value = currentAcademicYear;
        }
    }

    // إنشاء سنوات افتراضية
    createDefaultAcademicYears() {
        const currentYear = new Date().getFullYear();
        const defaultYears = [];

        for (let i = -2; i <= 2; i++) {
            const year = currentYear + i;
            defaultYears.push(`${year}-${year + 1}`);
        }

        this.populateAcademicYearSelect(defaultYears);
    }

    // الحصول على السنة الدراسية الحالية
    getCurrentAcademicYear() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;

        // إذا كان الشهر من سبتمبر إلى ديسمبر، فالسنة الدراسية تبدأ من السنة الحالية
        // إذا كان من يناير إلى أغسطس، فالسنة الدراسية بدأت من السنة الماضية
        if (currentMonth >= 9) {
            return `${currentYear}-${currentYear + 1}`;
        } else {
            return `${currentYear - 1}-${currentYear}`;
        }
    }

    // ملء النموذج بالإعدادات
    populateForm(settings) {
        Object.entries(settings).forEach(([key, value]) => {
            const element = document.getElementById(this.camelToKebab(key));
            if (element) {
                // معالجة خاصة للعام الدراسي
                if (key === 'academicYear' && element.tagName === 'SELECT') {
                    // التأكد من وجود الخيار في القائمة
                    const option = Array.from(element.options).find(opt => opt.value === value);
                    if (option) {
                        element.value = value;
                    } else if (value) {
                        // إضافة الخيار إذا لم يكن موجوداً
                        const newOption = document.createElement('option');
                        newOption.value = value;
                        newOption.textContent = value;
                        element.appendChild(newOption);
                        element.value = value;
                    }
                } else {
                    element.value = value || '';
                }
            }
        });
    }

    // تحويل camelCase إلى kebab-case
    camelToKebab(str) {
        return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
    }

    // معالجة إرسال نموذج الإعدادات
    async handleSettingsSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const settings = {};
        
        // جمع البيانات من النموذج
        for (const [key, value] of formData.entries()) {
            settings[this.kebabToCamel(key)] = value.trim();
        }

        // التحقق من صحة البيانات
        if (!this.validateSettings(settings)) {
            return;
        }

        try {
            // حفظ الإعدادات
            await database.saveMultipleSettings(settings);

            // تحديث العام الدراسي في مدير السنة الدراسية إذا تم تغييره
            if (settings.academicYear && typeof academicYearManager !== 'undefined') {
                await this.updateAcademicYearManager(settings.academicYear);
            }

            this.showMessage('تم حفظ الإعدادات بنجاح', 'success');

            // تحديث معلومات النظام
            await this.updateSystemInfo();

            // إشعار المكونات الأخرى بتحديث الإعدادات
            this.notifySettingsUpdate(settings);

        } catch (error) {
            console.error('خطأ في حفظ الإعدادات:', error);
            this.showMessage('خطأ في حفظ الإعدادات', 'error');
        }
    }

    // تحويل kebab-case إلى camelCase
    kebabToCamel(str) {
        return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    }

    // تحديث مدير السنة الدراسية
    async updateAcademicYearManager(newAcademicYear) {
        try {
            if (typeof academicYearManager !== 'undefined' && academicYearManager.currentAcademicYear !== newAcademicYear) {
                console.log(`تحديث العام الدراسي من ${academicYearManager.currentAcademicYear} إلى ${newAcademicYear}`);

                // تحديث العام الدراسي في المدير
                academicYearManager.currentAcademicYear = newAcademicYear;

                // حفظ الإعدادات الجديدة
                await academicYearManager.saveAcademicYearSettings();

                // تحديث واجهة المستخدم
                academicYearManager.updateUI();

                // إشعار المكونات الأخرى بالتغيير
                academicYearManager.notifyYearChange(newAcademicYear);

                console.log('تم تحديث العام الدراسي بنجاح');
            }
        } catch (error) {
            console.error('خطأ في تحديث مدير السنة الدراسية:', error);
        }
    }

    // إشعار المكونات الأخرى بتحديث الإعدادات
    notifySettingsUpdate(settings) {
        try {
            // إرسال حدث مخصص لإشعار المكونات الأخرى
            const event = new CustomEvent('settingsUpdated', {
                detail: {
                    settings: settings,
                    timestamp: new Date().toISOString()
                }
            });
            document.dispatchEvent(event);

            // تحديث العناصر في الصفحة
            this.updatePageElements(settings);

        } catch (error) {
            console.error('خطأ في إشعار تحديث الإعدادات:', error);
        }
    }

    // تحديث العناصر في الصفحة
    updatePageElements(settings) {
        try {
            // تحديث عرض العام الدراسي في جميع أنحاء الصفحة
            if (settings.academicYear) {
                const academicYearElements = document.querySelectorAll('.academic-year-display, #current-academic-year, #academic-year-display');
                academicYearElements.forEach(element => {
                    if (element) {
                        if (element.tagName === 'INPUT' || element.tagName === 'SELECT') {
                            element.value = settings.academicYear;
                        } else {
                            element.textContent = settings.academicYear;
                        }
                    }
                });
            }

            // تحديث اسم المدرسة
            if (settings.schoolName) {
                const schoolElements = document.querySelectorAll('.school-name-display, #school-name-display');
                schoolElements.forEach(element => {
                    if (element) {
                        element.textContent = settings.schoolName;
                    }
                });
            }

            // تحديث اسم المعلم
            if (settings.teacherName) {
                const teacherElements = document.querySelectorAll('.teacher-name-display, #teacher-name-display');
                teacherElements.forEach(element => {
                    if (element) {
                        element.textContent = settings.teacherName;
                    }
                });
            }

            // تحديث الفصل الدراسي
            if (settings.semester) {
                const semesterElements = document.querySelectorAll('.semester-display, #semester-display');
                semesterElements.forEach(element => {
                    if (element) {
                        if (element.tagName === 'SELECT') {
                            element.value = settings.semester;
                        } else {
                            element.textContent = settings.semester;
                        }
                    }
                });
            }

        } catch (error) {
            console.error('خطأ في تحديث عناصر الصفحة:', error);
        }
    }

    // التحقق من صحة الإعدادات
    validateSettings(settings) {
        if (!settings.schoolName || settings.schoolName.length < 2) {
            this.showMessage('اسم المدرسة مطلوب', 'error');
            return false;
        }

        if (!settings.teacherName || settings.teacherName.length < 2) {
            this.showMessage('اسم المعلم مطلوب', 'error');
            return false;
        }

        return true;
    }

    // إعادة تعيين الإعدادات
    async resetSettings() {
        const confirmed = await this.showConfirmation(
            'هل أنت متأكد من إعادة تعيين جميع الإعدادات إلى القيم الافتراضية؟'
        );

        if (confirmed) {
            try {
                // حفظ الإعدادات الافتراضية
                await database.saveMultipleSettings(this.defaultSettings);
                
                // إعادة ملء النموذج
                this.populateForm(this.defaultSettings);
                
                this.showMessage('تم إعادة تعيين الإعدادات بنجاح', 'success');
                
            } catch (error) {
                console.error('خطأ في إعادة تعيين الإعدادات:', error);
                this.showMessage('خطأ في إعادة تعيين الإعدادات', 'error');
            }
        }
    }

    // تحديث معلومات النظام
    async updateSystemInfo() {
        try {
            // تحديث تاريخ آخر تحديث
            const lastUpdateElement = document.getElementById('last-update-date');
            if (lastUpdateElement) {
                lastUpdateElement.textContent = new Date().toLocaleDateString('en-GB');
            }

            // تحديث عدد الطلاب
            const students = await database.getAllStudents();
            const totalStudentsElement = document.getElementById('total-students-count');
            if (totalStudentsElement) {
                totalStudentsElement.textContent = students.length;
            }

            // تحديث حجم البيانات
            const dataSize = await database.getDataSize();
            const dataSizeElement = document.getElementById('data-size');
            if (dataSizeElement) {
                dataSizeElement.textContent = dataSize;
            }

        } catch (error) {
            console.error('خطأ في تحديث معلومات النظام:', error);
        }
    }

    // إنشاء نسخة احتياطية
    async createBackup() {
        try {
            const backup = await database.createBackup();
            
            // تحويل البيانات إلى JSON
            const dataStr = JSON.stringify(backup, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            // إنشاء رابط التحميل
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
            link.click();

            this.showMessage('تم إنشاء النسخة الاحتياطية بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في إنشاء النسخة الاحتياطية:', error);
            this.showMessage('خطأ في إنشاء النسخة الاحتياطية', 'error');
        }
    }

    // استعادة من نسخة احتياطية
    async restoreBackup(file) {
        if (!file) return;

        try {
            const text = await file.text();
            const backupData = JSON.parse(text);

            // التحقق من صحة النسخة الاحتياطية
            if (!backupData.data || !backupData.version) {
                throw new Error('ملف النسخة الاحتياطية غير صحيح');
            }

            const confirmed = await this.showConfirmation(
                'هل أنت متأكد من استعادة البيانات؟ سيتم استبدال جميع البيانات الحالية.'
            );

            if (confirmed) {
                await database.restoreFromBackup(backupData);
                
                this.showMessage('تم استعادة البيانات بنجاح', 'success');
                
                // إعادة تحميل الصفحة لتحديث البيانات
                setTimeout(() => {
                    location.reload();
                }, 2000);
            }

        } catch (error) {
            console.error('خطأ في استعادة النسخة الاحتياطية:', error);
            this.showMessage('خطأ في استعادة النسخة الاحتياطية: ' + error.message, 'error');
        }
    }

    // مسح جميع البيانات
    async clearAllData() {
        const confirmed = await this.showConfirmation(
            'تحذير: سيتم حذف جميع بيانات الطلاب والدرجات نهائياً. هل أنت متأكد؟'
        );

        if (confirmed) {
            const doubleConfirmed = await this.showConfirmation(
                'هذا الإجراء لا يمكن التراجع عنه. هل أنت متأكد تماماً؟'
            );

            if (doubleConfirmed) {
                try {
                    await database.clearAllData();
                    
                    this.showMessage('تم مسح جميع البيانات بنجاح', 'success');
                    
                    // تحديث معلومات النظام
                    await this.updateSystemInfo();
                    
                    // إعادة تحميل الصفحة
                    setTimeout(() => {
                        location.reload();
                    }, 2000);

                } catch (error) {
                    console.error('خطأ في مسح البيانات:', error);
                    this.showMessage('خطأ في مسح البيانات', 'error');
                }
            }
        }
    }

    // عرض رسالة
    showMessage(message, type = 'info') {
        // إنشاء عنصر الرسالة
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1001;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;

        // تحديد لون الرسالة حسب النوع
        switch (type) {
            case 'success':
                messageDiv.style.background = '#28a745';
                break;
            case 'error':
                messageDiv.style.background = '#dc3545';
                break;
            case 'warning':
                messageDiv.style.background = '#ffc107';
                messageDiv.style.color = '#212529';
                break;
            default:
                messageDiv.style.background = '#17a2b8';
        }

        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);

        // إزالة الرسالة بعد 3 ثوان
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 3000);
    }

    // عرض نافذة التأكيد
    showConfirmation(message) {
        return new Promise((resolve) => {
            const modal = document.getElementById('confirmation-modal');
            const messageElement = document.getElementById('confirmation-message');
            const yesButton = document.getElementById('confirm-yes');
            const noButton = document.getElementById('confirm-no');

            messageElement.textContent = message;
            modal.style.display = 'flex';

            const handleYes = () => {
                modal.style.display = 'none';
                yesButton.removeEventListener('click', handleYes);
                noButton.removeEventListener('click', handleNo);
                resolve(true);
            };

            const handleNo = () => {
                modal.style.display = 'none';
                yesButton.removeEventListener('click', handleYes);
                noButton.removeEventListener('click', handleNo);
                resolve(false);
            };

            yesButton.addEventListener('click', handleYes);
            noButton.addEventListener('click', handleNo);
        });
    }
}

// إنشاء مثيل من مدير الإعدادات
const settingsManager = new SettingsManager();

// تصدير الكلاس والمثيل للنطاق العام
window.SettingsManager = SettingsManager;
window.settingsManager = settingsManager;

// دوال عامة للاستخدام في HTML
function resetSettings() {
    settingsManager.resetSettings();
}

function createBackup() {
    settingsManager.createBackup();
}

function restoreBackup(event) {
    const file = event.target.files[0];
    if (file) {
        settingsManager.restoreBackup(file);
    }
}

function clearAllData() {
    settingsManager.clearAllData();
}

// دوال عامة للاستخدام في HTML

// معالجة تغيير العام الدراسي
async function handleAcademicYearChange(selectedYear) {
    try {
        if (!selectedYear) return;

        console.log(`تغيير العام الدراسي إلى: ${selectedYear}`);

        // حفظ العام الدراسي الجديد
        await database.saveSetting('academicYear', selectedYear);

        // تحديث مدير السنة الدراسية إذا كان متاحاً
        if (typeof academicYearManager !== 'undefined') {
            await academicYearManager.updateCurrentAcademicYear(selectedYear);
        }

        // إشعار جميع المكونات بالتغيير
        const event = new CustomEvent('academicYearChanged', {
            detail: {
                year: selectedYear,
                isArchive: false,
                timestamp: new Date().toISOString()
            }
        });
        document.dispatchEvent(event);

        // تحديث عناصر واجهة المستخدم
        updateAcademicYearDisplay(selectedYear);

        // إظهار رسالة نجاح
        showMessage(`تم تحديث العام الدراسي إلى ${selectedYear}`, 'success');

    } catch (error) {
        console.error('خطأ في تغيير العام الدراسي:', error);
        showMessage('خطأ في تحديث العام الدراسي', 'error');
    }
}

// إضافة عام دراسي جديد
async function addNewAcademicYear() {
    try {
        const newYear = prompt('أدخل العام الدراسي الجديد (مثال: 2025-2026):');
        if (!newYear) return;

        // التحقق من صحة التنسيق
        const yearPattern = /^\d{4}-\d{4}$/;
        if (!yearPattern.test(newYear)) {
            showMessage('تنسيق العام الدراسي غير صحيح. استخدم التنسيق: YYYY-YYYY', 'error');
            return;
        }

        // التحقق من أن السنة الثانية أكبر من الأولى بسنة واحدة
        const [startYear, endYear] = newYear.split('-').map(Number);
        if (endYear !== startYear + 1) {
            showMessage('العام الدراسي يجب أن يكون متتالي (مثال: 2024-2025)', 'error');
            return;
        }

        // التحقق من عدم وجود العام مسبقاً
        const select = document.getElementById('academic-year');
        const existingOptions = Array.from(select.options).map(option => option.value);
        if (existingOptions.includes(newYear)) {
            showMessage('هذا العام الدراسي موجود بالفعل', 'error');
            return;
        }

        // إضافة العام الجديد إلى قاعدة البيانات
        await database.saveAcademicYear(newYear);

        // إضافة العام إلى القائمة المنسدلة
        const option = document.createElement('option');
        option.value = newYear;
        option.textContent = newYear;
        select.appendChild(option);

        // ترتيب الخيارات
        const options = Array.from(select.options).slice(1); // تجاهل الخيار الأول
        options.sort((a, b) => a.value.localeCompare(b.value));

        // إعادة إضافة الخيارات مرتبة
        options.forEach(option => select.appendChild(option));

        // تحديد العام الجديد
        select.value = newYear;

        // تطبيق التغيير
        await handleAcademicYearChange(newYear);

        showMessage(`تم إضافة العام الدراسي ${newYear} بنجاح`, 'success');

    } catch (error) {
        console.error('خطأ في إضافة العام الدراسي:', error);
        showMessage('خطأ في إضافة العام الدراسي', 'error');
    }
}

// تحديث عرض العام الدراسي في جميع أنحاء الصفحة
function updateAcademicYearDisplay(year) {
    try {
        // تحديث جميع عناصر عرض العام الدراسي
        const academicYearElements = document.querySelectorAll(
            '#current-academic-year, #academic-year-display, .academic-year-display, ' +
            '.year-value, [data-academic-year]'
        );

        academicYearElements.forEach(element => {
            if (element) {
                if (element.tagName === 'INPUT') {
                    element.value = year;
                } else {
                    element.textContent = year;
                }
            }
        });

        // تحديث عناوين التقارير
        const reportTitles = document.querySelectorAll('.report-title, .page-title');
        reportTitles.forEach(title => {
            if (title && title.textContent.includes('العام الدراسي')) {
                title.textContent = title.textContent.replace(/\d{4}-\d{4}/, year);
            }
        });

        console.log(`تم تحديث عرض العام الدراسي إلى: ${year}`);

    } catch (error) {
        console.error('خطأ في تحديث عرض العام الدراسي:', error);
    }
}
