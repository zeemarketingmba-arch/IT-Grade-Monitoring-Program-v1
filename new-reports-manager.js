// مدير النظام الجديد للتقارير
class NewReportsManager {
    constructor() {
        this.currentReportType = '';
        this.currentGrade = '';
        this.currentSection = '';
        this.currentSemester = 'both';
        this.currentAcademicYear = '';
        this.reportData = null;
        
        // أنواع التقارير المتاحة
        this.reportTypes = {
            'class-summary': {
                title: '📋 تقرير ملخص الصف',
                description: 'ملخص شامل لأداء جميع طلاب الصف مع الإحصائيات الأساسية',
                features: ['إجمالي الطلاب', 'متوسط الدرجات', 'معدل النجاح', 'توزيع التقديرات']
            },
            'student-grades': {
                title: '📊 تقرير درجات الطلاب',
                description: 'تقرير مفصل بدرجات كل طالب في جميع المكونات',
                features: ['درجات مفصلة', 'المجموع الكلي', 'النسبة المئوية', 'التقدير']
            },
            'grade-distribution': {
                title: '📈 تقرير توزيع الدرجات',
                description: 'تحليل توزيع الدرجات والتقديرات مع الرسوم البيانية',
                features: ['رسم بياني', 'نسب التقديرات', 'تحليل إحصائي', 'مقارنات']
            },
            'performance-analysis': {
                title: '🧠 تقرير تحليل الأداء',
                description: 'تحليل متقدم لأداء الطلاب مع التوصيات والاقتراحات',
                features: ['تحليل الأداء', 'نقاط القوة', 'نقاط التحسين', 'توصيات']
            },
            'semester-comparison': {
                title: '⚖️ مقارنة الفصول الدراسية',
                description: 'مقارنة أداء الطلاب بين الفصل الأول والثاني',
                features: ['مقارنة الفصول', 'تطور الأداء', 'رسوم بيانية', 'تحليل التحسن']
            },
            'top-students': {
                title: '🏆 تقرير الطلاب المتفوقين',
                description: 'قائمة بالطلاب المتفوقين مع تفاصيل إنجازاتهم',
                features: ['ترتيب الطلاب', 'أعلى الدرجات', 'شهادات تقدير', 'إحصائيات التفوق']
            },
            'weak-students': {
                title: '📚 تقرير الطلاب المحتاجين للدعم',
                description: 'تحديد الطلاب الذين يحتاجون لدعم إضافي مع خطط التحسين',
                features: ['طلاب الدعم', 'نقاط الضعف', 'خطط التحسين', 'متابعة الأداء']
            },
            'attendance-grades': {
                title: '📅 تقرير الحضور والدرجات',
                description: 'ربط بيانات الحضور بالأداء الأكاديمي',
                features: ['نسب الحضور', 'تأثير الغياب', 'علاقة الحضور بالدرجات', 'توصيات']
            },
            'final-results': {
                title: '🎓 تقرير النتائج النهائية',
                description: 'النتائج النهائية للطلاب مع القرارات والتوصيات',
                features: ['النتائج النهائية', 'قرارات النجاح', 'التقديرات', 'الشهادات']
            },
            'statistical-summary': {
                title: '📊 التقرير الإحصائي الشامل',
                description: 'تقرير إحصائي شامل مع جميع المؤشرات والتحليلات',
                features: ['إحصائيات شاملة', 'مؤشرات الأداء', 'تحليلات متقدمة', 'رؤى استراتيجية']
            }
        };
    }

    // تهيئة النظام
    async init() {
        await this.loadAcademicYear();
        await this.loadGrades();
        this.setupEventListeners();
        console.log('تم تهيئة مدير التقارير الجديد');
    }

    // تحميل العام الدراسي
    async loadAcademicYear() {
        try {
            const academicYear = await database.getSetting('academicYear');
            if (academicYear) {
                this.currentAcademicYear = academicYear;
            }
        } catch (error) {
            console.error('خطأ في تحميل العام الدراسي:', error);
        }
    }

