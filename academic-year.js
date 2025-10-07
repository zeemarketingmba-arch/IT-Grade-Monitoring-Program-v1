// إدارة السنة الدراسية والفصول
class AcademicYearManager {
    constructor() {
        this.currentAcademicYear = '';
        this.academicYears = [];
        this.semesters = {
            first: { name: 'الفصل الأول', startDate: '', endDate: '' },
            second: { name: 'الفصل الثاني', startDate: '', endDate: '' }
        };
        this.isArchiveMode = false;
        this.selectedArchiveYear = '';
    }

    // تهيئة إدارة السنة الدراسية
    async init() {
        await this.loadAcademicYearSettings();
        await this.loadAcademicYearsList();
        this.setupEventListeners();
        this.updateUI();
        console.log('تم تهيئة مدير السنة الدراسية');
    }

    // تحميل إعدادات السنة الدراسية
    async loadAcademicYearSettings() {
        try {
            // أولاً: محاولة تحميل العام الدراسي من الإعدادات العامة
            const generalAcademicYear = await database.getSetting('academicYear');

            // ثانياً: تحميل إعدادات السنة الدراسية المفصلة
            const settings = await database.getSettings();

            if (generalAcademicYear) {
                // استخدام العام الدراسي من الإعدادات العامة كأولوية
                this.currentAcademicYear = generalAcademicYear;
                console.log(`تم تحميل العام الدراسي من الإعدادات العامة: ${generalAcademicYear}`);
            } else if (settings && settings.academicYear && settings.academicYear.current) {
                // استخدام العام الدراسي من إعدادات السنة الدراسية المفصلة
                this.currentAcademicYear = settings.academicYear.current;
                console.log(`تم تحميل العام الدراسي من الإعدادات المفصلة: ${settings.academicYear.current}`);
            } else {
                // إنشاء عام دراسي افتراضي
                this.currentAcademicYear = this.generateCurrentYear();
                console.log(`تم إنشاء عام دراسي افتراضي: ${this.currentAcademicYear}`);
            }

            // تحميل إعدادات الفصول
            if (settings && settings.academicYear && settings.academicYear.semesters) {
                this.semesters = settings.academicYear.semesters;
            } else {
                this.semesters = this.getDefaultSemesters();
            }

            // حفظ الإعدادات إذا لم تكن موجودة
            if (!settings || !settings.academicYear) {
                await this.saveAcademicYearSettings();
            }

            // مزامنة مع الإعدادات العامة
            if (!generalAcademicYear) {
                await database.saveSetting('academicYear', this.currentAcademicYear);
            }

        } catch (error) {
            console.error('خطأ في تحميل إعدادات السنة الدراسية:', error);
            this.currentAcademicYear = this.generateCurrentYear();
            this.semesters = this.getDefaultSemesters();
        }
    }

    // حفظ إعدادات السنة الدراسية
    async saveAcademicYearSettings() {
        try {
            const settings = await database.getSettings() || {};
            settings.academicYear = {
                current: this.currentAcademicYear,
                semesters: this.semesters,
                lastUpdated: new Date().toISOString()
            };
            await database.saveSettings(settings);
            this.showMessage('تم حفظ إعدادات السنة الدراسية بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في حفظ إعدادات السنة الدراسية:', error);
            this.showMessage('خطأ في حفظ الإعدادات: ' + error.message, 'error');
        }
    }

    // تحميل قائمة السنوات الدراسية
    async loadAcademicYearsList() {
        try {
            const years = await database.getAcademicYears();
            this.academicYears = years || [];
            
            // إضافة السنة الحالية إذا لم تكن موجودة
            if (!this.academicYears.includes(this.currentAcademicYear)) {
                this.academicYears.push(this.currentAcademicYear);
                await database.saveAcademicYear(this.currentAcademicYear);
            }
            
            this.updateYearsList();
        } catch (error) {
            console.error('خطأ في تحميل قائمة السنوات:', error);
        }
    }

    // إنشاء سنة دراسية جديدة
    generateCurrentYear() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1; // الشهر يبدأ من 0
        
