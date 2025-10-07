// إدارة الإحصائيات الشاملة
class StatisticsManager {
    constructor() {
        this.statisticsData = [];
        this.currentFilters = {
            grade: '',
            section: '',
            semester: '',
            subject: ''
        };
        this.charts = {};
        this.isInitialized = false;
    }

    // تهيئة مدير الإحصائيات
    async init() {
        try {
            console.log('بدء تهيئة مدير الإحصائيات...');
            await this.loadStatisticsData();
            this.setupEventListeners();
            this.renderDashboard();
            this.isInitialized = true;
            console.log('تم تهيئة مدير الإحصائيات بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير الإحصائيات:', error);
            this.showMessage('خطأ في تحميل الإحصائيات', 'error');
        }
    }

    // تحميل بيانات الإحصائيات
    async loadStatisticsData() {
        try {
            console.log('بدء تحميل بيانات الإحصائيات...');

            // التحقق من وجود قاعدة البيانات
            if (typeof database === 'undefined') {
                throw new Error('قاعدة البيانات غير متاحة');
            }

            // تحميل جميع الطلاب
            const students = await database.getAllStudents();
            console.log(`تم تحميل ${students.length} طالب`);

            if (students.length === 0) {
                console.log('لا يوجد طلاب في قاعدة البيانات');
                this.statisticsData = [];
                return;
            }

            // تحميل درجات جميع الطلاب
            this.statisticsData = [];

            for (const student of students) {
                try {
                    // تحميل درجات الفصل الأول
                    const firstSemesterGrades = await database.getStudentGrades(
                        student.id, student.studentGrade, student.studentSection, 'الأول'
                    );

                    // تحميل درجات الفصل الثاني
                    const secondSemesterGrades = await database.getStudentGrades(
                        student.id, student.studentGrade, student.studentSection, 'الثاني'
                    );

                    // حساب المجاميع والتقديرات
                    const firstTotal = this.calculateTotal(firstSemesterGrades || {});
                    const secondTotal = this.calculateTotal(secondSemesterGrades || {});
                    const finalTotal = firstTotal + secondTotal;
                    const maxGrade = this.getMaxGradeForLevel(student.studentGrade) * 2;
                    const percentage = maxGrade > 0 ? Math.round((finalTotal / maxGrade) * 100) : 0;

                    this.statisticsData.push({
                        ...student,
                        firstSemesterTotal: firstTotal,
                        secondSemesterTotal: secondTotal,
                        finalTotal: finalTotal,
                        percentage: percentage,
                        gradeInfo: this.getGradeInfo(finalTotal, student.studentGrade, true),
                        status: finalTotal >= (maxGrade * 0.5) ? 'ناجح' : 'راسب'
                    });
                } catch (studentError) {
                    console.warn(`خطأ في تحميل بيانات الطالب ${student.studentName}:`, studentError);
                    // إضافة الطالب بدون درجات
                    this.statisticsData.push({
                        ...student,
                        firstSemesterTotal: 0,
                        secondSemesterTotal: 0,
                        finalTotal: 0,
                        percentage: 0,
                        gradeInfo: { grade: 'غير محدد', gradeKey: 'fail' },
                        status: 'غير محدد'
                    });
                }
            }

            console.log(`تم تحميل بيانات ${this.statisticsData.length} طالب`);
        } catch (error) {
            console.error('خطأ في تحميل بيانات الإحصائيات:', error);
            throw error;
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // فلاتر الإحصائيات
        const gradeFilter = document.getElementById('stats-grade-filter');
        const sectionFilter = document.getElementById('stats-section-filter');
        const semesterFilter = document.getElementById('stats-semester-filter');

        if (gradeFilter) {
            gradeFilter.addEventListener('change', () => {
                this.currentFilters.grade = gradeFilter.value;
                this.updateStatistics();
            });
        }

        if (sectionFilter) {
            sectionFilter.addEventListener('change', () => {
                this.currentFilters.section = sectionFilter.value;
                this.updateStatistics();
            });
        }

        if (semesterFilter) {
            semesterFilter.addEventListener('change', () => {
                this.currentFilters.semester = semesterFilter.value;
                this.updateStatistics();
            });
        }

        // أزرار التحديث والتصدير
        const refreshBtn = document.getElementById('refresh-statistics');
        const exportBtn = document.getElementById('export-statistics');
        const exportPdfBtn = document.getElementById('export-statistics-pdf');

        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshStatistics());
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportStatistics());
        }

        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => this.exportToPDF());
        }
    }

    // عرض لوحة المعلومات
    renderDashboard() {
        const filteredData = this.getFilteredData();

        // إخفاء رسالة عدم وجود بيانات
        const noDataElement = document.getElementById('no-statistics-data');
        if (noDataElement) {
            noDataElement.style.display = 'none';
        }

        // التحقق من وجود بيانات
        if (filteredData.length === 0) {
            this.showNoDataMessage();
            return;
        }

        // إظهار الأقسام
        this.showStatisticsSections();

        // عرض المحتوى
        this.renderOverviewCards();
        this.renderGradesDistribution();
        this.renderPerformanceCharts();
        this.renderDetailedTable();
        this.renderTrendAnalysis();

        // تحديث الرسوم البيانية إذا كانت متاحة
        if (typeof chartsManager !== 'undefined' && chartsManager.isInitialized) {
            this.updateCharts();
        }
    }

    // عرض بطاقات النظرة العامة
    renderOverviewCards() {
        const filteredData = this.getFilteredData();
        
        const totalStudents = filteredData.length;
        const passedStudents = filteredData.filter(s => s.status === 'ناجح').length;
        const failedStudents = totalStudents - passedStudents;
        const averageGrade = totalStudents > 0 ? 
            Math.round(filteredData.reduce((sum, s) => sum + s.finalTotal, 0) / totalStudents) : 0;
        const successRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;

        // بطاقة إجمالي الطلاب
        this.updateCard('total-students-card', {
            value: totalStudents,
            label: 'إجمالي الطلاب',
            icon: '👥',
            color: '#667eea'
        });

        // بطاقة الطلاب الناجحين
        this.updateCard('passed-students-card', {
            value: passedStudents,
            label: 'الطلاب الناجحون',
            icon: '✅',
            color: '#28a745'
        });

        // بطاقة الطلاب الراسبين
        this.updateCard('failed-students-card', {
            value: failedStudents,
            label: 'الطلاب الراسبون',
            icon: '❌',
            color: '#dc3545'
        });

        // بطاقة معدل النجاح
        this.updateCard('success-rate-card', {
            value: `${successRate}%`,
            label: 'معدل النجاح',
            icon: '📈',
            color: '#17a2b8'
        });

        // بطاقة المتوسط العام
        this.updateCard('average-grade-card', {
            value: averageGrade,
            label: 'المتوسط العام',
            icon: '📊',
            color: '#fd7e14'
        });

        // بطاقة أعلى درجة
        const highestGrade = totalStudents > 0 ? Math.max(...filteredData.map(s => s.finalTotal)) : 0;
        this.updateCard('highest-grade-card', {
            value: highestGrade,
            label: 'أعلى درجة',
            icon: '🏆',
            color: '#ffc107'
        });
    }

    // تحديث بطاقة إحصائية
    updateCard(cardId, data) {
        const card = document.getElementById(cardId);
        if (card) {
            card.innerHTML = `
                <div class="stat-card-content">
                    <div class="stat-icon" style="color: ${data.color};">${data.icon}</div>
                    <div class="stat-details">
                        <div class="stat-value" style="color: ${data.color};">${data.value}</div>
                        <div class="stat-label">${data.label}</div>
                    </div>
                </div>
            `;
        }
    }

    // عرض توزيع التقديرات
    renderGradesDistribution() {
        const filteredData = this.getFilteredData();
        const distribution = {
            excellent: 0, veryGood: 0, good: 0,
            acceptable: 0, weak: 0, fail: 0
        };

        filteredData.forEach(student => {
            if (student.gradeInfo && student.gradeInfo.gradeKey) {
                distribution[student.gradeInfo.gradeKey]++;
            }
        });

        const container = document.getElementById('grades-distribution-chart');
        if (container) {
            container.innerHTML = this.createGradesDistributionHTML(distribution, filteredData.length);
        }
    }

    // إنشاء HTML توزيع التقديرات
    createGradesDistributionHTML(distribution, total) {
        const grades = [
            { key: 'excellent', name: 'ممتاز', color: '#28a745', icon: '🏆' },
            { key: 'veryGood', name: 'جيد جداً', color: '#17a2b8', icon: '⭐' },
            { key: 'good', name: 'جيد', color: '#007bff', icon: '👍' },
            { key: 'acceptable', name: 'مقبول', color: '#ffc107', icon: '✅' },
            { key: 'weak', name: 'ضعيف', color: '#fd7e14', icon: '⚠️' },
            { key: 'fail', name: 'راسب', color: '#dc3545', icon: '❌' }
        ];

        return `
            <div class="grades-distribution-grid">
                ${grades.map(grade => {
                    const count = distribution[grade.key] || 0;
                    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
                    const width = total > 0 ? (count / total) * 100 : 0;
                    
                    return `
                        <div class="grade-item" style="border-left-color: ${grade.color};">
                            <div class="grade-header">
                                <span class="grade-icon">${grade.icon}</span>
                                <span class="grade-name">${grade.name}</span>
                            </div>
                            <div class="grade-stats">
                                <div class="grade-count">${count}</div>
                                <div class="grade-percentage">${percentage}%</div>
                            </div>
                            <div class="grade-bar">
                                <div class="grade-fill" style="width: ${width}%; background-color: ${grade.color};"></div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // عرض مخططات الأداء
    renderPerformanceCharts() {
        this.renderGradesByClass();
        this.renderPerformanceTrend();
        this.renderSubjectComparison();
    }

    // مخطط اتجاه الأداء
    renderPerformanceTrend() {
        const filteredData = this.getFilteredData();
        const trendData = this.calculatePerformanceTrend(filteredData);

        const container = document.getElementById('performance-trend-chart');
        if (container) {
            container.innerHTML = this.createTrendChartHTML(trendData);
        }
    }

    // حساب اتجاه الأداء
    calculatePerformanceTrend(data) {
        const trend = {
            improving: 0,
            stable: 0,
            declining: 0,
            details: []
        };

        data.forEach(student => {
            const firstSemester = student.firstSemesterTotal;
            const secondSemester = student.secondSemesterTotal;
            const difference = secondSemester - firstSemester;
            const percentageChange = firstSemester > 0 ? Math.round((difference / firstSemester) * 100) : 0;

            let status = 'stable';
            if (difference > 5) {
                status = 'improving';
                trend.improving++;
            } else if (difference < -5) {
                status = 'declining';
                trend.declining++;
            } else {
                trend.stable++;
            }

            trend.details.push({
                name: student.studentName,
                firstSemester,
                secondSemester,
                difference,
                percentageChange,
                status
            });
        });

        return trend;
    }

    // إنشاء HTML مخطط الاتجاه
    createTrendChartHTML(trendData) {
        const total = trendData.improving + trendData.stable + trendData.declining;

        return `
            <div class="trend-summary">
                <div class="trend-cards">
                    <div class="trend-card improving">
                        <div class="trend-icon">📈</div>
                        <div class="trend-value">${trendData.improving}</div>
                        <div class="trend-label">تحسن في الأداء</div>
                        <div class="trend-percentage">${total > 0 ? Math.round((trendData.improving / total) * 100) : 0}%</div>
                    </div>
                    <div class="trend-card stable">
                        <div class="trend-icon">➡️</div>
                        <div class="trend-value">${trendData.stable}</div>
                        <div class="trend-label">أداء مستقر</div>
                        <div class="trend-percentage">${total > 0 ? Math.round((trendData.stable / total) * 100) : 0}%</div>
                    </div>
                    <div class="trend-card declining">
                        <div class="trend-icon">📉</div>
                        <div class="trend-value">${trendData.declining}</div>
                        <div class="trend-label">تراجع في الأداء</div>
                        <div class="trend-percentage">${total > 0 ? Math.round((trendData.declining / total) * 100) : 0}%</div>
                    </div>
                </div>
                <div class="trend-details">
                    <h4>تفاصيل التغيير في الأداء</h4>
                    <div class="trend-list">
                        ${trendData.details
                            .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference))
                            .slice(0, 10)
                            .map(student => `
                                <div class="trend-item ${student.status}">
                                    <span class="student-name">${student.name}</span>
                                    <span class="trend-change">
                                        ${student.difference > 0 ? '+' : ''}${student.difference}
                                        (${student.percentageChange > 0 ? '+' : ''}${student.percentageChange}%)
                                    </span>
                                </div>
                            `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    // مقارنة المواد
    renderSubjectComparison() {
        const container = document.getElementById('subject-comparison-chart');
        if (container) {
            // هذه ميزة مستقبلية عندما يتم دعم مواد متعددة
            container.innerHTML = `
                <div class="coming-soon">
                    <div class="coming-soon-icon">🔄</div>
                    <h4>مقارنة المواد</h4>
                    <p>ستتوفر هذه الميزة قريباً عند إضافة دعم المواد المتعددة</p>
                </div>
            `;
        }
    }

    // عرض تحليل الاتجاهات
    renderTrendAnalysis() {
        const filteredData = this.getFilteredData();
        const analysis = this.generateTrendAnalysis(filteredData);

        const container = document.getElementById('trend-analysis');
        if (container) {
            container.innerHTML = this.createTrendAnalysisHTML(analysis);
        }
    }

    // توليد تحليل الاتجاهات
    generateTrendAnalysis(data) {
        const analysis = {
            strengths: [],
            weaknesses: [],
            recommendations: [],
            insights: []
        };

        // تحليل نقاط القوة
        const excellentStudents = data.filter(s => s.gradeInfo?.gradeKey === 'excellent').length;
        const totalStudents = data.length;

        if (excellentStudents / totalStudents >= 0.2) {
            analysis.strengths.push('نسبة عالية من الطلاب المتفوقين (20% أو أكثر)');
        }

        const passedStudents = data.filter(s => s.status === 'ناجح').length;
        const successRate = totalStudents > 0 ? (passedStudents / totalStudents) * 100 : 0;

        if (successRate >= 85) {
            analysis.strengths.push('معدل نجاح ممتاز (85% أو أكثر)');
        } else if (successRate >= 70) {
            analysis.strengths.push('معدل نجاح جيد (70% أو أكثر)');
        }

        // تحليل نقاط الضعف
        const failedStudents = data.filter(s => s.status === 'راسب').length;
        const failureRate = totalStudents > 0 ? (failedStudents / totalStudents) * 100 : 0;

        if (failureRate >= 20) {
            analysis.weaknesses.push('نسبة رسوب عالية (20% أو أكثر)');
        }

        const weakStudents = data.filter(s => s.gradeInfo?.gradeKey === 'weak').length;
        if (weakStudents / totalStudents >= 0.15) {
            analysis.weaknesses.push('نسبة عالية من الطلاب ذوي الأداء الضعيف');
        }

        // التوصيات
        if (failureRate >= 15) {
            analysis.recommendations.push('تنظيم دروس تقوية للطلاب الراسبين');
            analysis.recommendations.push('مراجعة طرق التدريس والتقييم');
        }

        if (excellentStudents / totalStudents >= 0.15) {
            analysis.recommendations.push('إعداد برامج إثرائية للطلاب المتفوقين');
        }

        if (weakStudents / totalStudents >= 0.1) {
            analysis.recommendations.push('برامج دعم إضافية للطلاب ذوي الأداء الضعيف');
        }

        // رؤى إضافية
        const averageGrade = totalStudents > 0 ?
            data.reduce((sum, s) => sum + s.finalTotal, 0) / totalStudents : 0;

        analysis.insights.push(`المتوسط العام للطلاب: ${Math.round(averageGrade)} درجة`);
        analysis.insights.push(`معدل النجاح الحالي: ${Math.round(successRate)}%`);

        const highPerformers = data.filter(s => s.percentage >= 80).length;
        analysis.insights.push(`عدد الطلاب عالي الأداء (80%+): ${highPerformers} طالب`);

        return analysis;
    }

    // إنشاء HTML تحليل الاتجاهات
    createTrendAnalysisHTML(analysis) {
        return `
            <div class="analysis-sections">
                <div class="analysis-section strengths">
                    <h4><span class="section-icon">💪</span> نقاط القوة</h4>
                    <ul class="analysis-list">
                        ${analysis.strengths.length > 0 ?
                            analysis.strengths.map(item => `<li class="strength-item">${item}</li>`).join('') :
                            '<li class="no-items">لم يتم تحديد نقاط قوة واضحة</li>'
                        }
                    </ul>
                </div>

                <div class="analysis-section weaknesses">
                    <h4><span class="section-icon">⚠️</span> نقاط الضعف</h4>
                    <ul class="analysis-list">
                        ${analysis.weaknesses.length > 0 ?
                            analysis.weaknesses.map(item => `<li class="weakness-item">${item}</li>`).join('') :
                            '<li class="no-items">لم يتم تحديد نقاط ضعف واضحة</li>'
                        }
                    </ul>
                </div>

                <div class="analysis-section recommendations">
                    <h4><span class="section-icon">💡</span> التوصيات</h4>
                    <ul class="analysis-list">
                        ${analysis.recommendations.length > 0 ?
                            analysis.recommendations.map(item => `<li class="recommendation-item">${item}</li>`).join('') :
                            '<li class="no-items">لا توجد توصيات خاصة في الوقت الحالي</li>'
                        }
                    </ul>
                </div>

                <div class="analysis-section insights">
                    <h4><span class="section-icon">📊</span> رؤى إضافية</h4>
                    <ul class="analysis-list">
                        ${analysis.insights.map(item => `<li class="insight-item">${item}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    // ترتيب الجدول
    sortTable(criteria) {
        let sortedData = [...this.getFilteredData()];

        switch (criteria) {
            case 'name':
                sortedData.sort((a, b) => a.studentName.localeCompare(b.studentName, 'ar'));
                break;
            case 'grade':
                sortedData.sort((a, b) => b.finalTotal - a.finalTotal);
                break;
            case 'class':
                sortedData.sort((a, b) => {
                    const classA = `${a.studentGrade}-${a.studentSection}`;
                    const classB = `${b.studentGrade}-${b.studentSection}`;
                    return classA.localeCompare(classB, 'ar');
                });
                break;
        }

        // تحديث الجدول مع البيانات المرتبة
        this.renderSortedTable(sortedData);
    }

    // عرض الجدول المرتب
    renderSortedTable(sortedData) {
        const tbody = document.querySelector('#detailed-statistics-table .statistics-table tbody');
        if (tbody) {
            tbody.innerHTML = sortedData.map((student, index) => `
                <tr class="student-row ${student.status === 'ناجح' ? 'passed' : 'failed'}">
                    <td>${index + 1}</td>
                    <td class="student-name">${student.studentName}</td>
                    <td>${student.studentGrade}</td>
                    <td>${student.studentSection}</td>
                    <td class="grade-cell">${student.firstSemesterTotal}</td>
                    <td class="grade-cell">${student.secondSemesterTotal}</td>
                    <td class="total-cell">${student.finalTotal}</td>
                    <td class="percentage-cell">${student.percentage}%</td>
                    <td class="grade-name-cell">${student.gradeInfo?.gradeName || '-'}</td>
                    <td class="status-cell ${student.status === 'ناجح' ? 'success' : 'fail'}">${student.status}</td>
                </tr>
            `).join('');
        }
    }

    // مخطط الدرجات حسب الصف
    renderGradesByClass() {
        const filteredData = this.getFilteredData();
        const classSummary = {};

        filteredData.forEach(student => {
            const classKey = `${student.studentGrade} - ${student.studentSection}`;
            if (!classSummary[classKey]) {
                classSummary[classKey] = {
                    total: 0,
                    passed: 0,
                    failed: 0,
                    average: 0,
                    grades: []
                };
            }
            
            classSummary[classKey].total++;
            classSummary[classKey].grades.push(student.finalTotal);
            
            if (student.status === 'ناجح') {
                classSummary[classKey].passed++;
            } else {
                classSummary[classKey].failed++;
            }
        });

        // حساب المتوسطات
        Object.keys(classSummary).forEach(classKey => {
            const classData = classSummary[classKey];
            classData.average = classData.grades.length > 0 ? 
                Math.round(classData.grades.reduce((sum, grade) => sum + grade, 0) / classData.grades.length) : 0;
            classData.successRate = classData.total > 0 ? 
                Math.round((classData.passed / classData.total) * 100) : 0;
        });

        const container = document.getElementById('grades-by-class-chart');
        if (container) {
            container.innerHTML = this.createClassSummaryHTML(classSummary);
        }
    }

    // إنشاء HTML ملخص الصفوف
    createClassSummaryHTML(classSummary) {
        return `
            <div class="class-summary-grid">
                ${Object.entries(classSummary).map(([classKey, data]) => `
                    <div class="class-summary-card">
                        <div class="class-header">
                            <h4>${classKey}</h4>
                            <span class="class-total">${data.total} طالب</span>
                        </div>
                        <div class="class-stats">
                            <div class="stat-row">
                                <span class="stat-label">المتوسط:</span>
                                <span class="stat-value">${data.average}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">معدل النجاح:</span>
                                <span class="stat-value">${data.successRate}%</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">الناجحون:</span>
                                <span class="stat-value success">${data.passed}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">الراسبون:</span>
                                <span class="stat-value fail">${data.failed}</span>
                            </div>
                        </div>
                        <div class="success-bar">
                            <div class="success-fill" style="width: ${data.successRate}%;"></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // عرض الجدول المفصل
    renderDetailedTable() {
        const filteredData = this.getFilteredData();
        const container = document.getElementById('detailed-statistics-table');
        
        if (container) {
            container.innerHTML = `
                <div class="table-header">
                    <h3>الإحصائيات المفصلة</h3>
                    <div class="table-controls">
                        <button class="btn btn-sm btn-primary" onclick="statisticsManager.sortTable('name')">ترتيب بالاسم</button>
                        <button class="btn btn-sm btn-success" onclick="statisticsManager.sortTable('grade')">ترتيب بالدرجة</button>
                        <button class="btn btn-sm btn-info" onclick="statisticsManager.sortTable('class')">ترتيب بالصف</button>
                    </div>
                </div>
                <div class="table-wrapper">
                    <table class="statistics-table">
                        <thead>
                            <tr>
                                <th>م</th>
                                <th>اسم الطالب</th>
                                <th>الصف</th>
                                <th>الشعبة</th>
                                <th>الفصل الأول</th>
                                <th>الفصل الثاني</th>
                                <th>المجموع النهائي</th>
                                <th>النسبة المئوية</th>
                                <th>التقدير</th>
                                <th>الحالة</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredData.map((student, index) => `
                                <tr class="student-row ${student.status === 'ناجح' ? 'passed' : 'failed'}">
                                    <td>${index + 1}</td>
                                    <td class="student-name">${student.studentName}</td>
                                    <td>${student.studentGrade}</td>
                                    <td>${student.studentSection}</td>
                                    <td class="grade-cell">${student.firstSemesterTotal}</td>
                                    <td class="grade-cell">${student.secondSemesterTotal}</td>
                                    <td class="total-cell">${student.finalTotal}</td>
                                    <td class="percentage-cell">${student.percentage}%</td>
                                    <td class="grade-name-cell">${student.gradeInfo?.gradeName || '-'}</td>
                                    <td class="status-cell ${student.status === 'ناجح' ? 'success' : 'fail'}">${student.status}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }
    }

    // الحصول على البيانات المفلترة
    getFilteredData() {
        let filtered = [...this.statisticsData];

        if (this.currentFilters.grade) {
            filtered = filtered.filter(s => s.studentGrade === this.currentFilters.grade);
        }

        if (this.currentFilters.section) {
            filtered = filtered.filter(s => s.studentSection === this.currentFilters.section);
        }

        return filtered;
    }

    // تحديث الإحصائيات
    async updateStatistics() {
        try {
            console.log('بدء تحديث الإحصائيات...', this.currentFilters);

            // التحقق من وجود بيانات
            if (!this.statisticsData || this.statisticsData.length === 0) {
                console.log('لا توجد بيانات أساسية، إعادة تحميل...');
                await this.loadStatisticsData();
            }

            // عرض لوحة المعلومات
            this.renderDashboard();

            console.log('تم تحديث الإحصائيات بنجاح');
        } catch (error) {
            console.error('خطأ في تحديث الإحصائيات:', error);
            this.showMessage('خطأ في تحديث الإحصائيات', 'error');
        }
    }

    // تحديث الإحصائيات من قاعدة البيانات
    async refreshStatistics() {
        try {
            this.showMessage('جاري إعادة تحميل البيانات...', 'info');
            await this.loadStatisticsData();
            this.renderDashboard();
            this.showMessage('تم تحديث البيانات بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في إعادة تحميل البيانات:', error);
            this.showMessage('خطأ في إعادة تحميل البيانات', 'error');
        }
    }

    // تصدير الإحصائيات
    exportStatistics() {
        try {
            const filteredData = this.getFilteredData();
            
            if (filteredData.length === 0) {
                this.showMessage('لا توجد بيانات للتصدير', 'warning');
                return;
            }

            // إنشاء CSV
            const headers = [
                'الرقم', 'اسم الطالب', 'الصف', 'الشعبة', 
                'الفصل الأول', 'الفصل الثاني', 'المجموع النهائي', 
                'النسبة المئوية', 'التقدير', 'الحالة'
            ];

            const csvContent = [
                headers.join(','),
                ...filteredData.map((student, index) => [
                    index + 1,
                    `"${student.studentName}"`,
                    `"${student.studentGrade}"`,
                    `"${student.studentSection}"`,
                    student.firstSemesterTotal,
                    student.secondSemesterTotal,
                    student.finalTotal,
                    `${student.percentage}%`,
                    `"${student.gradeInfo?.gradeName || '-'}"`,
                    `"${student.status}"`
                ].join(','))
            ].join('\n');

            // تحميل الملف
            const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            
            const filterInfo = this.getFilterInfo();
            const fileName = `إحصائيات_الطلاب_${filterInfo}_${new Date().toLocaleDateString('ar-SA').replace(/\//g, '-')}.csv`;
            link.setAttribute('download', fileName);
            
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            this.showMessage('تم تصدير الإحصائيات بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير الإحصائيات:', error);
            this.showMessage('خطأ في تصدير الإحصائيات', 'error');
        }
    }

    // الحصول على معلومات الفلتر
    getFilterInfo() {
        const parts = [];
        if (this.currentFilters.grade) parts.push(this.currentFilters.grade);
        if (this.currentFilters.section) parts.push(this.currentFilters.section);
        if (this.currentFilters.semester) parts.push(this.currentFilters.semester);
        return parts.length > 0 ? parts.join('_') : 'جميع_البيانات';
    }

    // حساب المجموع
    calculateTotal(grades) {
        if (!grades || Object.keys(grades).length === 0) return 0;
        return Object.values(grades).reduce((sum, grade) => sum + (parseFloat(grade) || 0), 0);
    }

    // تحديد التقدير
    getGradeInfo(totalGrade, studentGrade, isFinal = false) {
        const maxGrade = this.getMaxGradeForLevel(studentGrade) * (isFinal ? 2 : 1);
        const percentage = maxGrade > 0 ? Math.round((totalGrade / maxGrade) * 100) : 0;
        
        const gradingSystem = {
            excellent: { min: 90, max: 100, name: 'ممتاز', level: 'أ', key: 'excellent' },
            veryGood: { min: 80, max: 89, name: 'جيد جداً', level: 'ب', key: 'veryGood' },
            good: { min: 70, max: 79, name: 'جيد', level: 'ج', key: 'good' },
            acceptable: { min: 60, max: 69, name: 'مقبول', level: 'د', key: 'acceptable' },
            weak: { min: 50, max: 59, name: 'ضعيف', level: 'هـ', key: 'weak' },
            fail: { min: 0, max: 49, name: 'راسب', level: 'و', key: 'fail' }
        };

        for (const [key, grade] of Object.entries(gradingSystem)) {
            if (percentage >= grade.min && percentage <= grade.max) {
                return {
                    gradeName: grade.name,
                    gradeLevel: grade.level,
                    gradeKey: grade.key,
                    percentage: percentage
                };
            }
        }
        
        return { gradeName: 'راسب', gradeLevel: 'F', gradeKey: 'fail', percentage: percentage };
    }

    // الحصول على الحد الأقصى للدرجات
    getMaxGradeForLevel(grade) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };
        
        const gradeNumber = gradeNumbers[grade];
        return (gradeNumber >= 1 && gradeNumber <= 4) ? 50 : 100;
    }

    // تصدير الإحصائيات إلى PDF
    async exportToPDF() {
        try {
            if (typeof exportStatisticsToPDF === 'function') {
                await exportStatisticsToPDF();
            } else {
                this.showMessage('وظيفة تصدير PDF غير متاحة', 'warning');
            }
        } catch (error) {
            console.error('خطأ في تصدير الإحصائيات إلى PDF:', error);
            this.showMessage('خطأ في تصدير الإحصائيات إلى PDF', 'error');
        }
    }

    // إظهار رسالة عدم وجود بيانات
    showNoDataMessage() {
        const noDataElement = document.getElementById('no-statistics-data');
        if (noDataElement) {
            noDataElement.style.display = 'block';
        }

        // إخفاء جميع الأقسام الأخرى
        this.hideStatisticsSections();

        console.log('لا توجد بيانات إحصائية للعرض');
    }

    // إظهار أقسام الإحصائيات
    showStatisticsSections() {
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
    }

    // إخفاء أقسام الإحصائيات
    hideStatisticsSections() {
        const sections = [
            'statistics-overview',
            'grades-distribution-chart',
            'statistics-charts-section'
        ];

        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = 'none';
            }
        });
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

    // تحديث الرسوم البيانية
    updateCharts() {
        if (typeof chartsManager !== 'undefined' && chartsManager.isInitialized) {
            try {
                // إظهار قسم الرسوم البيانية
                const chartsSection = document.getElementById('statistics-charts-section');
                if (chartsSection) {
                    chartsSection.style.display = 'block';
                }

                // تحديث رسم توزيع التقديرات
                this.updateGradesDistributionChart();

                // تحديث رسم مقارنة الشعب
                this.updateSectionsComparisonChart();

                // تحديث رسم تطور الدرجات
                this.updateProgressChart();

                // تحديث رسم الاتجاهات
                this.updateTrendsChart();

            } catch (error) {
                console.error('خطأ في تحديث الرسوم البيانية:', error);
            }
        }
    }

    // تحديث رسم توزيع التقديرات
    updateGradesDistributionChart() {
        const filteredData = this.getFilteredData();
        const distribution = {
            excellent: 0, veryGood: 0, good: 0,
            acceptable: 0, weak: 0, fail: 0
        };

        filteredData.forEach(student => {
            if (student.gradeInfo && student.gradeInfo.gradeKey) {
                distribution[student.gradeInfo.gradeKey]++;
            }
        });

        chartsManager.createGradesDistributionPieChart(
            'grades-pie-chart',
            distribution,
            'توزيع التقديرات'
        );
    }

    // تحديث رسم مقارنة الشعب
    updateSectionsComparisonChart() {
        const filteredData = this.getFilteredData();
        const sectionsData = {};

        filteredData.forEach(student => {
            const section = student.studentSection;
            if (!sectionsData[section]) {
                sectionsData[section] = {
                    students: [],
                    passed: 0,
                    total: 0
                };
            }

            sectionsData[section].students.push(student.finalTotal);
            sectionsData[section].total++;
            if (student.status === 'ناجح') {
                sectionsData[section].passed++;
            }
        });

        // حساب المتوسطات ونسب النجاح
        Object.keys(sectionsData).forEach(section => {
            const data = sectionsData[section];
            data.average = data.students.length > 0 ?
                Math.round(data.students.reduce((sum, grade) => sum + grade, 0) / data.students.length) : 0;
            data.passRate = data.total > 0 ? Math.round((data.passed / data.total) * 100) : 0;
        });

        chartsManager.createSectionsComparisonBarChart(
            'sections-bar-chart',
            sectionsData,
            'مقارنة أداء الشعب'
        );
    }

    // تحديث رسم تطور الدرجات
    updateProgressChart() {
        const filteredData = this.getFilteredData();

        // أخذ عينة من الطلاب لتجنب ازدحام الرسم
        const sampleSize = Math.min(10, filteredData.length);
        const sampleData = filteredData
            .sort((a, b) => b.finalTotal - a.finalTotal)
            .slice(0, sampleSize)
            .map(student => ({
                name: student.studentName,
                firstSemester: student.firstSemesterTotal,
                secondSemester: student.secondSemesterTotal
            }));

        chartsManager.createGradesProgressLineChart(
            'progress-line-chart',
            sampleData,
            'تطور الدرجات عبر الفصول (أفضل 10 طلاب)'
        );
    }

    // تحديث رسم الاتجاهات
    updateTrendsChart() {
        const filteredData = this.getFilteredData();
        const trendData = this.calculatePerformanceTrend(filteredData);

        // إنشاء بيانات للرسم البياني الدائري للاتجاهات
        const trendsDistribution = {
            excellent: trendData.improving,
            veryGood: trendData.stable,
            good: 0,
            acceptable: 0,
            weak: 0,
            fail: trendData.declining
        };

        chartsManager.createGradesDistributionPieChart(
            'trends-chart',
            trendsDistribution,
            'اتجاهات الأداء'
        );
    }
}

// دوال عامة لتحديث الرسوم البيانية
function refreshGradesPieChart() {
    if (statisticsManager && statisticsManager.isInitialized) {
        statisticsManager.updateGradesDistributionChart();
    }
}

function refreshSectionsBarChart() {
    if (statisticsManager && statisticsManager.isInitialized) {
        statisticsManager.updateSectionsComparisonChart();
    }
}

function refreshProgressLineChart() {
    if (statisticsManager && statisticsManager.isInitialized) {
        statisticsManager.updateProgressChart();
    }
}

function refreshTrendsChart() {
    if (statisticsManager && statisticsManager.isInitialized) {
        statisticsManager.updateTrendsChart();
    }
}

// إنشاء مثيل من مدير الإحصائيات
const statisticsManager = new StatisticsManager();

// تصدير الكلاس والمثيل للنطاق العام
window.StatisticsManager = StatisticsManager;
window.statisticsManager = statisticsManager;
