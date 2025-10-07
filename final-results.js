// إدارة النتائج النهائية
class FinalResultsManager {
    constructor() {
        this.currentGrade = '';
        this.currentSection = '';
        this.currentAcademicYear = '';
        this.students = [];
        this.finalResults = [];
        
        // نظام التقدير
        this.gradingSystem = {
            excellent: { min: 90, max: 100, name: 'ممتاز', level: 'أ' },
            veryGood: { min: 80, max: 89, name: 'جيد جداً', level: 'ب' },
            good: { min: 70, max: 79, name: 'جيد', level: 'ج' },
            acceptable: { min: 60, max: 69, name: 'مقبول', level: 'د' },
            weak: { min: 50, max: 59, name: 'ضعيف', level: 'هـ' },
            fail: { min: 0, max: 49, name: 'راسب', level: 'و' }
        };
    }

    // تهيئة إدارة النتائج النهائية
    async init() {
        await this.loadAcademicYear();
        this.setupEventListeners();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // مستمع لتحديث العام الدراسي
        document.addEventListener('academicYearChanged', (event) => {
            this.handleAcademicYearChange(event.detail);
        });

        // مستمع لتحديث الإعدادات
        document.addEventListener('settingsUpdated', (event) => {
            this.handleSettingsUpdate(event.detail);
        });
    }

    // معالجة تغيير العام الدراسي
    handleAcademicYearChange(detail) {
        try {
            const { year } = detail;
            if (year && year !== this.currentAcademicYear) {
                console.log(`تحديث العام الدراسي في مدير النتائج النهائية: ${year}`);
                this.currentAcademicYear = year;

                // تحديث عرض العام الدراسي
                const academicYearDisplay = document.getElementById('academic-year-display');
                if (academicYearDisplay) {
                    academicYearDisplay.value = year;
                }

                // إعادة تحميل النتائج إذا كان هناك بيانات معروضة
                const gradeFilter = document.getElementById('final-grade-filter');
                const sectionFilter = document.getElementById('final-section-filter');
                if (gradeFilter && sectionFilter && gradeFilter.value && sectionFilter.value) {
                    this.loadFinalResults();
                }
            }
        } catch (error) {
            console.error('خطأ في معالجة تغيير العام الدراسي:', error);
        }
    }

    // معالجة تحديث الإعدادات
    handleSettingsUpdate(detail) {
        try {
            const { settings } = detail;
            if (settings && settings.academicYear && settings.academicYear !== this.currentAcademicYear) {
                this.currentAcademicYear = settings.academicYear;
                console.log(`تحديث العام الدراسي من الإعدادات: ${settings.academicYear}`);

                // تحديث عرض العام الدراسي
                const academicYearDisplay = document.getElementById('academic-year-display');
                if (academicYearDisplay) {
                    academicYearDisplay.value = settings.academicYear;
                }

                // إعادة تحميل النتائج إذا كان هناك بيانات معروضة
                const gradeFilter = document.getElementById('final-grade-filter');
                const sectionFilter = document.getElementById('final-section-filter');
                if (gradeFilter && sectionFilter && gradeFilter.value && sectionFilter.value) {
                    this.loadFinalResults();
                }
            }
        } catch (error) {
            console.error('خطأ في معالجة تحديث الإعدادات:', error);
        }
    }

    // تحميل العام الدراسي من الإعدادات
    async loadAcademicYear() {
        try {
            const academicYear = await database.getSetting('academicYear');
            if (academicYear) {
                this.currentAcademicYear = academicYear;
                console.log(`تم تحميل العام الدراسي: ${academicYear}`);
            }

            const academicYearDisplay = document.getElementById('academic-year-display');
            if (academicYearDisplay && academicYear) {
                academicYearDisplay.value = academicYear;
            }
        } catch (error) {
            console.error('خطأ في تحميل العام الدراسي:', error);
        }
    }

    // تحميل النتائج النهائية
    async loadFinalResults() {
        const gradeSelect = document.getElementById('final-grade-filter');
        const sectionSelect = document.getElementById('final-section-filter');

        const grade = gradeSelect.value;
        const section = sectionSelect.value;

        // التحقق من اختيار الصف والشعبة
        if (!grade || !section) {
            this.hideFinalResults();
            this.hideGradingInfo();
            return;
        }

        this.currentGrade = grade;
        this.currentSection = section;

        try {
            // عرض معلومات نظام التقدير
            this.showGradingInfo();

            // تحميل الطلاب
            const allStudents = await database.getAllStudents();
            this.students = allStudents.filter(student => 
                student.studentGrade === grade && student.studentSection === section
            );

            if (this.students.length === 0) {
                this.showNoResultsMessage();
                return;
            }

            // تحميل درجات الفصلين
            await this.loadStudentsGrades();

            // حساب النتائج النهائية
            this.calculateFinalResults();

            // عرض النتائج
            this.renderFinalResults();
            this.showFinalResults();

            // تحديث الإحصائيات
            this.updateStatistics();

        } catch (error) {
            console.error('خطأ في تحميل النتائج النهائية:', error);
            this.showMessage('خطأ في تحميل النتائج', 'error');
        }
    }