        // إذا كان الشهر من سبتمبر إلى ديسمبر، فالسنة الدراسية تبدأ من السنة الحالية
        // إذا كان من يناير إلى أغسطس، فالسنة الدراسية بدأت من السنة الماضية
        if (currentMonth >= 9) {
            return `${currentYear}-${currentYear + 1}`;
        } else {
            return `${currentYear - 1}-${currentYear}`;
        }
    }

    // الحصول على الفصول الافتراضية
    getDefaultSemesters() {
        const currentYear = new Date().getFullYear();
        return {
            first: {
                name: 'الفصل الأول',
                startDate: `${currentYear}-09-01`,
                endDate: `${currentYear + 1}-01-31`
            },
            second: {
                name: 'الفصل الثاني',
                startDate: `${currentYear + 1}-02-01`,
                endDate: `${currentYear + 1}-06-30`
            }
        };
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // حفظ إعدادات السنة الدراسية
        const saveBtn = document.getElementById('save-academic-year-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveCurrentSettings());
        }

        // إنشاء سنة دراسية جديدة
        const newYearBtn = document.getElementById('new-academic-year-btn');
        if (newYearBtn) {
            newYearBtn.addEventListener('click', () => this.createNewAcademicYear());
        }

        // تبديل وضع الأرشيف
        const archiveToggle = document.getElementById('archive-mode-toggle');
        if (archiveToggle) {
            archiveToggle.addEventListener('change', (e) => this.toggleArchiveMode(e.target.checked));
        }

        // اختيار سنة من الأرشيف
        const archiveSelect = document.getElementById('archive-year-select');
        if (archiveSelect) {
            archiveSelect.addEventListener('change', (e) => this.selectArchiveYear(e.target.value));
        }

        // مستمع لتحديث الإعدادات من صفحة الإعدادات
        document.addEventListener('settingsUpdated', (event) => {
            this.handleSettingsUpdate(event.detail);
        });

        // مستمع لتحديث العام الدراسي من الإعدادات العامة
        document.addEventListener('academicYearUpdated', (event) => {
            this.handleAcademicYearUpdate(event.detail);
        });
    }

    // تحديث واجهة المستخدم
    updateUI() {
        // تحديث عرض السنة الحالية
        const currentYearDisplay = document.getElementById('current-academic-year');
        if (currentYearDisplay) {
            currentYearDisplay.textContent = this.currentAcademicYear;
        }

        // تحديث حقول الفصول
        const firstSemesterStart = document.getElementById('first-semester-start');
        const firstSemesterEnd = document.getElementById('first-semester-end');
        const secondSemesterStart = document.getElementById('second-semester-start');
        const secondSemesterEnd = document.getElementById('second-semester-end');

        if (firstSemesterStart) firstSemesterStart.value = this.semesters.first.startDate;
        if (firstSemesterEnd) firstSemesterEnd.value = this.semesters.first.endDate;
        if (secondSemesterStart) secondSemesterStart.value = this.semesters.second.startDate;
        if (secondSemesterEnd) secondSemesterEnd.value = this.semesters.second.endDate;

        // تحديث حالة وضع الأرشيف
        this.updateArchiveMode();
    }

    // تحديث قائمة السنوات
    updateYearsList() {
        const archiveSelect = document.getElementById('archive-year-select');
        if (archiveSelect) {
            archiveSelect.innerHTML = '<option value="">اختر سنة دراسية</option>';
            this.academicYears.forEach(year => {
                const option = document.createElement('option');
                option.value = year;
                option.textContent = year;
                if (year === this.currentAcademicYear) {
                    option.textContent += ' (الحالية)';
                }ق
                archiveSelect.appendChild(option);
            });
        }
    }

    // حفظ الإعدادات الحالية
    async saveCurrentSettings() {
        try {
            // قراءة القيم من النموذج
            const firstSemesterStart = document.getElementById('first-semester-start')?.value;
            const firstSemesterEnd = document.getElementById('first-semester-end')?.value;
            const secondSemesterStart = document.getElementById('second-semester-start')?.value;
            const secondSemesterEnd = document.getElementById('second-semester-end')?.value;

            // التحقق من صحة التواريخ
            if (!this.validateDates(firstSemesterStart, firstSemesterEnd, secondSemesterStart, secondSemesterEnd)) {
                return;
            }

            // تحديث البيانات
            this.semesters.first.startDate = firstSemesterStart;
            this.semesters.first.endDate = firstSemesterEnd;
            this.semesters.second.startDate = secondSemesterStart;
            this.semesters.second.endDate = secondSemesterEnd;

            // حفظ الإعدادات
            await this.saveAcademicYearSettings();
            
        } catch (error) {
            console.error('خطأ في حفظ الإعدادات:', error);
            this.showMessage('خطأ في حفظ الإعدادات: ' + error.message, 'error');
        }
    }

    // التحقق من صحة التواريخ
    validateDates(firstStart, firstEnd, secondStart, secondEnd) {
        if (!firstStart || !firstEnd || !secondStart || !secondEnd) {
            this.showMessage('يرجى ملء جميع تواريخ الفصول', 'error');
            return false;
        }

        const firstStartDate = new Date(firstStart);
        const firstEndDate = new Date(firstEnd);
        const secondStartDate = new Date(secondStart);
        const secondEndDate = new Date(secondEnd);

        if (firstStartDate >= firstEndDate) {
            this.showMessage('تاريخ بداية الفصل الأول يجب أن يكون قبل تاريخ النهاية', 'error');
            return false;
        }

        if (secondStartDate >= secondEndDate) {
            this.showMessage('تاريخ بداية الفصل الثاني يجب أن يكون قبل تاريخ النهاية', 'error');
            return false;
        }

        if (firstEndDate >= secondStartDate) {
            this.showMessage('الفصل الأول يجب أن ينتهي قبل بداية الفصل الثاني', 'error');
            return false;
        }

        return true;
    }

    // إنشاء سنة دراسية جديدة
    async createNewAcademicYear() {
        try {
            const newYear = prompt('أدخل السنة الدراسية الجديدة (مثال: 2024-2025):');
            if (!newYear) return;

            // التحقق من صحة التنسيق
            const yearPattern = /^\d{4}-\d{4}$/;
            if (!yearPattern.test(newYear)) {
                this.showMessage('تنسيق السنة الدراسية غير صحيح. استخدم التنسيق: YYYY-YYYY', 'error');
                return;
            }

            // التحقق من عدم وجود السنة مسبقاً
            if (this.academicYears.includes(newYear)) {
                this.showMessage('هذه السنة الدراسية موجودة بالفعل', 'error');
                return;
            }

            // إضافة السنة الجديدة
            this.academicYears.push(newYear);
            await database.saveAcademicYear(newYear);
            
            // تحديث القائمة
            this.updateYearsList();
            
            this.showMessage('تم إنشاء السنة الدراسية الجديدة بنجاح', 'success');
            
        } catch (error) {
            console.error('خطأ في إنشاء سنة دراسية جديدة:', error);
            this.showMessage('خطأ في إنشاء السنة الدراسية: ' + error.message, 'error');
        }
    }

    // تبديل وضع الأرشيف
    toggleArchiveMode(enabled) {
        this.isArchiveMode = enabled;
        this.updateArchiveMode();
        
        if (enabled) {
            this.showMessage('تم تفعيل وضع الأرشيف - يمكنك الآن عرض البيانات من السنوات السابقة', 'info');
        } else {
            this.showMessage('تم إلغاء وضع الأرشيف - العودة للسنة الحالية', 'info');
            this.selectedArchiveYear = '';
            // إعادة تحميل بيانات السنة الحالية
            this.refreshCurrentYearData();
        }
    }

    // تحديث وضع الأرشيف في الواجهة
    updateArchiveMode() {
        const archiveControls = document.getElementById('archive-controls');
        const currentYearControls = document.getElementById('current-year-controls');
        const archiveIndicator = document.getElementById('archive-mode-indicator');

        if (archiveControls) {
            archiveControls.style.display = this.isArchiveMode ? 'block' : 'none';
        }
        
        if (currentYearControls) {
            currentYearControls.style.display = this.isArchiveMode ? 'none' : 'block';
        }

        if (archiveIndicator) {
            if (this.isArchiveMode && this.selectedArchiveYear) {
                archiveIndicator.style.display = 'block';
                archiveIndicator.textContent = `📁 وضع الأرشيف: ${this.selectedArchiveYear}`;
            } else {
                archiveIndicator.style.display = 'none';
            }
        }
    }

    // اختيار سنة من الأرشيف
    async selectArchiveYear(year) {
        if (!year) {
            this.selectedArchiveYear = '';
            this.updateArchiveMode();
            return;
        }

        this.selectedArchiveYear = year;
        this.updateArchiveMode();
        
        // تحميل بيانات السنة المختارة
        await this.loadArchiveYearData(year);
        
        this.showMessage(`تم تحميل بيانات السنة الدراسية: ${year}`, 'success');
    }

    // تحميل بيانات سنة أرشيفية
    async loadArchiveYearData(year) {
        try {
            // هنا يمكن إضافة منطق تحميل البيانات الأرشيفية
            // مثل تحميل الطلاب والدرجات من السنة المحددة
            console.log(`تحميل بيانات السنة: ${year}`);
            
            // إشعار المكونات الأخرى بتغيير السنة
            this.notifyYearChange(year);
            
        } catch (error) {
            console.error('خطأ في تحميل بيانات الأرشيف:', error);
            this.showMessage('خطأ في تحميل بيانات الأرشيف: ' + error.message, 'error');
        }
    }

    // تحديث بيانات السنة الحالية
    async refreshCurrentYearData() {
        try {
            // إشعار المكونات الأخرى بالعودة للسنة الحالية
            this.notifyYearChange(this.currentAcademicYear);
            
        } catch (error) {
            console.error('خطأ في تحديث بيانات السنة الحالية:', error);
        }
    }

    // إشعار المكونات الأخرى بتغيير السنة
    notifyYearChange(year) {
        // إرسال حدث مخصص لإشعار المكونات الأخرى
        const event = new CustomEvent('academicYearChanged', {
            detail: {
                year: year,
                isArchive: this.isArchiveMode,
                semesters: this.semesters
            }
        });
        document.dispatchEvent(event);

        // تحديث جميع المكونات التي تعتمد على العام الدراسي
        this.refreshAllComponents(year);
    }

    // تحديث جميع المكونات
    refreshAllComponents(year) {
        try {
            // تحديث مدير الدرجات
            if (typeof gradesManager !== 'undefined') {
                gradesManager.currentAcademicYear = year;
                // إعادة تحميل البيانات إذا كان هناك صف وشعبة محددة
                if (gradesManager.currentGrade && gradesManager.currentSection) {
                    gradesManager.loadStudents();
                }
            }

            // تحديث مدير التقارير
            if (typeof reportsManager !== 'undefined') {
                reportsManager.currentAcademicYear = year;
            }

            // تحديث مدير التقارير المتقدمة
            if (typeof advancedReportsManager !== 'undefined') {
                advancedReportsManager.currentAcademicYear = year;
            }

            // تحديث مدير النتائج النهائية
            if (typeof finalResultsManager !== 'undefined') {
                finalResultsManager.currentAcademicYear = year;
                // إعادة تحميل النتائج إذا كان هناك بيانات معروضة
                const gradeFilter = document.getElementById('final-grade-filter');
                const sectionFilter = document.getElementById('final-section-filter');
                if (gradeFilter && sectionFilter && gradeFilter.value && sectionFilter.value) {
                    finalResultsManager.loadFinalResults();
                }
            }

            // تحديث عناصر واجهة المستخدم
            this.updateAllUIElements(year);

            console.log(`تم تحديث جميع المكونات للعام الدراسي: ${year}`);

        } catch (error) {
            console.error('خطأ في تحديث المكونات:', error);
        }
    }

    // تحديث جميع عناصر واجهة المستخدم
    updateAllUIElements(year) {
        try {
            // تحديث جميع عناصر عرض العام الدراسي
            const academicYearElements = document.querySelectorAll(
                '.academic-year-display, #current-academic-year, #academic-year-display, ' +
                '#academic-year, .year-display, [data-academic-year]'
            );

            academicYearElements.forEach(element => {
                if (element) {
                    if (element.tagName === 'INPUT' || element.tagName === 'SELECT') {
                        element.value = year;
                    } else {
                        element.textContent = year;
                    }
                }
            });

            // تحديث عناوين التقارير والصفحات
            const reportTitles = document.querySelectorAll('.report-title, .page-title');
            reportTitles.forEach(title => {
                if (title && title.textContent.includes('العام الدراسي')) {
                    title.textContent = title.textContent.replace(/\d{4}-\d{4}/, year);
                }
            });

        } catch (error) {
            console.error('خطأ في تحديث عناصر واجهة المستخدم:', error);
        }
    }

    // الحصول على السنة النشطة حالياً
    getActiveYear() {
        return this.isArchiveMode ? this.selectedArchiveYear : this.currentAcademicYear;
    }

    // معالجة تحديث الإعدادات من صفحة الإعدادات
    async handleSettingsUpdate(detail) {
        try {
            const { settings } = detail;

            if (settings && settings.academicYear && settings.academicYear !== this.currentAcademicYear) {
                console.log(`تحديث العام الدراسي في مدير السنة الدراسية: ${settings.academicYear}`);

                // تحديث العام الدراسي الحالي
                this.currentAcademicYear = settings.academicYear;

                // إضافة السنة الجديدة إلى القائمة إذا لم تكن موجودة
                if (!this.academicYears.includes(settings.academicYear)) {
                    this.academicYears.push(settings.academicYear);
                    await database.saveAcademicYear(settings.academicYear);
                }

                // حفظ الإعدادات المحدثة
                await this.saveAcademicYearSettings();

                // تحديث واجهة المستخدم
                this.updateUI();
                this.updateYearsList();

                // إشعار المكونات الأخرى بالتغيير
                this.notifyYearChange(settings.academicYear);

                console.log('تم تحديث العام الدراسي بنجاح في مدير السنة الدراسية');
            }

        } catch (error) {
            console.error('خطأ في معالجة تحديث الإعدادات:', error);
        }
    }

    // معالجة تحديث العام الدراسي المباشر
    async handleAcademicYearUpdate(detail) {
        try {
            const { year } = detail;

            if (year && year !== this.currentAcademicYear) {
                console.log(`تحديث مباشر للعام الدراسي: ${year}`);

                // تحديث العام الدراسي
                await this.updateCurrentAcademicYear(year);
            }

        } catch (error) {
            console.error('خطأ في معالجة تحديث العام الدراسي:', error);
        }
    }

    // تحديث العام الدراسي الحالي
    async updateCurrentAcademicYear(newYear) {
        try {
            const oldYear = this.currentAcademicYear;
            this.currentAcademicYear = newYear;

            // إضافة السنة الجديدة إلى القائمة إذا لم تكن موجودة
            if (!this.academicYears.includes(newYear)) {
                this.academicYears.push(newYear);
                await database.saveAcademicYear(newYear);
            }

            // حفظ الإعدادات المحدثة
            await this.saveAcademicYearSettings();

            // تحديث واجهة المستخدم
            this.updateUI();
            this.updateYearsList();

            // إشعار المكونات الأخرى بالتغيير
            this.notifyYearChange(newYear);

            // تحديث الإعدادات العامة أيضاً
            await this.syncWithGeneralSettings(newYear);

            console.log(`تم تحديث العام الدراسي من ${oldYear} إلى ${newYear}`);

        } catch (error) {
            console.error('خطأ في تحديث العام الدراسي:', error);
            throw error;
        }
    }

    // مزامنة مع الإعدادات العامة
    async syncWithGeneralSettings(year) {
        try {
            // تحديث العام الدراسي في الإعدادات العامة
            await database.saveSetting('academicYear', year);

            // تحديث عنصر العام الدراسي في صفحة الإعدادات
            const academicYearInput = document.getElementById('academic-year');
            if (academicYearInput) {
                academicYearInput.value = year;
            }

        } catch (error) {
            console.error('خطأ في مزامنة الإعدادات العامة:', error);
        }
    }

    // الحصول على معلومات الفصل الحالي
    getCurrentSemester() {
        const now = new Date();
        const firstStart = new Date(this.semesters.first.startDate);
        const firstEnd = new Date(this.semesters.first.endDate);
        const secondStart = new Date(this.semesters.second.startDate);
        const secondEnd = new Date(this.semesters.second.endDate);

        if (now >= firstStart && now <= firstEnd) {
            return 'الأول';
        } else if (now >= secondStart && now <= secondEnd) {
            return 'الثاني';
        } else {
            return null; // خارج الفصول الدراسية
        }
    }

    // عرض رسالة للمستخدم
    showMessage(message, type = 'info') {
        // يمكن استخدام نظام الرسائل الموجود في النظام
        if (typeof showMessage === 'function') {
            showMessage(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// إنشاء مثيل مدير السنة الدراسية
const academicYearManager = new AcademicYearManager();

// دوال عامة للاستخدام
function initAcademicYear() {
    academicYearManager.init();
}

function saveAcademicYearSettings() {
    academicYearManager.saveCurrentSettings();
}

function createNewAcademicYear() {
    academicYearManager.createNewAcademicYear();
}

function toggleArchiveMode(enabled) {
    academicYearManager.toggleArchiveMode(enabled);
}

function selectArchiveYear(year) {
    academicYearManager.selectArchiveYear(year);
}

// تصدير المدير للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AcademicYearManager;
}
