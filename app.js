/*
 * ملف: app.js
 * الوصف: التطبيق الرئيسي لنظام إدارة درجات الطلاب
 * الإصدار: 1.2.1
 * التاريخ: 2025-07-25
 *
 * هذا الملف يحتوي على فئة App التي تدير
 * التطبيق الرئيسي وتهيئة جميع المكونات والتبويبات
 */

// التطبيق الرئيسي - الفئة الأساسية لإدارة التطبيق
class App { // تعريف فئة التطبيق الرئيسي
    constructor() { // دالة البناء للفئة
        this.currentTab = 'students-tab'; // التبويب الحالي المفتوح (افتراضياً تبويب الطلاب)
        this.isInitialized = false; // حالة تهيئة التطبيق (false = لم يتم التهيئة بعد)
    }

    // تهيئة التطبيق - بدء تشغيل جميع مكونات النظام
    async init() { // دالة غير متزامنة لتهيئة التطبيق
        try { // محاولة تهيئة جميع المكونات
            // عرض رسالة التحميل - إظهار رسالة للمستخدم أثناء التحميل
            this.showLoadingMessage(); // عرض شاشة التحميل

            // تهيئة قاعدة البيانات - الخطوة الأولى والأهم
            console.log('🔄 بدء تهيئة قاعدة البيانات...'); // رسالة بدء تهيئة قاعدة البيانات
            await database.init(); // تهيئة قاعدة البيانات وانتظار اكتمالها
            console.log('✅ تم تهيئة قاعدة البيانات بنجاح'); // رسالة نجاح تهيئة قاعدة البيانات

            // تهيئة مدير الطلاب - إدارة بيانات الطلاب
            console.log('🔄 بدء تهيئة مدير الطلاب...'); // رسالة بدء تهيئة مدير الطلاب
            if (typeof studentsManager !== 'undefined') { // التحقق من وجود مدير الطلاب
                await studentsManager.init(); // تهيئة مدير الطلاب
                console.log('✅ تم تهيئة مدير الطلاب بنجاح'); // رسالة نجاح التهيئة
            } else { // إذا لم يوجد مدير الطلاب
                console.warn('⚠️ مدير الطلاب غير متاح'); // رسالة تحذير
            }

            // تهيئة مدير الإعدادات أولاً - إعدادات النظام والمدرسة
            console.log('🔄 بدء تهيئة مدير الإعدادات...'); // رسالة بدء تهيئة الإعدادات
            if (typeof settingsManager !== 'undefined') { // التحقق من وجود مدير الإعدادات
                await settingsManager.init(); // تهيئة مدير الإعدادات
                console.log('✅ تم تهيئة مدير الإعدادات بنجاح'); // رسالة نجاح التهيئة
            } else { // إذا لم يوجد مدير الإعدادات
                console.warn('⚠️ مدير الإعدادات غير متاح'); // رسالة تحذير
            }

            // تهيئة مدير السنة الدراسية ثانياً (يعتمد على الإعدادات) - إدارة العام الدراسي
            console.log('🔄 بدء تهيئة مدير السنة الدراسية...'); // رسالة بدء تهيئة مدير السنة الدراسية
            if (typeof academicYearManager !== 'undefined') { // التحقق من وجود مدير السنة الدراسية
                await academicYearManager.init(); // تهيئة مدير السنة الدراسية
                console.log('تم تهيئة مدير السنة الدراسية بنجاح');
            } else {
                console.warn('مدير السنة الدراسية غير متاح');
            }

            // تهيئة مدير الدرجات
            console.log('بدء تهيئة مدير الدرجات...');
            if (typeof gradesManager !== 'undefined') {
                await gradesManager.init();
                console.log('تم تهيئة مدير الدرجات بنجاح');
            } else {
                console.warn('مدير الدرجات غير متاح');
            }

            // تهيئة مدير النتائج النهائية
            console.log('بدء تهيئة مدير النتائج النهائية...');
            if (typeof finalResultsManager !== 'undefined') {
                await finalResultsManager.init();
                console.log('تم تهيئة مدير النتائج النهائية بنجاح');
            } else {
                console.warn('مدير النتائج النهائية غير متاح');
            }

            // تهيئة مدير التقارير
            console.log('بدء تهيئة مدير التقارير...');
            if (typeof reportsManager !== 'undefined') {
                await reportsManager.init();
                console.log('تم تهيئة مدير التقارير بنجاح');
            } else {
                console.warn('مدير التقارير غير متاح');
            }

            // تهيئة مدير التقارير الجديد
            console.log('بدء تهيئة مدير التقارير الجديد...');
            if (typeof newReportsManager !== 'undefined') {
                try {
                    await newReportsManager.init();
                    console.log('تم تهيئة مدير التقارير الجديد بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير التقارير الجديد:', error.message);
                }
            } else {
                console.warn('مدير التقارير الجديد غير متاح');
            }

            // تهيئة مدير الطباعة
            console.log('بدء تهيئة مدير الطباعة...');
            if (typeof printManager !== 'undefined') {
                printManager.init();
                console.log('تم تهيئة مدير الطباعة بنجاح');
            } else {
                console.warn('مدير الطباعة غير متاح');
            }

            // تهيئة مدير الإحصائيات
            console.log('بدء تهيئة مدير الإحصائيات...');
            if (typeof statisticsManager !== 'undefined') {
                await statisticsManager.init();
                console.log('تم تهيئة مدير الإحصائيات بنجاح');
            } else {
                console.warn('مدير الإحصائيات غير متاح');
            }



            // تهيئة مدير الرسوم البيانية
            console.log('بدء تهيئة مدير الرسوم البيانية...');
            if (typeof chartsManager !== 'undefined') {
                try {
                    await chartsManager.init();
                    console.log('تم تهيئة مدير الرسوم البيانية بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير الرسوم البيانية:', error.message);
                    // إظهار رسائل خطأ في الرسوم البيانية
                    chartsManager.showChartError('grades-pie-chart', 'فشل في تحميل مكتبة الرسوم البيانية');
                    chartsManager.showChartError('sections-bar-chart', 'فشل في تحميل مكتبة الرسوم البيانية');
                    chartsManager.showChartError('progress-line-chart', 'فشل في تحميل مكتبة الرسوم البيانية');
                    chartsManager.showChartError('trends-chart', 'فشل في تحميل مكتبة الرسوم البيانية');
                }
            } else {
                console.warn('مدير الرسوم البيانية غير متاح');
            }

            // تهيئة مدير التقارير المتقدمة
            console.log('بدء تهيئة مدير التقارير المتقدمة...');
            if (typeof advancedReportsManager !== 'undefined') {
                try {
                    await advancedReportsManager.init();
                    console.log('تم تهيئة مدير التقارير المتقدمة بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير التقارير المتقدمة:', error.message);
                }
            } else {
                console.warn('مدير التقارير المتقدمة غير متاح');
            }

            // تهيئة مدير قوالب الشهادات
            console.log('بدء تهيئة مدير قوالب الشهادات...');
            if (typeof certificateTemplatesManager !== 'undefined') {
                try {
                    await certificateTemplatesManager.init();
                    console.log('تم تهيئة مدير قوالب الشهادات بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير قوالب الشهادات:', error.message);
                }
            } else {
                console.warn('مدير قوالب الشهادات غير متاح');
            }

            // تهيئة مدير قوالب التقارير
            console.log('بدء تهيئة مدير قوالب التقارير...');
            if (typeof reportTemplatesManager !== 'undefined') {
                try {
                    await reportTemplatesManager.init();
                    console.log('تم تهيئة مدير قوالب التقارير بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير قوالب التقارير:', error.message);
                }
            } else {
                console.warn('مدير قوالب التقارير غير متاح');
            }

            // تهيئة مدير قوالب كشوف الدرجات
            console.log('بدء تهيئة مدير قوالب كشوف الدرجات...');
            if (typeof gradeSheetsTemplatesManager !== 'undefined') {
                try {
                    await gradeSheetsTemplatesManager.init();
                    console.log('تم تهيئة مدير قوالب كشوف الدرجات بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير قوالب كشوف الدرجات:', error.message);
                }
            } else {
                console.warn('مدير قوالب كشوف الدرجات غير متاح');
            }

            // تهيئة مدير التنبيهات
            console.log('بدء تهيئة مدير التنبيهات...');
            if (typeof alertsManager !== 'undefined') {
                try {
                    await alertsManager.init();
                    console.log('تم تهيئة مدير التنبيهات بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير التنبيهات:', error.message);
                }
            } else {
                console.warn('مدير التنبيهات غير متاح');
            }

            // تهيئة واجهة التنبيهات
            console.log('بدء تهيئة واجهة التنبيهات...');
            if (typeof alertsUI !== 'undefined') {
                try {
                    await alertsUI.init();
                    console.log('تم تهيئة واجهة التنبيهات بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة واجهة التنبيهات:', error.message);
                }
            } else {
                console.warn('واجهة التنبيهات غير متاحة');
            }

            // تهيئة مدير تحليل الأداء
            console.log('بدء تهيئة مدير تحليل الأداء...');
            if (typeof performanceAnalysisManager !== 'undefined') {
                try {
                    await performanceAnalysisManager.init();
                    console.log('تم تهيئة مدير تحليل الأداء بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة مدير تحليل الأداء:', error.message);
                }
            } else {
                console.warn('مدير تحليل الأداء غير متاح');
            }

            // تهيئة واجهة تحليل الأداء
            console.log('بدء تهيئة واجهة تحليل الأداء...');
            if (typeof performanceAnalysisUI !== 'undefined') {
                try {
                    await performanceAnalysisUI.init();
                    console.log('تم تهيئة واجهة تحليل الأداء بنجاح');
                } catch (error) {
                    console.warn('فشل في تهيئة واجهة تحليل الأداء:', error.message);
                }
            } else {
                console.warn('واجهة تحليل الأداء غير متاحة');
            }

            // تهيئة مدير PDF (اختياري)
            console.log('بدء تهيئة مدير PDF...');
            if (typeof pdfManager !== 'undefined') {
                try {
                    await pdfManager.init();
                    console.log('تم تهيئة مدير PDF بنجاح');
                    window.activePdfManager = pdfManager;
                } catch (error) {
                    console.warn('تعذر تهيئة مدير PDF الأساسي:', error.message);

                    // محاولة استخدام المدير الاحتياطي
                    if (typeof pdfFallbackManager !== 'undefined') {
                        try {
                            await pdfFallbackManager.init();
                            console.log('تم تهيئة مدير PDF الاحتياطي بنجاح');
                            window.activePdfManager = pdfFallbackManager;
                        } catch (fallbackError) {
                            console.warn('تعذر تهيئة مدير PDF الاحتياطي:', fallbackError.message);
                            console.warn('ميزة تصدير PDF غير متاحة');
                            window.activePdfManager = null;
                        }
                    } else {
                        console.warn('مدير PDF الاحتياطي غير متاح');
                        window.activePdfManager = null;
                    }
                }
            } else {
                console.warn('مدير PDF غير متاح');
                window.activePdfManager = null;
            }

            // إعداد مستمعي الأحداث
            this.setupEventListeners();

            // إخفاء رسالة التحميل
            this.hideLoadingMessage();

            this.isInitialized = true;
            console.log('تم تهيئة التطبيق بنجاح');

        } catch (error) {
            console.error('خطأ في تهيئة التطبيق:', error);
            console.error('تفاصيل الخطأ:', error.stack);
            this.showErrorMessage(`خطأ في تهيئة التطبيق: ${error.message}. يرجى إعادة تحميل الصفحة.`);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // إغلاق النوافذ المنبثقة عند النقر خارجها
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // التعامل مع مفاتيح لوحة المفاتيح
        document.addEventListener('keydown', (e) => {
            // إغلاق النوافذ المنبثقة بمفتاح Escape
            if (e.key === 'Escape') {
                const modals = document.querySelectorAll('.modal');
                modals.forEach(modal => {
                    if (modal.style.display === 'flex') {
                        modal.style.display = 'none';
                    }
                });
            }
        });

        // التبديل بين التبويبات باستخدام مفاتيح الأسهم
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey) {
                const tabs = ['students-tab', 'grades-tab', 'reports-tab', 'settings-tab'];
                const currentIndex = tabs.indexOf(this.currentTab);
                
                if (e.key === 'ArrowRight' && currentIndex > 0) {
                    this.switchToTab(tabs[currentIndex - 1]);
                } else if (e.key === 'ArrowLeft' && currentIndex < tabs.length - 1) {
                    this.switchToTab(tabs[currentIndex + 1]);
                }
            }
        });
    }

    // التبديل إلى تبويب معين
    switchToTab(tabId) {
        const tabButton = document.querySelector(`[onclick="openTab(event, '${tabId}')"]`);
        if (tabButton) {
            const event = new Event('click');
            tabButton.dispatchEvent(event);
        }
    }

    // عرض رسالة التحميل
    showLoadingMessage() {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading-message';
        loadingDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            font-family: 'Cairo', sans-serif;
        `;

        loadingDiv.innerHTML = `
            <div style="text-align: center;">
                <div style="
                    width: 50px;
                    height: 50px;
                    border: 5px solid #f3f3f3;
                    border-top: 5px solid #667eea;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 20px;
                "></div>
                <h3 style="color: #333; margin: 0;">جاري تحميل التطبيق...</h3>
                <p style="color: #666; margin: 10px 0 0;">يرجى الانتظار</p>
            </div>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        `;

        document.body.appendChild(loadingDiv);
    }

    // إخفاء رسالة التحميل
    hideLoadingMessage() {
        const loadingDiv = document.getElementById('loading-message');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }

    // عرض رسالة خطأ
    showErrorMessage(message) {
        this.hideLoadingMessage();
        
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #dc3545;
            color: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            z-index: 10000;
            max-width: 400px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            font-family: 'Cairo', sans-serif;
        `;

        errorDiv.innerHTML = `
            <h3 style="margin: 0 0 15px;">خطأ</h3>
            <p style="margin: 0 0 20px; line-height: 1.6;">${message}</p>
            <button onclick="location.reload()" style="
                background: white;
                color: #dc3545;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                font-weight: 600;
            ">إعادة تحميل</button>
        `;

        document.body.appendChild(errorDiv);
    }

    // الحصول على إحصائيات التطبيق
    async getAppStats() {
        try {
            const students = await database.getAllStudents();
            return {
                totalStudents: students.length,
                classesList: [...new Set(students.map(s => s.studentClass))],
                lastUpdate: new Date().toLocaleDateString('en-GB')
            };
        } catch (error) {
            console.error('خطأ في الحصول على الإحصائيات:', error);
            return {
                totalStudents: 0,
                classesList: [],
                lastUpdate: 'غير متاح'
            };
        }
    }

    // تصدير البيانات
    async exportData() {
        try {
            const students = await database.getAllStudents();
            const dataToExport = {
                students: students,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };

            const dataStr = JSON.stringify(dataToExport, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `student_data_${new Date().toISOString().split('T')[0]}.json`;
            link.click();

            return true;
        } catch (error) {
            console.error('خطأ في تصدير البيانات:', error);
            return false;
        }
    }

    // استيراد البيانات
    async importData(file) {
        try {
            const text = await file.text();
            const data = JSON.parse(text);

            if (data.students && Array.isArray(data.students)) {
                // إضافة الطلاب المستوردين
                for (const student of data.students) {
                    try {
                        await database.addStudent(student);
                    } catch (error) {
                        console.warn('تم تخطي طالب مكرر:', student.studentId);
                    }
                }

                // إعادة تحميل البيانات
                await studentsManager.loadStudents();
                return true;
            } else {
                throw new Error('تنسيق الملف غير صحيح');
            }
        } catch (error) {
            console.error('خطأ في استيراد البيانات:', error);
            return false;
        }
    }
}

