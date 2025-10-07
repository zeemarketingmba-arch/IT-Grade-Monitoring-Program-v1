// إدارة التقارير والإحصائيات
class ReportsManager {
    constructor() {
        this.currentGrade = '';
        this.currentSection = '';
        this.currentSemester = '';
        this.currentAcademicYear = '';
        this.reportsData = [];
        this.gradesDistribution = {};
        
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

    // تهيئة إدارة التقارير
    async init() {
        await this.loadAcademicYear();
        this.setupEventListeners();
        console.log('تم تهيئة مدير التقارير');
    }

    // تحميل العام الدراسي
    async loadAcademicYear() {
        try {
            const academicYear = await database.getSetting('academicYear');
            if (academicYear) {
                this.currentAcademicYear = academicYear;
                console.log(`تم تحميل العام الدراسي في التقارير: ${academicYear}`);
            }
        } catch (error) {
            console.error('خطأ في تحميل العام الدراسي:', error);
        }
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
                console.log(`تحديث العام الدراسي في مدير التقارير: ${year}`);
                this.currentAcademicYear = year;

                // إعادة تحميل التقارير إذا كان هناك بيانات معروضة
                if (this.currentGrade && this.currentSection) {
                    this.loadReportsData();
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

                // إعادة تحميل التقارير إذا كان هناك بيانات معروضة
                if (this.currentGrade && this.currentSection) {
                    this.loadReportsData();
                }
            }
        } catch (error) {
            console.error('خطأ في معالجة تحديث الإعدادات:', error);
        }
    }

    // تحميل بيانات التقارير
    async loadReportsData() {
        const gradeSelect = document.getElementById('report-grade-filter');
        const sectionSelect = document.getElementById('report-section-filter');
        const semesterSelect = document.getElementById('report-semester-filter');

        this.currentGrade = gradeSelect.value;
        this.currentSection = sectionSelect.value;
        this.currentSemester = semesterSelect.value;

        try {
            // تحميل جميع الطلاب
            const allStudents = await database.getAllStudents();
            let filteredStudents = allStudents;

            // تطبيق الفلاتر
            if (this.currentGrade) {
                filteredStudents = filteredStudents.filter(student => 
                    student.studentGrade === this.currentGrade
                );
            }

            if (this.currentSection) {
                filteredStudents = filteredStudents.filter(student => 
                    student.studentSection === this.currentSection
                );
            }

            if (filteredStudents.length === 0) {
                this.showNoDataMessage();
                return;
            }

            // تحميل درجات الطلاب
            await this.loadStudentsGrades(filteredStudents);

            // تحليل البيانات
            this.analyzeData();

            // عرض التقارير
            this.renderReports();
            this.showReports();

        } catch (error) {
            console.error('خطأ في تحميل بيانات التقارير:', error);
            this.showMessage('خطأ في تحميل البيانات', 'error');
        }
    }

