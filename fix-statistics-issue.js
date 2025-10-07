// إصلاح مشكلة عدم ظهور الإحصائيات والرسوم البيانية
// Fix for statistics and charts not showing issue

console.log('🔧 بدء إصلاح مشكلة الإحصائيات...');

// دالة إصلاح شاملة
async function fixStatisticsIssue() {
    try {
        console.log('📊 فحص مدير الإحصائيات...');
        
        // التحقق من وجود مدير الإحصائيات
        if (typeof statisticsManager === 'undefined') {
            console.error('❌ مدير الإحصائيات غير موجود');
            return false;
        }
        
        // التحقق من التهيئة
        if (!statisticsManager.isInitialized) {
            console.log('🔄 تهيئة مدير الإحصائيات...');
            await statisticsManager.init();
        }
        
        // التحقق من البيانات
        console.log('📋 فحص البيانات...');
        if (!statisticsManager.statisticsData || statisticsManager.statisticsData.length === 0) {
            console.log('🔄 إعادة تحميل البيانات...');
            await statisticsManager.loadStatisticsData();
        }
        
        console.log(`✅ تم تحميل ${statisticsManager.statisticsData.length} عنصر بيانات`);
        
        // إصلاح مستمعي الأحداث
        console.log('🔧 إصلاح مستمعي الأحداث...');
        fixEventListeners();
        
        // إصلاح الرسوم البيانية
        console.log('📈 إصلاح الرسوم البيانية...');
        await fixCharts();
        
        // تحديث العرض
        console.log('🎨 تحديث العرض...');
        statisticsManager.renderDashboard();
        
        console.log('✅ تم إصلاح مشكلة الإحصائيات بنجاح!');
        return true;
        
    } catch (error) {
        console.error('❌ خطأ في إصلاح الإحصائيات:', error);
        return false;
    }
}

// إصلاح مستمعي الأحداث
function fixEventListeners() {
    const filters = [
        { id: 'stats-grade-filter', property: 'grade' },
        { id: 'stats-section-filter', property: 'section' },
        { id: 'stats-semester-filter', property: 'semester' }
    ];
    
    filters.forEach(filter => {
        const element = document.getElementById(filter.id);
        if (element) {
            // إزالة المستمعين القدامى
            element.removeEventListener('change', handleFilterChange);
            
            // إضافة مستمع جديد
            element.addEventListener('change', function() {
                console.log(`🔍 تغيير فلتر ${filter.property}: ${this.value}`);
                statisticsManager.currentFilters[filter.property] = this.value;
                statisticsManager.updateStatistics();
            });
            
            console.log(`✅ تم إصلاح مستمع ${filter.id}`);
        } else {
            console.warn(`⚠️ لم يتم العثور على ${filter.id}`);
        }
    });
    
    // إصلاح أزرار التحكم
    const buttons = [
        { id: 'refresh-statistics', handler: () => statisticsManager.refreshStatistics() },
        { id: 'export-statistics', handler: () => statisticsManager.exportStatistics() },
        { id: 'export-statistics-pdf', handler: () => statisticsManager.exportToPDF() }
    ];
    
    buttons.forEach(button => {
        const element = document.getElementById(button.id);
        if (element) {
            element.onclick = button.handler;
            console.log(`✅ تم إصلاح زر ${button.id}`);
        }
    });
}

// إصلاح الرسوم البيانية
async function fixCharts() {
    try {
        // التحقق من مدير الرسوم البيانية
        if (typeof chartsManager === 'undefined') {
            console.warn('⚠️ مدير الرسوم البيانية غير موجود');
            return;
        }
        
        // تهيئة مدير الرسوم البيانية إذا لم يكن مهيأ
        if (!chartsManager.isInitialized) {
            console.log('🔄 تهيئة مدير الرسوم البيانية...');
            await chartsManager.init();
        }
        
        // إظهار قسم الرسوم البيانية
        const chartsSection = document.getElementById('statistics-charts-section');
        if (chartsSection) {
            chartsSection.style.display = 'block';
            console.log('✅ تم إظهار قسم الرسوم البيانية');
        }
        
        // تحديث الرسوم البيانية
        if (statisticsManager.updateCharts) {
            statisticsManager.updateCharts();
            console.log('✅ تم تحديث الرسوم البيانية');
        }
        
    } catch (error) {
        console.error('❌ خطأ في إصلاح الرسوم البيانية:', error);
    }
}