    // تحميل درجات الطلاب للفصلين
    async loadStudentsGrades() {
        for (const student of this.students) {
            try {
                // درجات الفصل الأول
                const firstSemesterGrades = await database.getStudentGrades(
                    student.id, this.currentGrade, this.currentSection, 'الأول'
                );
                
                // درجات الفصل الثاني
                const secondSemesterGrades = await database.getStudentGrades(
                    student.id, this.currentGrade, this.currentSection, 'الثاني'
                );

                student.firstSemesterGrades = firstSemesterGrades || {};
                student.secondSemesterGrades = secondSemesterGrades || {};

                // حساب مجموع كل فصل
                student.firstSemesterTotal = this.calculateSemesterTotal(student.firstSemesterGrades);
                student.secondSemesterTotal = this.calculateSemesterTotal(student.secondSemesterGrades);

            } catch (error) {
                console.error(`خطأ في تحميل درجات الطالب ${student.studentName}:`, error);
                student.firstSemesterGrades = {};
                student.secondSemesterGrades = {};
                student.firstSemesterTotal = 0;
                student.secondSemesterTotal = 0;
            }
        }
    }

    // حساب مجموع الفصل
    calculateSemesterTotal(grades) {
        if (!grades || Object.keys(grades).length === 0) {
            return 0;
        }
        
        return Object.values(grades).reduce((sum, grade) => {
            return sum + (parseFloat(grade) || 0);
        }, 0);
    }

    // حساب النتائج النهائية
    calculateFinalResults() {
        this.finalResults = this.students.map(student => {
            const totalGrade = student.firstSemesterTotal + student.secondSemesterTotal;
            const maxGrade = this.getMaxGradeForLevel(this.currentGrade);
            const percentage = maxGrade > 0 ? Math.round((totalGrade / maxGrade) * 100) : 0;
            const gradeInfo = this.getGradeInfo(percentage);

            return {
                ...student,
                totalGrade: totalGrade,
                percentage: percentage,
                gradeName: gradeInfo.name,
                gradeLevel: gradeInfo.level,
                gradeClass: this.getGradeClass(gradeInfo.name)
            };
        });

        // ترتيب الطلاب حسب المجموع الكلي
        this.finalResults.sort((a, b) => b.totalGrade - a.totalGrade);

        // إضافة الترتيب
        this.finalResults.forEach((student, index) => {
            student.rank = index + 1;
        });
    }