// دالة فتح التبويبات
function openTab(evt, tabName) {
    // إخفاء جميع محتويات التبويبات
    const tabContents = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }

    // إزالة الفئة النشطة من جميع أزرار التبويبات
    const tabButtons = document.getElementsByClassName('tab-button');
    for (let i = 0; i < tabButtons.length; i++) {
        tabButtons[i].classList.remove('active');
    }

    // إظهار التبويب المحدد وتفعيل الزر
    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add('active');

    // تحديث التبويب الحالي في التطبيق
    if (window.app) {
        window.app.currentTab = tabName;
    }
}

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('بدء تحميل التطبيق...');

        // التحقق من دعم المتصفح
        if (!window.indexedDB) {
            throw new Error('المتصفح لا يدعم IndexedDB');
        }

        // التحقق من تحميل الملفات المطلوبة
        const requiredObjects = [
            { name: 'database', obj: 'database' },
            { name: 'studentsManager', obj: 'studentsManager' },
            { name: 'settingsManager', obj: 'settingsManager' },
            { name: 'gradesManager', obj: 'gradesManager' }
        ];

        const missingObjects = requiredObjects.filter(item => typeof window[item.obj] === 'undefined');

        if (missingObjects.length > 0) {
            console.warn('بعض المكونات غير متاحة:', missingObjects.map(item => item.name));
            // لا نوقف التطبيق، فقط نحذر
        }

        window.app = new App();
        await window.app.init();

    } catch (error) {
        console.error('خطأ في تهيئة التطبيق:', error);

        // عرض رسالة خطأ مفصلة
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #dc3545;
            color: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            z-index: 10000;
            max-width: 500px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            font-family: 'Cairo', sans-serif;
        `;

        errorDiv.innerHTML = `
            <h3 style="margin: 0 0 15px;">خطأ في تهيئة التطبيق</h3>
            <p style="margin: 0 0 20px; line-height: 1.6;">${error.message}</p>
            <div style="margin-bottom: 15px;">
                <button onclick="location.reload()" style="
                    background: white;
                    color: #dc3545;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    font-weight: 600;
                    margin-left: 10px;
                ">إعادة تحميل</button>
                <button onclick="window.open('test.html', '_blank')" style="
                    background: #ffc107;
                    color: #212529;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    font-weight: 600;
                ">اختبار النظام</button>
            </div>
            <small style="opacity: 0.8;">للمساعدة في حل المشكلة، يرجى فتح أدوات المطور (F12) ومراجعة رسائل الخطأ</small>
        `;

        document.body.appendChild(errorDiv);
    }
});

// التعامل مع إغلاق النافذة
window.addEventListener('beforeunload', (e) => {
    // يمكن إضافة تحذير هنا إذا كانت هناك تغييرات غير محفوظة
    // e.preventDefault();
    // e.returnValue = '';
});

// التعامل مع الأخطاء العامة
window.addEventListener('error', (e) => {
    console.error('خطأ في التطبيق:', e.error);
});

// التعامل مع الأخطاء في الوعود
window.addEventListener('unhandledrejection', (e) => {
    console.error('خطأ في الوعد:', e.reason);
    e.preventDefault();
});

// ===== وظائف التصدير =====

// تصدير التقرير إلى PDF احترافي
async function exportReportToPDF() {
    try {
        if (!window.activePdfManager || !window.activePdfManager.isInitialized) {
            showMessage('مدير PDF غير مهيأ، يرجى المحاولة مرة أخرى', 'warning');
            return;
        }

        // الحصول على الفلاتر الحالية
        const grade = document.getElementById('report-grade-select')?.value || '';
        const section = document.getElementById('report-section-select')?.value || '';
        const semester = document.getElementById('report-semester-select')?.value || '';

        // التحقق من وجود بيانات التقرير
        const reportDisplayArea = document.getElementById('report-content-display');
        if (!reportDisplayArea || reportDisplayArea.innerHTML.trim() === '') {
            showMessage('يرجى إنشاء التقرير أولاً', 'warning');
            return;
        }

        // الحصول على نوع التقرير المحدد
        const reportType = document.getElementById('report-type-select')?.value || '';
        const reportTitles = {
            'class-summary': 'ملخص الصف الدراسي',
            'student-grades': 'درجات الطلاب',
            'grade-distribution': 'توزيع الدرجات',
            'performance-analysis': 'تحليل الأداء',
            'top-students': 'الطلاب المتفوقون',
            'weak-students': 'الطلاب المحتاجون للدعم',
            'detailed-report': 'التقرير المفصل'
        };

        const reportTitle = reportTitles[reportType] || 'تقرير الدرجات';
        const reportContent = reportDisplayArea.innerHTML;

        // استخدام النظام الجديد لتصدير التقرير الاحترافي
        await window.activePdfManager.exportProfessionalReport(
            reportTitle,
            reportContent,
            grade || 'جميع الصفوف',
            section || 'جميع الشعب',
            semester || 'جميع الفصول'
        );

        showMessage('تم تصدير التقرير الاحترافي بصيغة PDF بنجاح', 'success');
    } catch (error) {
        console.error('خطأ في تصدير التقرير إلى PDF:', error);
        showMessage('خطأ في تصدير التقرير إلى PDF', 'error');
    }
}

// تصدير الطلاب إلى Excel
async function exportStudentsToExcel() {
    try {
        // الحصول على الفلاتر الحالية
        const gradeFilter = document.getElementById('filter-grade')?.value || '';
        const sectionFilter = document.getElementById('filter-section')?.value || '';

        // الحصول على الطلاب المفلترين
        let students = [];
        if (gradeFilter || sectionFilter) {
            students = await database.filterStudents(gradeFilter, sectionFilter);
        } else {
            students = await database.getAllStudents();
        }

        if (students.length === 0) {
            showMessage('لا توجد بيانات للتصدير', 'warning');
            return;
        }

        // إنشاء البيانات للتصدير
        const exportData = students.map((student, index) => ({
            'الرقم': index + 1,
            'اسم الطالب': student.studentName,
            'الصف': student.studentGrade,
            'الشعبة': student.studentSection,
            'تاريخ الإضافة': new Date(student.createdAt).toLocaleDateString('en-GB')
        }));

        // تحويل إلى CSV
        const headers = Object.keys(exportData[0]);
        const csvContent = [
            headers.join(','),
            ...exportData.map(row =>
                headers.map(header => `"${row[header]}"`).join(',')
            )
        ].join('\n');

        // تحميل الملف
        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);

        const fileName = `قائمة_الطلاب_${gradeFilter || 'جميع_الصفوف'}_${sectionFilter || 'جميع_الشعب'}_${new Date().toLocaleDateString('ar-SA').replace(/\//g, '-')}.csv`;
        link.setAttribute('download', fileName);

        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showMessage('تم تصدير قائمة الطلاب بنجاح', 'success');
    } catch (error) {
        console.error('خطأ في تصدير الطلاب:', error);
        showMessage('خطأ في تصدير قائمة الطلاب', 'error');
    }
}

// تصدير الطلاب إلى PDF
async function exportStudentsToPDF() {
    try {
        if (!window.activePdfManager || !window.activePdfManager.isInitialized) {
            showMessage('مدير PDF غير مهيأ، يرجى المحاولة مرة أخرى', 'warning');
            return;
        }

        // الحصول على الفلاتر الحالية
        const gradeFilter = document.getElementById('filter-grade')?.value || '';
        const sectionFilter = document.getElementById('filter-section')?.value || '';

        // الحصول على الطلاب المفلترين
        let students = [];
        if (gradeFilter || sectionFilter) {
            students = await database.filterStudents(gradeFilter, sectionFilter);
        } else {
            students = await database.getAllStudents();
        }

        if (students.length === 0) {
            showMessage('لا توجد بيانات للتصدير', 'warning');
            return;
        }

        await window.activePdfManager.exportStudentsList(students, gradeFilter, sectionFilter);
    } catch (error) {
        console.error('خطأ في تصدير الطلاب إلى PDF:', error);
        showMessage('خطأ في تصدير قائمة الطلاب إلى PDF', 'error');
    }
}


// تصدير الدرجات إلى PDF
async function exportGradesToPDF() {
    try {
        if (!window.activePdfManager || !window.activePdfManager.isInitialized) {
            showMessage('مدير PDF غير مهيأ، يرجى المحاولة مرة أخرى', 'warning');
            return;
        }

        const grade = document.getElementById('grades-grade-filter')?.value;
        const section = document.getElementById('grades-section-filter')?.value;
        const semester = document.getElementById('grades-semester-filter')?.value;

        if (!grade || !section || !semester) {
            showMessage('يرجى اختيار الصف والشعبة والفصل أولاً', 'warning');
            return;
        }

        const students = gradesManager ? await gradesManager.getStudentsWithGrades(grade, section, semester) : [];

        if (students.length === 0) {
            showMessage('لا توجد درجات للتصدير', 'warning');
            return;
        }

        await window.activePdfManager.exportGradesList(students, grade, section, semester);
    } catch (error) {
        console.error('خطأ في تصدير الدرجات إلى PDF:', error);
        showMessage('خطأ في تصدير الدرجات إلى PDF', 'error');
    }
}

// تصدير النتائج النهائية إلى PDF
async function exportFinalResultsToPDF() {
    try {
        if (!window.activePdfManager || !window.activePdfManager.isInitialized) {
            showMessage('مدير PDF غير مهيأ، يرجى المحاولة مرة أخرى', 'warning');
            return;
        }

        const grade = document.getElementById('final-grade-filter')?.value;
        const section = document.getElementById('final-section-filter')?.value;

        if (!grade || !section) {
            showMessage('يرجى اختيار الصف والشعبة أولاً', 'warning');
            return;
        }

        const students = finalResultsManager ? await finalResultsManager.getFinalResults(grade, section) : [];

        if (students.length === 0) {
            showMessage('لا توجد نتائج للتصدير', 'warning');
            return;
        }

        await window.activePdfManager.exportFinalResults(students, grade, section);
    } catch (error) {
        console.error('خطأ في تصدير النتائج النهائية إلى PDF:', error);
        showMessage('خطأ في تصدير النتائج النهائية إلى PDF', 'error');
    }
}

// تصدير شهادات الطلاب إلى PDF
async function exportCertificatesToPDF() {
    try {
        if (!window.activePdfManager || !window.activePdfManager.isInitialized) {
            showMessage('مدير PDF غير مهيأ، يرجى المحاولة مرة أخرى', 'warning');
            return;
        }

        const grade = document.getElementById('final-grade-filter')?.value;
        const section = document.getElementById('final-section-filter')?.value;

        if (!grade || !section) {
            showMessage('يرجى اختيار الصف والشعبة أولاً', 'warning');
            return;
        }

        const students = finalResultsManager ? await finalResultsManager.getFinalResults(grade, section) : [];

        if (students.length === 0) {
            showMessage('لا توجد نتائج لإنشاء الشهادات', 'warning');
            return;
        }

        // إنشاء شهادة لكل طالب
        const academicYear = '2024-2025';
        let successCount = 0;

        showMessage('جاري إنشاء الشهادات...', 'info');

        for (const student of students) {
            try {
                await window.activePdfManager.exportStudentCertificate(student, grade, section, academicYear);
                successCount++;

                // تأخير قصير بين الشهادات لتجنب التحميل المتزامن
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (error) {
                console.error(`خطأ في إنشاء شهادة الطالب ${student.studentName}:`, error);
            }
        }

        showMessage(`تم إنشاء ${successCount} شهادة من أصل ${students.length}`, 'success');
    } catch (error) {
        console.error('خطأ في تصدير الشهادات إلى PDF:', error);
        showMessage('خطأ في تصدير الشهادات إلى PDF', 'error');
    }
}

// تصدير الإحصائيات إلى PDF
async function exportStatisticsToPDF() {
    try {
        if (!window.activePdfManager || !window.activePdfManager.isInitialized) {
            showMessage('مدير PDF غير مهيأ، يرجى المحاولة مرة أخرى', 'warning');
            return;
        }

        if (!statisticsManager || !statisticsManager.isInitialized) {
            showMessage('مدير الإحصائيات غير مهيأ', 'warning');
            return;
        }

        const statisticsData = statisticsManager.getFilteredData();

        if (statisticsData.length === 0) {
            showMessage('لا توجد بيانات إحصائية للتصدير', 'warning');
            return;
        }

        const filters = {
            grade: statisticsManager.currentFilters.grade,
            section: statisticsManager.currentFilters.section,
            semester: statisticsManager.currentFilters.semester
        };

        await window.activePdfManager.exportStatisticsReport(statisticsData, filters);
    } catch (error) {
        console.error('خطأ في تصدير الإحصائيات إلى PDF:', error);
        showMessage('خطأ في تصدير الإحصائيات إلى PDF', 'error');
    }
}

// دالة مساعدة لعرض الرسائل
function showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `app-message app-message-${type}`;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 1003;
        max-width: 400px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        font-family: 'Cairo', sans-serif;
    `;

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

    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 4000);
}