// دالة اختبار البيانات المفلترة
function testFilteredData() {
    if (typeof statisticsManager === 'undefined') {
        console.error('❌ مدير الإحصائيات غير موجود');
        return;
    }
    
    const originalData = statisticsManager.statisticsData;
    console.log(`📊 البيانات الأصلية: ${originalData.length} عنصر`);
    
    // اختبار بدون فلاتر
    statisticsManager.currentFilters = { grade: '', section: '', semester: '', subject: '' };
    let filteredData = statisticsManager.getFilteredData();
    console.log(`🔍 بدون فلاتر: ${filteredData.length} عنصر`);
    
    // اختبار فلتر الصف
    const grades = [...new Set(originalData.map(s => s.studentGrade))];
    if (grades.length > 0) {
        statisticsManager.currentFilters.grade = grades[0];
        filteredData = statisticsManager.getFilteredData();
        console.log(`🔍 فلتر الصف "${grades[0]}": ${filteredData.length} عنصر`);
    }
    
    // اختبار فلتر الشعبة
    const sections = [...new Set(originalData.map(s => s.studentSection))];
    if (sections.length > 0) {
        statisticsManager.currentFilters.section = sections[0];
        filteredData = statisticsManager.getFilteredData();
        console.log(`🔍 فلتر الشعبة "${sections[0]}": ${filteredData.length} عنصر`);
    }
    
    // إعادة تعيين الفلاتر
    statisticsManager.currentFilters = { grade: '', section: '', semester: '', subject: '' };
}

// دالة فحص العناصر في DOM
function checkDOMElements() {
    const requiredElements = [
        'stats-grade-filter',
        'stats-section-filter', 
        'stats-semester-filter',
        'statistics-overview',
        'grades-distribution-chart',
        'statistics-charts-section',
        'no-statistics-data'
    ];
    
    console.log('🔍 فحص عناصر DOM...');
    
    requiredElements.forEach(elementId => {
        const element = document.getElementById(elementId);
        if (element) {
            console.log(`✅ ${elementId}: موجود`);
        } else {
            console.warn(`⚠️ ${elementId}: مفقود`);
        }
    });
}

// دالة إصلاح سريع
function quickFix() {
    console.log('⚡ إصلاح سريع للإحصائيات...');
    
    // إخفاء رسالة عدم وجود بيانات
    const noDataElement = document.getElementById('no-statistics-data');
    if (noDataElement) {
        noDataElement.style.display = 'none';
    }
    
    // إظهار الأقسام
    const sections = [
        'statistics-overview',
        'grades-distribution-chart', 
        'statistics-charts-section'
    ];
    
    sections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.style.display = 'block';
        }
    });
    
    // تحديث الإحصائيات
    if (typeof statisticsManager !== 'undefined' && statisticsManager.isInitialized) {
        statisticsManager.renderDashboard();
        console.log('✅ تم تحديث العرض');
    }
}

// دالة تشخيص شاملة
function diagnoseStatistics() {
    console.log('🔍 بدء التشخيص الشامل...');
    
    // فحص المكتبات
    console.log('📚 فحص المكتبات:');
    console.log(`- database: ${typeof database !== 'undefined' ? '✅' : '❌'}`);
    console.log(`- statisticsManager: ${typeof statisticsManager !== 'undefined' ? '✅' : '❌'}`);
    console.log(`- chartsManager: ${typeof chartsManager !== 'undefined' ? '✅' : '❌'}`);
    console.log(`- Chart.js: ${typeof Chart !== 'undefined' ? '✅' : '❌'}`);
    
    // فحص DOM
    checkDOMElements();
    
    // فحص البيانات
    if (typeof statisticsManager !== 'undefined') {
        console.log(`📊 البيانات: ${statisticsManager.statisticsData?.length || 0} عنصر`);
        console.log(`🔧 مهيأ: ${statisticsManager.isInitialized ? '✅' : '❌'}`);
        console.log(`🔍 الفلاتر: ${JSON.stringify(statisticsManager.currentFilters)}`);
    }
}

// تصدير الدوال للنطاق العام
window.fixStatisticsIssue = fixStatisticsIssue;
window.testFilteredData = testFilteredData;
window.checkDOMElements = checkDOMElements;
window.quickFix = quickFix;
window.diagnoseStatistics = diagnoseStatistics;

console.log('✅ تم تحميل أدوات إصلاح الإحصائيات');
console.log('💡 استخدم fixStatisticsIssue() لإصلاح المشكلة');
console.log('💡 استخدم diagnoseStatistics() للتشخيص');
console.log('💡 استخدم quickFix() للإصلاح السريع');