    // الحصول على الحد الأقصى للدرجات حسب المرحلة
    getMaxGradeForLevel(grade) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };
        
        const gradeNumber = gradeNumbers[grade];
        
        if (gradeNumber >= 1 && gradeNumber <= 4) {
            return 100; // 50 لكل فصل
        } else {
            return 200; // 100 لكل فصل
        }
    }

    // تحديد التقدير حسب النسبة المئوية
    getGradeInfo(percentage) {
        for (const [key, grade] of Object.entries(this.gradingSystem)) {
            if (percentage >= grade.min && percentage <= grade.max) {
                return grade;
            }
        }
        return this.gradingSystem.fail;
    }

    // الحصول على كلاس CSS للتقدير
    getGradeClass(gradeName) {
        const gradeClasses = {
            'ممتاز': 'grade-excellent',
            'جيد جداً': 'grade-very-good',
            'جيد': 'grade-good',
            'مقبول': 'grade-acceptable',
            'ضعيف': 'grade-weak',
            'راسب': 'grade-fail'
        };
        return gradeClasses[gradeName] || '';
    }

    // عرض النتائج النهائية
    renderFinalResults() {
        const tbody = document.getElementById('final-results-tbody');
        const classInfo = document.getElementById('selected-class-final');

        // تحديث معلومات الصف
        classInfo.textContent = `الصف: ${this.currentGrade} | الشعبة: ${this.currentSection}`;

        // إنشاء صفوف النتائج
        const rows = this.finalResults.map(student => `
            <tr>
                <td>${student.rank}</td>
                <td>${student.studentName}</td>
                <td>${student.firstSemesterTotal}</td>
                <td>${student.secondSemesterTotal}</td>
                <td style="font-weight: 700; font-size: 16px;">${student.totalGrade}</td>
                <td>${student.percentage}%</td>
                <td class="${student.gradeClass}">${student.gradeName}</td>
                <td style="font-weight: 700;">${student.gradeLevel}</td>
                <td style="font-weight: 700; color: #667eea;">${student.rank}</td>
            </tr>
        `).join('');

        tbody.innerHTML = rows;
    }

    // تحديث الإحصائيات
    updateStatistics() {
        const totalStudents = this.finalResults.length;
        const totalGrades = this.finalResults.map(s => s.totalGrade);
        const average = totalGrades.length > 0 ? 
            Math.round(totalGrades.reduce((sum, grade) => sum + grade, 0) / totalGrades.length) : 0;
        const highest = totalGrades.length > 0 ? Math.max(...totalGrades) : 0;
        const lowest = totalGrades.length > 0 ? Math.min(...totalGrades) : 0;

        // تحديث الإحصائيات العامة
        document.getElementById('total-students-final').textContent = totalStudents;
        document.getElementById('average-final').textContent = average;
        document.getElementById('highest-final').textContent = highest;
        document.getElementById('lowest-final').textContent = lowest;

        // تحديث توزيع التقديرات
        const gradeDistribution = {
            excellent: 0, veryGood: 0, good: 0, 
            acceptable: 0, weak: 0, fail: 0
        };

        this.finalResults.forEach(student => {
            switch (student.gradeName) {
                case 'ممتاز': gradeDistribution.excellent++; break;
                case 'جيد جداً': gradeDistribution.veryGood++; break;
                case 'جيد': gradeDistribution.good++; break;
                case 'مقبول': gradeDistribution.acceptable++; break;
                case 'ضعيف': gradeDistribution.weak++; break;
                case 'راسب': gradeDistribution.fail++; break;
            }
        });

        document.getElementById('excellent-count').textContent = gradeDistribution.excellent;
        document.getElementById('very-good-count').textContent = gradeDistribution.veryGood;
        document.getElementById('good-count').textContent = gradeDistribution.good;
        document.getElementById('acceptable-count').textContent = gradeDistribution.acceptable;
        document.getElementById('weak-count').textContent = gradeDistribution.weak;
        document.getElementById('fail-count').textContent = gradeDistribution.fail;
    }

    // الحصول على النتائج النهائية للصف والشعبة المحددين
    async getFinalResults(grade, section) {
        try {
            // تحديث المتغيرات الحالية
            this.currentGrade = grade;
            this.currentSection = section;

            // تحميل الطلاب
            const allStudents = await database.getAllStudents();
            this.students = allStudents.filter(student =>
                student.studentGrade === grade && student.studentSection === section
            );

            if (this.students.length === 0) {
                return [];
            }

            // تحميل درجات الفصلين
            await this.loadStudentsGrades();

            // حساب النتائج النهائية
            this.calculateFinalResults();

            return this.finalResults;
        } catch (error) {
            console.error('خطأ في الحصول على النتائج النهائية:', error);
            return [];
        }
    }

    // تصدير النتائج النهائية
    async exportFinalResults() {
        if (!this.currentGrade || !this.currentSection || this.finalResults.length === 0) {
            this.showMessage('لا توجد نتائج للتصدير', 'error');
            return;
        }

        try {
            const academicYear = document.getElementById('academic-year-display').value;
            
            // إنشاء ملف CSV
            let csvContent = 'الترتيب,اسم الطالب,الفصل الأول,الفصل الثاني,المجموع الكلي,النسبة المئوية,التقدير,المستوى\n';
            
            this.finalResults.forEach(student => {
                csvContent += `${student.rank},${student.studentName},${student.firstSemesterTotal},${student.secondSemesterTotal},${student.totalGrade},${student.percentage}%,${student.gradeName},${student.gradeLevel}\n`;
            });

            // تحميل الملف
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `final_results_${this.currentGrade}_${this.currentSection}_${academicYear}.csv`;
            link.click();

            this.showMessage('تم تصدير النتائج بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في تصدير النتائج:', error);
            this.showMessage('خطأ في تصدير النتائج', 'error');
        }
    }

    // طباعة النتائج
    printResults() {
        if (this.finalResults.length === 0) {
            this.showMessage('لا توجد نتائج للطباعة', 'error');
            return;
        }

        // استخدام مدير الطباعة الاحترافي
        printFinalResults(this.currentGrade, this.currentSection);
    }

    // إنشاء الشهادات
    generateCertificates() {
        this.showMessage('ميزة إنشاء الشهادات قيد التطوير', 'info');
    }

    // عرض معلومات نظام التقدير
    showGradingInfo() {
        document.getElementById('grading-system-info').style.display = 'block';
    }

    // إخفاء معلومات نظام التقدير
    hideGradingInfo() {
        document.getElementById('grading-system-info').style.display = 'none';
    }

    // عرض النتائج النهائية
    showFinalResults() {
        document.getElementById('final-results-container').style.display = 'block';
        document.getElementById('final-grades-distribution-summary').style.display = 'block';
        document.getElementById('no-results-message').style.display = 'none';

        // تحديث إحصائيات التقديرات النهائية
        this.updateFinalGradesDistribution();
    }

    // إخفاء النتائج النهائية
    hideFinalResults() {
        document.getElementById('final-results-container').style.display = 'none';
        document.getElementById('final-grades-distribution-summary').style.display = 'none';
        document.getElementById('no-results-message').style.display = 'none';
    }

    // عرض رسالة عدم وجود نتائج
    showNoResultsMessage() {
        document.getElementById('final-results-container').style.display = 'none';
        document.getElementById('final-grades-distribution-summary').style.display = 'none';
        document.getElementById('no-results-message').style.display = 'block';
    }

    // عرض رسالة
    showMessage(message, type = 'info') {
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
        }, 3000);
    }
}