    // تحميل درجات الطلاب
    async loadStudentsGrades(students) {
        this.reportsData = [];

        for (const student of students) {
            try {
                let studentData = {
                    ...student,
                    grades: {},
                    totals: {},
                    evaluations: {}
                };

                // تحميل درجات الفصول المختلفة
                const semesters = this.currentSemester ? [this.currentSemester] : ['الأول', 'الثاني'];
                
                for (const semester of semesters) {
                    const grades = await database.getStudentGrades(
                        student.id, student.studentGrade, student.studentSection, semester
                    );
                    
                    if (grades && Object.keys(grades).length > 0) {
                        studentData.grades[semester] = grades;
                        studentData.totals[semester] = this.calculateSemesterTotal(grades);
                        studentData.evaluations[semester] = this.getGradeInfo(
                            studentData.totals[semester], 
                            student.studentGrade
                        );
                    }
                }

                // حساب المجموع الكلي والتقدير النهائي
                const totalGrade = Object.values(studentData.totals).reduce((sum, total) => sum + total, 0);
                const maxGrade = this.getMaxGradeForLevel(student.studentGrade) * semesters.length;
                studentData.finalTotal = totalGrade;
                studentData.finalEvaluation = this.getGradeInfo(totalGrade, student.studentGrade, maxGrade);

                this.reportsData.push(studentData);

            } catch (error) {
                console.error(`خطأ في تحميل درجات الطالب ${student.studentName}:`, error);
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

    // تحديد التقدير والمستوى
    getGradeInfo(totalGrade, studentGrade, customMaxGrade = null) {
        const maxGrade = customMaxGrade || this.getMaxGradeForLevel(studentGrade);
        const percentage = maxGrade > 0 ? Math.round((totalGrade / maxGrade) * 100) : 0;
        
        // تحديد التقدير حسب النسبة المئوية
        for (const [key, grade] of Object.entries(this.gradingSystem)) {
            if (percentage >= grade.min && percentage <= grade.max) {
                return {
                    gradeName: grade.name,
                    gradeLevel: grade.level,
                    percentage: percentage,
                    gradeKey: key
                };
            }
        }
        
        return {
            gradeName: this.gradingSystem.fail.name,
            gradeLevel: this.gradingSystem.fail.level,
            percentage: percentage,
            gradeKey: 'fail'
        };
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
            return 50; // 50 لكل فصل
        } else {
            return 100; // 100 لكل فصل
        }
    }

    // تحليل البيانات
    analyzeData() {
        // إعادة تعيين توزيع التقديرات
        this.gradesDistribution = {
            excellent: 0, veryGood: 0, good: 0, 
            acceptable: 0, weak: 0, fail: 0
        };

        // حساب توزيع التقديرات
        this.reportsData.forEach(student => {
            if (student.finalEvaluation && student.finalEvaluation.gradeKey) {
                this.gradesDistribution[student.finalEvaluation.gradeKey]++;
            }
        });
    }

    // عرض التقارير
    renderReports() {
        this.renderSummary();
        this.renderGradesDistribution();
        this.renderDetailedReport();
        this.renderStrengthWeaknessAnalysis();
    }

    // عرض الملخص العام
    renderSummary() {
        const totalStudents = this.reportsData.length;
        const totalGrades = this.reportsData.map(s => s.finalTotal || 0);
        const average = totalGrades.length > 0 ? 
            Math.round(totalGrades.reduce((sum, grade) => sum + grade, 0) / totalGrades.length) : 0;
        
        const passedStudents = this.reportsData.filter(s => 
            s.finalEvaluation && s.finalEvaluation.percentage >= 50
        ).length;
        
        const successRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;
        const failureRate = 100 - successRate;

        document.getElementById('total-students-report').textContent = totalStudents;
        document.getElementById('average-report').textContent = average;
        document.getElementById('success-rate').textContent = successRate + '%';
        document.getElementById('failure-rate').textContent = failureRate + '%';
    }

    // عرض توزيع التقديرات
    renderGradesDistribution() {
        const totalStudents = this.reportsData.length;
        
        Object.entries(this.gradesDistribution).forEach(([key, count]) => {
            const percentage = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
            
            let elementId = '';
            switch (key) {
                case 'excellent': elementId = 'excellent'; break;
                case 'veryGood': elementId = 'very-good'; break;
                case 'good': elementId = 'good'; break;
                case 'acceptable': elementId = 'acceptable'; break;
                case 'weak': elementId = 'weak'; break;
                case 'fail': elementId = 'fail'; break;
            }
            
            if (elementId) {
                document.getElementById(`${elementId}-count-report`).textContent = count;
                document.getElementById(`${elementId}-percentage`).textContent = percentage + '%';
            }
        });
    }

    // عرض التقرير المفصل
    renderDetailedReport() {
        const tbody = document.getElementById('detailed-report-tbody');
        
        // تجميع البيانات حسب الصف والشعبة
        const groupedData = {};
        
        this.reportsData.forEach(student => {
            const key = `${student.studentGrade}-${student.studentSection}`;
            if (!groupedData[key]) {
                groupedData[key] = {
                    grade: student.studentGrade,
                    section: student.studentSection,
                    students: [],
                    distribution: {
                        excellent: 0, veryGood: 0, good: 0,
                        acceptable: 0, weak: 0, fail: 0
                    }
                };
            }
            
            groupedData[key].students.push(student);
            if (student.finalEvaluation && student.finalEvaluation.gradeKey) {
                groupedData[key].distribution[student.finalEvaluation.gradeKey]++;
            }
        });

        // إنشاء صفوف الجدول
        const rows = Object.values(groupedData).map(group => {
            const totalStudents = group.students.length;
            const passedStudents = group.students.filter(s => 
                s.finalEvaluation && s.finalEvaluation.percentage >= 50
            ).length;
            const successRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;

            return `
                <tr>
                    <td>${group.grade}</td>
                    <td>${group.section}</td>
                    <td>${totalStudents}</td>
                    <td class="grade-excellent">${group.distribution.excellent}</td>
                    <td class="grade-very-good">${group.distribution.veryGood}</td>
                    <td class="grade-good">${group.distribution.good}</td>
                    <td class="grade-acceptable">${group.distribution.acceptable}</td>
                    <td class="grade-weak">${group.distribution.weak}</td>
                    <td class="grade-fail">${group.distribution.fail}</td>
                    <td style="font-weight: 700; color: ${successRate >= 70 ? '#28a745' : successRate >= 50 ? '#ffc107' : '#dc3545'};">${successRate}%</td>
                </tr>
            `;
        }).join('');

        tbody.innerHTML = rows;
    }

    // تحليل نقاط القوة والضعف
    renderStrengthWeaknessAnalysis() {
        const strengthPoints = document.getElementById('strength-points');
        const weaknessPoints = document.getElementById('weakness-points');
        const recommendationsContent = document.getElementById('recommendations-content');

        const totalStudents = this.reportsData.length;
        const excellentPercentage = totalStudents > 0 ? (this.gradesDistribution.excellent / totalStudents) * 100 : 0;
        const veryGoodPercentage = totalStudents > 0 ? (this.gradesDistribution.veryGood / totalStudents) * 100 : 0;
        const failPercentage = totalStudents > 0 ? (this.gradesDistribution.fail / totalStudents) * 100 : 0;
        const weakPercentage = totalStudents > 0 ? (this.gradesDistribution.weak / totalStudents) * 100 : 0;

        // نقاط القوة
        let strengthHTML = '<ul>';
        if (excellentPercentage >= 20) {
            strengthHTML += `<li>نسبة عالية من الطلاب الممتازين (${Math.round(excellentPercentage)}%)</li>`;
        }
        if (veryGoodPercentage >= 25) {
            strengthHTML += `<li>نسبة جيدة من الطلاب ذوي الأداء الجيد جداً (${Math.round(veryGoodPercentage)}%)</li>`;
        }
        if (failPercentage < 10) {
            strengthHTML += `<li>نسبة منخفضة من الرسوب (${Math.round(failPercentage)}%)</li>`;
        }
        if (strengthHTML === '<ul>') {
            strengthHTML += '<li>لا توجد نقاط قوة واضحة في الوقت الحالي</li>';
        }
        strengthHTML += '</ul>';
        strengthPoints.innerHTML = strengthHTML;

        // نقاط الضعف
        let weaknessHTML = '<ul>';
        if (failPercentage >= 20) {
            weaknessHTML += `<li>نسبة عالية من الرسوب (${Math.round(failPercentage)}%)</li>`;
        }
        if (weakPercentage >= 15) {
            weaknessHTML += `<li>نسبة عالية من الطلاب ذوي الأداء الضعيف (${Math.round(weakPercentage)}%)</li>`;
        }
        if (excellentPercentage < 10) {
            weaknessHTML += `<li>نسبة منخفضة من الطلاب الممتازين (${Math.round(excellentPercentage)}%)</li>`;
        }
        if (weaknessHTML === '<ul>') {
            weaknessHTML += '<li>لا توجد نقاط ضعف واضحة</li>';
        }
        weaknessHTML += '</ul>';
        weaknessPoints.innerHTML = weaknessHTML;

        // التوصيات
        let recommendationsHTML = '<ul>';
        if (failPercentage >= 15) {
            recommendationsHTML += '<li>تنظيم دروس تقوية للطلاب الراسبين</li>';
            recommendationsHTML += '<li>مراجعة طرق التدريس والتقييم</li>';
        }
        if (weakPercentage >= 15) {
            recommendationsHTML += '<li>إعداد برامج دعم إضافية للطلاب ذوي الأداء الضعيف</li>';
        }
        if (excellentPercentage >= 30) {
            recommendationsHTML += '<li>إعداد برامج إثرائية للطلاب المتفوقين</li>';
        }
        if (recommendationsHTML === '<ul>') {
            recommendationsHTML += '<li>الحفاظ على مستوى الأداء الحالي</li>';
            recommendationsHTML += '<li>مراقبة التطور المستمر للطلاب</li>';
        }
        recommendationsHTML += '</ul>';
        recommendationsContent.innerHTML = recommendationsHTML;
    }

    // تصدير التقرير
    async exportReport() {
        if (this.reportsData.length === 0) {
            this.showMessage('لا توجد بيانات للتصدير', 'error');
            return;
        }

        try {
            // إنشاء ملف CSV
            let csvContent = 'اسم الطالب,الصف,الشعبة,المجموع الكلي,النسبة المئوية,التقدير,المستوى\n';
            
            this.reportsData.forEach(student => {
                const evaluation = student.finalEvaluation || { gradeName: '', gradeLevel: '', percentage: 0 };
                csvContent += `${student.studentName},${student.studentGrade},${student.studentSection},${student.finalTotal || 0},${evaluation.percentage}%,${evaluation.gradeName},${evaluation.gradeLevel}\n`;
            });

            // تحميل الملف
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            
            const filterInfo = [
                this.currentGrade || 'جميع_الصفوف',
                this.currentSection || 'جميع_الشعب',
                this.currentSemester || 'جميع_الفصول'
            ].join('_');
            
            link.download = `تقرير_التقديرات_${filterInfo}_${new Date().toISOString().split('T')[0]}.csv`;
            link.click();

            this.showMessage('تم تصدير التقرير بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في تصدير التقرير:', error);
            this.showMessage('خطأ في تصدير التقرير', 'error');
        }
    }

    // عرض التقارير
    showReports() {
        document.getElementById('reports-summary').style.display = 'block';
        document.getElementById('grades-distribution-report').style.display = 'block';
        document.getElementById('detailed-grades-report').style.display = 'block';
        document.getElementById('strength-weakness-analysis').style.display = 'block';
        document.getElementById('no-reports-data').style.display = 'none';
    }

    // إخفاء التقارير
    hideReports() {
        document.getElementById('reports-summary').style.display = 'none';
        document.getElementById('grades-distribution-report').style.display = 'none';
        document.getElementById('detailed-grades-report').style.display = 'none';
        document.getElementById('strength-weakness-analysis').style.display = 'none';
    }

    // عرض رسالة عدم وجود بيانات
    showNoDataMessage() {
        this.hideReports();
        document.getElementById('no-reports-data').style.display = 'block';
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

// إنشاء مثيل من مدير التقارير
const reportsManager = new ReportsManager();

// تصدير الكلاس والمثيل للنطاق العام
window.ReportsManager = ReportsManager;
window.reportsManager = reportsManager;

// دوال عامة للاستخدام في HTML
function loadReportsData() {
    reportsManager.loadReportsData();
}

function exportReport() {
    reportsManager.exportReport();
}

function printCurrentReport() {
    if (reportsManager.reportsData.length === 0) {
        reportsManager.showMessage('لا توجد بيانات للطباعة', 'error');
        return;
    }

    printStatisticalReport(reportsManager.reportsData);
}