    // تحميل الصفوف
    async loadGrades() {
        try {
            const grades = await database.getGrades();
            const gradeSelect = document.getElementById('new-report-grade');
            if (gradeSelect) {
                gradeSelect.innerHTML = '<option value="">اختر الصف</option>';
                grades.forEach(grade => {
                    const option = document.createElement('option');
                    option.value = grade;
                    option.textContent = grade;
                    gradeSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('خطأ في تحميل الصفوف:', error);
        }
    }

    // تحميل الشعب
    async loadNewReportSections() {
        const gradeSelect = document.getElementById('new-report-grade');
        const sectionSelect = document.getElementById('new-report-section');

        if (!gradeSelect || !sectionSelect) return;

        const selectedGrade = gradeSelect.value;
        sectionSelect.innerHTML = '<option value="">اختر الشعبة</option>';

        if (!selectedGrade) return;

        try {
            const sections = await database.getSections(selectedGrade);
            sections.forEach(section => {
                if (section) { // تأكد من أن الشعبة ليست فارغة
                    const option = document.createElement('option');
                    option.value = section;
                    option.textContent = section;
                    sectionSelect.appendChild(option);
                }
            });
        } catch (error) {
            console.error('خطأ في تحميل الشعب:', error);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // مستمع لتحديث العام الدراسي
        document.addEventListener('academicYearChanged', (event) => {
            this.currentAcademicYear = event.detail.year;
        });
    }

    // معالجة تغيير نوع التقرير
    handleReportTypeChange() {
        const reportTypeSelect = document.getElementById('report-type');
        const reportDescription = document.getElementById('report-description');
        const reportTitle = document.getElementById('report-title');
        const reportDetails = document.getElementById('report-details');
        const reportFeatures = document.getElementById('report-features');
        
        if (!reportTypeSelect) return;
        
        const selectedType = reportTypeSelect.value;
        this.currentReportType = selectedType;
        
        if (selectedType && this.reportTypes[selectedType]) {
            const reportInfo = this.reportTypes[selectedType];
            
            // عرض وصف التقرير
            reportTitle.textContent = reportInfo.title;
            reportDetails.textContent = reportInfo.description;
            
            // عرض ميزات التقرير
            reportFeatures.innerHTML = '';
            reportInfo.features.forEach(feature => {
                const tag = document.createElement('span');
                tag.className = 'feature-tag';
                tag.textContent = feature;
                reportFeatures.appendChild(tag);
            });
            
            reportDescription.style.display = 'block';
            
            // تفعيل الأزرار إذا تم اختيار الصف والشعبة
            this.updateButtonStates();
        } else {
            reportDescription.style.display = 'none';
            this.disableAllButtons();
        }
    }

    // تحديث حالة الأزرار
    updateButtonStates() {
        const gradeSelect = document.getElementById('new-report-grade');
        const sectionSelect = document.getElementById('new-report-section');
        const reportTypeSelect = document.getElementById('report-type');
        
        const hasGrade = gradeSelect && gradeSelect.value;
        const hasSection = sectionSelect && sectionSelect.value;
        const hasReportType = reportTypeSelect && reportTypeSelect.value;
        
        const canGenerate = hasGrade && hasSection && hasReportType;
        
        const generateBtn = document.getElementById('generate-report-btn');
        const printBtn = document.getElementById('print-report-btn');
        const exportBtn = document.getElementById('export-report-btn');
        const previewBtn = document.getElementById('preview-report-btn');
        
        if (generateBtn) generateBtn.disabled = !canGenerate;
        if (printBtn) printBtn.disabled = !this.reportData;
        if (exportBtn) exportBtn.disabled = !this.reportData;
        if (previewBtn) previewBtn.disabled = !this.reportData;
    }

    // تعطيل جميع الأزرار
    disableAllButtons() {
        const buttons = ['generate-report-btn', 'print-report-btn', 'export-report-btn', 'preview-report-btn'];
        buttons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            if (btn) btn.disabled = true;
        });
    }

    // إنشاء التقرير المحدد
    async generateSelectedReport() {
        try {
            const gradeSelect = document.getElementById('new-report-grade');
            const sectionSelect = document.getElementById('new-report-section');
            const semesterSelect = document.getElementById('new-report-semester');
            
            if (!gradeSelect || !sectionSelect || !semesterSelect) {
                showMessage('خطأ في العناصر المطلوبة', 'error');
                return;
            }
            
            this.currentGrade = gradeSelect.value;
            this.currentSection = sectionSelect.value;
            this.currentSemester = semesterSelect.value;
            
            if (!this.currentGrade || !this.currentSection || !this.currentReportType) {
                showMessage('يرجى اختيار الصف والشعبة ونوع التقرير', 'error');
                return;
            }
            
            // عرض رسالة التحميل
            showMessage('جاري إنشاء التقرير...', 'info');
            
            // تحميل البيانات
            await this.loadReportData();
            
            // إنشاء التقرير حسب النوع
            await this.generateReportByType();
            
            // تحديث حالة الأزرار
            this.updateButtonStates();
            
            showMessage('تم إنشاء التقرير بنجاح', 'success');
            
        } catch (error) {
            console.error('خطأ في إنشاء التقرير:', error);
            showMessage('خطأ في إنشاء التقرير', 'error');
        }
    }

    // تحميل بيانات التقرير
    async loadReportData() {
        try {
            // تحميل بيانات الطلاب والدرجات
            const students = await database.getStudentsByGradeAndSection(this.currentGrade, this.currentSection);
            const grades = await database.getGradesByGradeAndSection(this.currentGrade, this.currentSection);
            
            this.reportData = {
                students: students,
                grades: grades,
                grade: this.currentGrade,
                section: this.currentSection,
                semester: this.currentSemester,
                academicYear: this.currentAcademicYear,
                generatedAt: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('خطأ في تحميل بيانات التقرير:', error);
            throw error;
        }
    }

    // إنشاء التقرير حسب النوع
    async generateReportByType() {
        const reportDisplayArea = document.getElementById('report-display-area');
        const reportContent = document.getElementById('report-content');
        const currentReportTitle = document.getElementById('current-report-title');
        const reportDate = document.getElementById('report-date');
        const reportClassInfo = document.getElementById('report-class-info');
        
        if (!reportDisplayArea || !reportContent) return;
        
        // تحديث معلومات التقرير
        const reportInfo = this.reportTypes[this.currentReportType];
        currentReportTitle.textContent = reportInfo.title;
        reportDate.textContent = new Date().toLocaleDateString('en-GB');
        reportClassInfo.textContent = `${this.currentGrade} - ${this.currentSection} - ${this.currentAcademicYear}`;
        
        // إنشاء محتوى التقرير حسب النوع
        let reportHTML = '';
        
        switch (this.currentReportType) {
            case 'class-summary':
                reportHTML = await this.generateClassSummaryReport();
                break;
            case 'student-grades':
                reportHTML = await this.generateStudentGradesReport();
                break;
            case 'grade-distribution':
                reportHTML = await this.generateGradeDistributionReport();
                break;
            case 'performance-analysis':
                reportHTML = await this.generatePerformanceAnalysisReport();
                break;
            case 'semester-comparison':
                reportHTML = await this.generateSemesterComparisonReport();
                break;
            case 'top-students':
                reportHTML = await this.generateTopStudentsReport();
                break;
            case 'weak-students':
                reportHTML = await this.generateWeakStudentsReport();
                break;
            case 'attendance-grades':
                reportHTML = await this.generateAttendanceGradesReport();
                break;
            case 'final-results':
                reportHTML = await this.generateFinalResultsReport();
                break;
            case 'statistical-summary':
                reportHTML = await this.generateStatisticalSummaryReport();
                break;
            default:
                reportHTML = '<p>نوع التقرير غير مدعوم حالياً</p>';
        }
        
        reportContent.innerHTML = reportHTML;
        reportDisplayArea.style.display = 'block';
    }

    // تقرير ملخص الصف
    async generateClassSummaryReport() {
        const { students, grades } = this.reportData;

        // حساب الإحصائيات
        const totalStudents = students.length;
        const totalGrades = grades.length;
        const averageGrade = totalGrades > 0 ? grades.reduce((sum, g) => sum + (g.total || 0), 0) / totalGrades : 0;
        const passedStudents = grades.filter(g => (g.total || 0) >= 50).length;
        const successRate = totalGrades > 0 ? (passedStudents / totalGrades * 100) : 0;

        return `
            <div class="report-summary-grid">
                <div class="summary-card">
                    <h4>👥 إجمالي الطلاب</h4>
                    <div class="summary-value">${totalStudents}</div>
                </div>
                <div class="summary-card">
                    <h4>📊 متوسط الدرجات</h4>
                    <div class="summary-value">${averageGrade.toFixed(2)}</div>
                </div>
                <div class="summary-card">
                    <h4>✅ معدل النجاح</h4>
                    <div class="summary-value">${successRate.toFixed(1)}%</div>
                </div>
                <div class="summary-card">
                    <h4>📈 الطلاب الناجحون</h4>
                    <div class="summary-value">${passedStudents} من ${totalGrades}</div>
                </div>
            </div>

            <div class="report-details">
                <h4>تفاصيل إضافية</h4>
                <ul>
                    <li>أعلى درجة: ${Math.max(...grades.map(g => g.total || 0))}</li>
                    <li>أقل درجة: ${Math.min(...grades.map(g => g.total || 0))}</li>
                    <li>عدد الطلاب المتفوقين (90+): ${grades.filter(g => (g.total || 0) >= 90).length}</li>
                    <li>عدد الطلاب المحتاجين للدعم (أقل من 60): ${grades.filter(g => (g.total || 0) < 60).length}</li>
                </ul>
            </div>
        `;
    }

    // تقرير درجات الطلاب
    async generateStudentGradesReport() {
        const { students, grades } = this.reportData;

        let tableHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>الرقم</th>
                        <th>اسم الطالب</th>
                        <th>الأعمال</th>
                        <th>الاختبارات</th>
                        <th>المشاركة</th>
                        <th>المجموع</th>
                        <th>النسبة</th>
                        <th>التقدير</th>
                    </tr>
                </thead>
                <tbody>
        `;

        grades.forEach((grade, index) => {
            const student = students.find(s => s.id === grade.studentId);
            const studentName = student ? student.name : 'غير معروف';
            const total = grade.total || 0;
            const percentage = total;
            const gradeLevel = this.getGradeLevel(total);

            tableHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${studentName}</td>
                    <td>${grade.assignments || 0}</td>
                    <td>${grade.exams || 0}</td>
                    <td>${grade.participation || 0}</td>
                    <td>${total}</td>
                    <td>${percentage.toFixed(1)}%</td>
                    <td class="grade-${gradeLevel.level}">${gradeLevel.name}</td>
                </tr>
            `;
        });

        tableHTML += `
                </tbody>
            </table>
        `;

        return tableHTML;
    }

    // تقرير توزيع الدرجات
    async generateGradeDistributionReport() {
        const { grades } = this.reportData;

        // حساب توزيع التقديرات
        const distribution = {
            excellent: grades.filter(g => (g.total || 0) >= 90).length,
            veryGood: grades.filter(g => (g.total || 0) >= 80 && (g.total || 0) < 90).length,
            good: grades.filter(g => (g.total || 0) >= 70 && (g.total || 0) < 80).length,
            acceptable: grades.filter(g => (g.total || 0) >= 60 && (g.total || 0) < 70).length,
            weak: grades.filter(g => (g.total || 0) >= 50 && (g.total || 0) < 60).length,
            fail: grades.filter(g => (g.total || 0) < 50).length
        };

        const total = grades.length;

        return `
            <div class="distribution-chart">
                <h4>📊 توزيع التقديرات</h4>
                <div class="distribution-bars">
                    <div class="bar-item">
                        <span class="bar-label">ممتاز (90-100)</span>
                        <div class="bar-container">
                            <div class="bar excellent" style="width: ${total > 0 ? (distribution.excellent / total * 100) : 0}%"></div>
                        </div>
                        <span class="bar-value">${distribution.excellent} (${total > 0 ? (distribution.excellent / total * 100).toFixed(1) : 0}%)</span>
                    </div>
                    <div class="bar-item">
                        <span class="bar-label">جيد جداً (80-89)</span>
                        <div class="bar-container">
                            <div class="bar very-good" style="width: ${total > 0 ? (distribution.veryGood / total * 100) : 0}%"></div>
                        </div>
                        <span class="bar-value">${distribution.veryGood} (${total > 0 ? (distribution.veryGood / total * 100).toFixed(1) : 0}%)</span>
                    </div>
                    <div class="bar-item">
                        <span class="bar-label">جيد (70-79)</span>
                        <div class="bar-container">
                            <div class="bar good" style="width: ${total > 0 ? (distribution.good / total * 100) : 0}%"></div>
                        </div>
                        <span class="bar-value">${distribution.good} (${total > 0 ? (distribution.good / total * 100).toFixed(1) : 0}%)</span>
                    </div>
                    <div class="bar-item">
                        <span class="bar-label">مقبول (60-69)</span>
                        <div class="bar-container">
                            <div class="bar acceptable" style="width: ${total > 0 ? (distribution.acceptable / total * 100) : 0}%"></div>
                        </div>
                        <span class="bar-value">${distribution.acceptable} (${total > 0 ? (distribution.acceptable / total * 100).toFixed(1) : 0}%)</span>
                    </div>
                    <div class="bar-item">
                        <span class="bar-label">ضعيف (50-59)</span>
                        <div class="bar-container">
                            <div class="bar weak" style="width: ${total > 0 ? (distribution.weak / total * 100) : 0}%"></div>
                        </div>
                        <span class="bar-value">${distribution.weak} (${total > 0 ? (distribution.weak / total * 100).toFixed(1) : 0}%)</span>
                    </div>
                    <div class="bar-item">
                        <span class="bar-label">راسب (أقل من 50)</span>
                        <div class="bar-container">
                            <div class="bar fail" style="width: ${total > 0 ? (distribution.fail / total * 100) : 0}%"></div>
                        </div>
                        <span class="bar-value">${distribution.fail} (${total > 0 ? (distribution.fail / total * 100).toFixed(1) : 0}%)</span>
                    </div>
                </div>
            </div>
        `;
    }

    // تقرير الطلاب المتفوقين
    async generateTopStudentsReport() {
        const { students, grades } = this.reportData;

        // ترتيب الطلاب حسب الدرجات
        const sortedGrades = grades
            .filter(g => (g.total || 0) >= 80)
            .sort((a, b) => (b.total || 0) - (a.total || 0))
            .slice(0, 10); // أفضل 10 طلاب

        let tableHTML = `
            <div class="top-students-section">
                <h4>🏆 قائمة الطلاب المتفوقين</h4>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>الترتيب</th>
                            <th>اسم الطالب</th>
                            <th>الدرجة</th>
                            <th>التقدير</th>
                            <th>ملاحظات</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        sortedGrades.forEach((grade, index) => {
            const student = students.find(s => s.id === grade.studentId);
            const studentName = student ? student.name : 'غير معروف';
            const gradeLevel = this.getGradeLevel(grade.total || 0);
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏆';

            tableHTML += `
                <tr>
                    <td>${medal} ${index + 1}</td>
                    <td>${studentName}</td>
                    <td>${grade.total || 0}</td>
                    <td class="grade-${gradeLevel.level}">${gradeLevel.name}</td>
                    <td>${index < 3 ? 'مرشح لشهادة تقدير' : 'أداء ممتاز'}</td>
                </tr>
            `;
        });

        tableHTML += `
                    </tbody>
                </table>
            </div>
        `;

        return tableHTML;
    }

    // تقرير الطلاب المحتاجين للدعم
    async generateWeakStudentsReport() {
        const { students, grades } = this.reportData;

        const weakStudents = grades
            .filter(g => (g.total || 0) < 60)
            .sort((a, b) => (a.total || 0) - (b.total || 0));

        let tableHTML = `
            <div class="weak-students-section">
                <h4>📚 الطلاب المحتاجون للدعم</h4>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>الرقم</th>
                            <th>اسم الطالب</th>
                            <th>الدرجة</th>
                            <th>نقاط الضعف</th>
                            <th>خطة التحسين</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        weakStudents.forEach((grade, index) => {
            const student = students.find(s => s.id === grade.studentId);
            const studentName = student ? student.name : 'غير معروف';
            const weakPoints = this.identifyWeakPoints(grade);
            const improvementPlan = this.getImprovementPlan(grade.total || 0);

            tableHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${studentName}</td>
                    <td class="grade-weak">${grade.total || 0}</td>
                    <td>${weakPoints}</td>
                    <td>${improvementPlan}</td>
                </tr>
            `;
        });

        tableHTML += `
                    </tbody>
                </table>
            </div>
        `;

        return tableHTML;
    }

    // تحديد نقاط الضعف
    identifyWeakPoints(grade) {
        const weakPoints = [];
        if ((grade.assignments || 0) < 15) weakPoints.push('الأعمال');
        if ((grade.exams || 0) < 30) weakPoints.push('الاختبارات');
        if ((grade.participation || 0) < 8) weakPoints.push('المشاركة');
        return weakPoints.length > 0 ? weakPoints.join(', ') : 'جميع المكونات';
    }

    // الحصول على خطة التحسين
    getImprovementPlan(score) {
        if (score < 30) return 'برنامج دعم مكثف + متابعة يومية';
        if (score < 45) return 'دروس تقوية + واجبات إضافية';
        if (score < 60) return 'مراجعة المفاهيم + تدريبات';
        return 'متابعة عادية';
    }

    // باقي التقارير (مبسطة)
    async generatePerformanceAnalysisReport() {
        return '<div class="report-placeholder"><h4>🧠 تقرير تحليل الأداء</h4><p>سيتم تطوير هذا التقرير قريباً</p></div>';
    }

    async generateSemesterComparisonReport() {
        return '<div class="report-placeholder"><h4>⚖️ مقارنة الفصول الدراسية</h4><p>سيتم تطوير هذا التقرير قريباً</p></div>';
    }

    async generateAttendanceGradesReport() {
        return '<div class="report-placeholder"><h4>📅 تقرير الحضور والدرجات</h4><p>سيتم تطوير هذا التقرير قريباً</p></div>';
    }

    async generateFinalResultsReport() {
        return '<div class="report-placeholder"><h4>🎓 تقرير النتائج النهائية</h4><p>سيتم تطوير هذا التقرير قريباً</p></div>';
    }

    async generateStatisticalSummaryReport() {
        return '<div class="report-placeholder"><h4>📊 التقرير الإحصائي الشامل</h4><p>سيتم تطوير هذا التقرير قريباً</p></div>';
    }

    // الحصول على مستوى التقدير
    getGradeLevel(score) {
        if (score >= 90) return { name: 'ممتاز', level: 'excellent' };
        if (score >= 80) return { name: 'جيد جداً', level: 'very-good' };
        if (score >= 70) return { name: 'جيد', level: 'good' };
        if (score >= 60) return { name: 'مقبول', level: 'acceptable' };
        if (score >= 50) return { name: 'ضعيف', level: 'weak' };
        return { name: 'راسب', level: 'fail' };
    }
}

// إنشاء مثيل مدير التقارير الجديد
const newReportsManager = new NewReportsManager();

// الدوال العامة للاستخدام في HTML

// معالجة تغيير نوع التقرير
function handleReportTypeChange() {
    newReportsManager.handleReportTypeChange();
}

// تحميل الشعب للتقارير الجديدة
function loadNewReportSections() {
    newReportsManager.loadNewReportSections();
}

// إنشاء التقرير المحدد
function generateSelectedReport() {
    newReportsManager.generateSelectedReport();
}

// طباعة رسمية للتقرير
function printOfficialReport() {
    if (!newReportsManager.reportData) {
        showMessage('يرجى إنشاء التقرير أولاً', 'error');
        return;
    }

    // إنشاء نافذة طباعة جديدة
    const printWindow = window.open('', '_blank');
    const reportContent = document.getElementById('report-content').innerHTML;
    const reportTitle = document.getElementById('current-report-title').textContent;
    const reportInfo = document.getElementById('report-class-info').textContent;

    printWindow.document.write(`
        <!DOCTYPE html>
        <html dir="rtl">
        <head>
            <title>${reportTitle}</title>
            <style>
                body { font-family: 'Arial', sans-serif; margin: 20px; }
                .print-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
                .print-header h1 { color: #333; margin-bottom: 10px; }
                .print-header p { color: #666; margin: 5px 0; }
                .report-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                .report-table th, .report-table td { border: 1px solid #ddd; padding: 8px; text-align: center; }
                .report-table th { background-color: #f5f5f5; font-weight: bold; }
                .summary-card { display: inline-block; margin: 10px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
                .grade-excellent { color: #28a745; font-weight: bold; }
                .grade-very-good { color: #17a2b8; font-weight: bold; }
                .grade-good { color: #ffc107; font-weight: bold; }
                .grade-acceptable { color: #fd7e14; font-weight: bold; }
                .grade-weak { color: #dc3545; font-weight: bold; }
                .grade-fail { color: #dc3545; font-weight: bold; background-color: #f8d7da; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            <div class="print-header">
                <h1>سلطنة عُمان</h1>
                <h2>وزارة التربية والتعليم</h2>
                <h3>${reportTitle}</h3>
                <p><strong>الصف والشعبة:</strong> ${reportInfo}</p>
                <p><strong>تاريخ الطباعة:</strong> ${new Date().toLocaleDateString('en-GB')}</p>
            </div>
            ${reportContent}
            <div style="margin-top: 50px; text-align: center; color: #666;">
                <p>تم إنشاء هذا التقرير بواسطة نظام إدارة درجات الطلاب</p>
            </div>
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.print();
}

// تصدير التقرير كـ PDF
function exportReportPDF() {
    if (!newReportsManager.reportData) {
        showMessage('يرجى إنشاء التقرير أولاً', 'error');
        return;
    }

    showMessage('ميزة تصدير PDF ستتوفر قريباً', 'info');
}

// معاينة التقرير
function previewReport() {
    if (!newReportsManager.reportData) {
        showMessage('يرجى إنشاء التقرير أولاً', 'error');
        return;
    }

    const reportDisplayArea = document.getElementById('report-display-area');
    if (reportDisplayArea) {
        reportDisplayArea.scrollIntoView({ behavior: 'smooth' });
    }
}