// إنشاء مثيل من مدير النتائج النهائية
const finalResultsManager = new FinalResultsManager();

// تصدير الكلاس والمثيل للنطاق العام
window.FinalResultsManager = FinalResultsManager;
window.finalResultsManager = finalResultsManager;

// دوال عامة للاستخدام في HTML
function loadFinalResults() {
    finalResultsManager.loadFinalResults();
}

function exportFinalResults() {
    finalResultsManager.exportFinalResults();
}

function printResults() {
    finalResultsManager.printResults();
}

function generateCertificates() {
    finalResultsManager.generateCertificates();
}

// إضافة دالة تحديث إحصائيات التقديرات النهائية إلى كلاس FinalResultsManager
FinalResultsManager.prototype.updateFinalGradesDistribution = function() {
    // حساب توزيع التقديرات النهائية
    const distribution = {
        excellent: 0,
        veryGood: 0,
        good: 0,
        acceptable: 0,
        weak: 0,
        fail: 0
    };

    // حساب التقديرات لكل طالب
    this.finalResults.forEach(result => {
        // تحديد نوع التقدير بناءً على اسم التقدير
        if (result.gradeName === 'ممتاز') {
            distribution.excellent++;
        } else if (result.gradeName === 'جيد جداً') {
            distribution.veryGood++;
        } else if (result.gradeName === 'جيد') {
            distribution.good++;
        } else if (result.gradeName === 'مقبول') {
            distribution.acceptable++;
        } else if (result.gradeName === 'ضعيف') {
            distribution.weak++;
        } else {
            distribution.fail++;
        }
    });

    const totalStudents = this.finalResults.length;

    // تحديث العناصر في الواجهة
    document.getElementById('final-excellent-count').textContent = distribution.excellent;
    document.getElementById('final-very-good-count').textContent = distribution.veryGood;
    document.getElementById('final-good-count').textContent = distribution.good;
    document.getElementById('final-acceptable-count').textContent = distribution.acceptable;
    document.getElementById('final-weak-count').textContent = distribution.weak;
    document.getElementById('final-fail-count').textContent = distribution.fail;

    // حساب النسب المئوية
    if (totalStudents > 0) {
        document.getElementById('final-excellent-percentage').textContent =
            Math.round((distribution.excellent / totalStudents) * 100) + '%';
        document.getElementById('final-very-good-percentage').textContent =
            Math.round((distribution.veryGood / totalStudents) * 100) + '%';
        document.getElementById('final-good-percentage').textContent =
            Math.round((distribution.good / totalStudents) * 100) + '%';
        document.getElementById('final-acceptable-percentage').textContent =
            Math.round((distribution.acceptable / totalStudents) * 100) + '%';
        document.getElementById('final-weak-percentage').textContent =
            Math.round((distribution.weak / totalStudents) * 100) + '%';
        document.getElementById('final-fail-percentage').textContent =
            Math.round((distribution.fail / totalStudents) * 100) + '%';
    } else {
        // إذا لم يكن هناك طلاب، اجعل جميع النسب 0%
        document.getElementById('final-excellent-percentage').textContent = '0%';
        document.getElementById('final-very-good-percentage').textContent = '0%';
        document.getElementById('final-good-percentage').textContent = '0%';
        document.getElementById('final-acceptable-percentage').textContent = '0%';
        document.getElementById('final-weak-percentage').textContent = '0%';
        document.getElementById('final-fail-percentage').textContent = '0%';
    }
};
