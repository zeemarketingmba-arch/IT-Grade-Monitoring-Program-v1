// واجهة نظام تحليل الأداء المتقدم
class PerformanceAnalysisUI {
    constructor() {
        this.currentAnalysis = null;
        this.selectedStudent = null;
        this.isInitialized = false;
    }

    // تهيئة واجهة تحليل الأداء
    async init() {
        try {
            console.log('بدء تهيئة واجهة تحليل الأداء...');
            this.setupEventListeners();
            await this.loadStudentsList();
            this.isInitialized = true;
            console.log('تم تهيئة واجهة تحليل الأداء بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة واجهة تحليل الأداء:', error);
            throw error;
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // اختيار الطالب للتحليل
        const studentSelect = document.getElementById('analysis-student-select');
        if (studentSelect) {
            studentSelect.addEventListener('change', (e) => {
                this.selectStudent(e.target.value);
            });
        }

        // أزرار التحليل
        const analyzeBtn = document.getElementById('analyze-performance-btn');
        const compareBtn = document.getElementById('compare-benchmarks-btn');
        const predictBtn = document.getElementById('predict-performance-btn');
        const planBtn = document.getElementById('generate-plan-btn');

        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', () => this.analyzePerformance());
        }

        if (compareBtn) {
            compareBtn.addEventListener('click', () => this.compareBenchmarks());
        }

        if (predictBtn) {
            predictBtn.addEventListener('click', () => this.predictPerformance());
        }

        if (planBtn) {
            planBtn.addEventListener('click', () => this.generateImprovementPlan());
        }
    }

    // تحميل قائمة الطلاب
    async loadStudentsList() {
        try {
            const students = await database.getAllStudents();
            const studentSelect = document.getElementById('analysis-student-select');

            if (studentSelect) {
                studentSelect.innerHTML = '<option value="">اختر طالباً للتحليل</option>';

                if (students && students.length > 0) {
                    // تجميع الطلاب حسب الصف والشعبة
                    const groupedStudents = this.groupStudentsByClass(students);

                    Object.keys(groupedStudents).sort().forEach(classKey => {
                        const optgroup = document.createElement('optgroup');
                        optgroup.label = classKey;

                        groupedStudents[classKey].forEach(student => {
                            const option = document.createElement('option');
                            // استخدام id إذا كان متاحاً، وإلا استخدام studentName كمعرف مؤقت
                            option.value = student.id || student.studentName;
                            option.textContent = student.studentName;
                            option.setAttribute('data-student-id', student.id || '');
                            option.setAttribute('data-student-name', student.studentName || '');
                            option.setAttribute('data-student-grade', student.studentGrade || '');
                            option.setAttribute('data-student-section', student.studentSection || '');
                            optgroup.appendChild(option);
                        });

                        studentSelect.appendChild(optgroup);
                    });
                } else {
                    // إضافة رسالة عدم وجود طلاب
                    const option = document.createElement('option');
                    option.value = '';
                    option.textContent = 'لا توجد بيانات طلاب';
                    option.disabled = true;
                    studentSelect.appendChild(option);
                }
            }
        } catch (error) {
            console.error('خطأ في تحميل قائمة الطلاب:', error);
            this.showMessage('خطأ في تحميل قائمة الطلاب: ' + error.message, 'error');
        }
    }

    // تجميع الطلاب حسب الصف والشعبة
    groupStudentsByClass(students) {
        const grouped = {};
        
        students.forEach(student => {
            const classKey = `${student.studentGrade} - ${student.studentSection}`;
            if (!grouped[classKey]) {
                grouped[classKey] = [];
            }
            grouped[classKey].push(student);
        });
        
        // ترتيب الطلاب داخل كل مجموعة
        Object.keys(grouped).forEach(key => {
            grouped[key].sort((a, b) => a.studentName.localeCompare(b.studentName, 'ar'));
        });
        
        return grouped;
    }

    // اختيار طالب للتحليل
    async selectStudent(studentId) {
        try {
            if (!studentId) {
                this.selectedStudent = null;
                this.clearAnalysisDisplay();
                return;
            }

            // محاولة الحصول على الطالب بواسطة ID أولاً
            let student = null;

            // إذا كان studentId رقماً، جرب البحث بواسطة ID
            if (!isNaN(studentId)) {
                student = await database.getStudentById(parseInt(studentId));
            }

            // إذا لم نجد الطالب، جرب البحث بواسطة الاسم
            if (!student) {
                const allStudents = await database.getAllStudents();
                student = allStudents.find(s =>
                    s.studentName === studentId ||
                    s.id === parseInt(studentId) ||
                    s.id === studentId
                );
            }

            if (student) {
                this.selectedStudent = student;
                this.displayStudentInfo();
                this.enableAnalysisButtons();
                console.log('تم اختيار الطالب:', student.studentName);
            } else {
                this.showMessage('لم يتم العثور على بيانات الطالب', 'warning');
                this.selectedStudent = null;
                this.clearAnalysisDisplay();
            }
        } catch (error) {
            console.error('خطأ في اختيار الطالب:', error);
            this.showMessage('خطأ في اختيار الطالب: ' + error.message, 'error');
            this.selectedStudent = null;
            this.clearAnalysisDisplay();
        }
    }

    // عرض معلومات الطالب
    displayStudentInfo() {
        const infoContainer = document.getElementById('student-info-display');
        if (infoContainer && this.selectedStudent) {
            const student = this.selectedStudent;
            infoContainer.innerHTML = `
                <div class="student-info-card">
                    <div class="student-avatar">👤</div>
                    <div class="student-details">
                        <h4>${student.studentName || 'غير محدد'}</h4>
                        <p><strong>الصف:</strong> ${student.studentGrade || 'غير محدد'}</p>
                        <p><strong>الشعبة:</strong> ${student.studentSection || 'غير محدد'}</p>
                        <p><strong>المعرف:</strong> ${student.id || 'غير محدد'}</p>
                        ${student.createdAt ? `<p><strong>تاريخ الإضافة:</strong> ${new Date(student.createdAt).toLocaleDateString('ar-SA')}</p>` : ''}
                    </div>
                </div>
            `;
            infoContainer.style.display = 'block';
        }
    }

    // تفعيل أزرار التحليل
    enableAnalysisButtons() {
        const buttons = [
            'analyze-performance-btn',
            'compare-benchmarks-btn',
            'predict-performance-btn',
            'generate-plan-btn'
        ];

        buttons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.disabled = false;
            }
        });
    }

    // تحليل الأداء
    async analyzePerformance() {
        try {
            if (!this.selectedStudent) {
                this.showMessage('يرجى اختيار طالب أولاً', 'warning');
                return;
            }

            this.showLoadingState('جاري تحليل الأداء...');

            const analysis = await performanceAnalysisManager.analyzeStudentPerformance(this.selectedStudent.id);
            this.currentAnalysis = analysis;

            this.displayAnalysisResults(analysis);
            this.hideLoadingState();

        } catch (error) {
            console.error('خطأ في تحليل الأداء:', error);
            this.showMessage('خطأ في تحليل الأداء: ' + error.message, 'error');
            this.hideLoadingState();
        }
    }

    // عرض نتائج التحليل
    displayAnalysisResults(analysis) {
        const resultsContainer = document.getElementById('analysis-results');
        if (!resultsContainer) return;

        // إضافة تحذير إذا لم توجد درجات
        const noGradesWarning = !analysis.hasGrades ? `
            <div class="analysis-warning">
                <div class="warning-icon">⚠️</div>
                <div class="warning-content">
                    <h5>تنبيه: لا توجد درجات للطالب</h5>
                    <p>لم يتم العثور على درجات لهذا الطالب. التحليل سيكون محدوداً ولن يتضمن مقارنات دقيقة أو تنبؤات موثوقة.</p>
                    <p><strong>يُنصح بإدخال درجات الطالب أولاً للحصول على تحليل شامل ودقيق.</strong></p>
                </div>
            </div>
        ` : '';

        resultsContainer.innerHTML = `
            <div class="analysis-results-container">
                ${noGradesWarning}
                ${this.generateWeaknessAnalysisHTML(analysis.weaknessAnalysis)}
                ${this.generateStrengthsAnalysisHTML(analysis.strengthsAnalysis)}
                ${this.generateRiskAssessmentHTML(analysis.riskAssessment)}
                ${this.generateRecommendationsHTML(analysis.recommendations)}
            </div>
        `;

        resultsContainer.style.display = 'block';
    }

    // إنشاء HTML تحليل نقاط الضعف
    generateWeaknessAnalysisHTML(weaknessAnalysis) {
        if (!weaknessAnalysis) {
            return `
                <div class="analysis-section weakness-section">
                    <h4>🎯 تحليل نقاط الضعف</h4>
                    <div class="no-weaknesses">
                        <div class="info-icon">ℹ️</div>
                        <p>لا توجد بيانات للتحليل</p>
                    </div>
                </div>
            `;
        }

        // حالة عدم وجود درجات
        if (weaknessAnalysis.message) {
            return `
                <div class="analysis-section weakness-section">
                    <h4>🎯 تحليل نقاط الضعف</h4>
                    <div class="no-weaknesses">
                        <div class="info-icon">📝</div>
                        <p>${weaknessAnalysis.message}</p>
                        <p><small>يرجى إدخال درجات الطالب أولاً لإجراء التحليل</small></p>
                    </div>
                </div>
            `;
        }

        // حالة عدم وجود نقاط ضعف
        if (weaknessAnalysis.count === 0) {
            return `
                <div class="analysis-section weakness-section">
                    <h4>🎯 تحليل نقاط الضعف</h4>
                    <div class="no-weaknesses">
                        <div class="success-icon">✅</div>
                        <p>ممتاز! لا توجد نقاط ضعف واضحة في الأداء</p>
                    </div>
                </div>
            `;
        }

        return `
            <div class="analysis-section weakness-section">
                <h4>🎯 تحليل نقاط الضعف (${weaknessAnalysis.count})</h4>
                <div class="weakness-summary">
                    <div class="weakness-score">
                        <span class="score-label">نقاط الضعف الإجمالي:</span>
                        <span class="score-value ${this.getScoreClass(weaknessAnalysis.overallWeaknessScore)}">${weaknessAnalysis.overallWeaknessScore}%</span>
                    </div>
                </div>
                <div class="weakness-items">
                    ${weaknessAnalysis.items.map(weakness => `
                        <div class="weakness-item ${weakness.severity}">
                            <div class="weakness-header">
                                <span class="weakness-subject">${weakness.subjectName}</span>
                                <span class="weakness-percentage">${weakness.percentage}%</span>
                                <span class="weakness-severity ${weakness.severity}">${this.getSeverityLabel(weakness.severity)}</span>
                            </div>
                            <div class="weakness-details">
                                <div class="weakness-grade">
                                    <span>الدرجة الحالية: ${weakness.currentGrade}/${weakness.maxGrade}</span>
                                    <span class="trend ${weakness.trend >= 0 ? 'positive' : 'negative'}">
                                        الاتجاه: ${weakness.trend >= 0 ? '+' : ''}${Math.round(weakness.trend)}%
                                    </span>
                                </div>
                                <div class="weakness-recommendations">
                                    <strong>التوصيات:</strong>
                                    <ul>
                                        ${weakness.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                ${weaknessAnalysis.priorityAreas.length > 0 ? `
                    <div class="priority-areas">
                        <h5>🔥 المجالات ذات الأولوية:</h5>
                        <div class="priority-list">
                            ${weaknessAnalysis.priorityAreas.map((area, index) => `
                                <div class="priority-item">
                                    <span class="priority-number">${index + 1}</span>
                                    <span class="priority-subject">${area.subjectName}</span>
                                    <span class="priority-percentage">${area.percentage}%</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // إنشاء HTML تحليل نقاط القوة
    generateStrengthsAnalysisHTML(strengthsAnalysis) {
        if (!strengthsAnalysis || strengthsAnalysis.count === 0) {
            return `
                <div class="analysis-section strengths-section">
                    <h4>💪 تحليل نقاط القوة</h4>
                    <div class="no-strengths">
                        <div class="info-icon">ℹ️</div>
                        <p>لم يتم تحديد نقاط قوة واضحة. يمكن تطوير الأداء في جميع المجالات.</p>
                    </div>
                </div>
            `;
        }

        return `
            <div class="analysis-section strengths-section">
                <h4>💪 تحليل نقاط القوة (${strengthsAnalysis.count})</h4>
                <div class="strengths-summary">
                    <div class="strength-score">
                        <span class="score-label">نقاط القوة الإجمالي:</span>
                        <span class="score-value excellent">${strengthsAnalysis.overallStrengthScore}%</span>
                    </div>
                </div>
                <div class="strengths-items">
                    ${strengthsAnalysis.items.map(strength => `
                        <div class="strength-item ${strength.level}">
                            <div class="strength-header">
                                <span class="strength-subject">${strength.subjectName}</span>
                                <span class="strength-percentage">${strength.percentage}%</span>
                                <span class="strength-level ${strength.level}">${this.getStrengthLevelLabel(strength.level)}</span>
                            </div>
                            <div class="strength-details">
                                <div class="strength-grade">
                                    <span>الدرجة: ${strength.currentGrade}/${strength.maxGrade}</span>
                                    <span class="trend ${strength.trend >= 0 ? 'positive' : 'negative'}">
                                        الاتجاه: ${strength.trend >= 0 ? '+' : ''}${Math.round(strength.trend)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                ${strengthsAnalysis.topStrengths.length > 0 ? `
                    <div class="top-strengths">
                        <h5>🏆 أفضل نقاط القوة:</h5>
                        <div class="top-strengths-list">
                            ${strengthsAnalysis.topStrengths.map((strength, index) => `
                                <div class="top-strength-item">
                                    <span class="strength-rank">${index + 1}</span>
                                    <span class="strength-subject">${strength.subjectName}</span>
                                    <span class="strength-percentage">${strength.percentage}%</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // إنشاء HTML تقييم المخاطر
    generateRiskAssessmentHTML(riskAssessment) {
        if (!riskAssessment || riskAssessment.totalRisks === 0) {
            return `
                <div class="analysis-section risk-section">
                    <h4>⚠️ تقييم المخاطر</h4>
                    <div class="no-risks">
                        <div class="success-icon">✅</div>
                        <p>ممتاز! لا توجد مخاطر واضحة على الأداء الأكاديمي</p>
                    </div>
                </div>
            `;
        }

        return `
            <div class="analysis-section risk-section">
                <h4>⚠️ تقييم المخاطر</h4>
                <div class="risk-summary">
                    <div class="risk-stats">
                        <div class="risk-stat">
                            <span class="stat-label">إجمالي المخاطر:</span>
                            <span class="stat-value">${riskAssessment.totalRisks}</span>
                        </div>
                        <div class="risk-stat high-risk">
                            <span class="stat-label">عالية الخطورة:</span>
                            <span class="stat-value">${riskAssessment.highRiskCount}</span>
                        </div>
                        <div class="risk-stat">
                            <span class="stat-label">مستوى المخاطر الإجمالي:</span>
                            <span class="stat-value ${riskAssessment.overallRiskLevel}">${this.getRiskLevelLabel(riskAssessment.overallRiskLevel)}</span>
                        </div>
                    </div>
                </div>
                <div class="risks-list">
                    ${riskAssessment.risks.map(risk => `
                        <div class="risk-item ${risk.level}">
                            <div class="risk-header">
                                <span class="risk-type">${this.getRiskTypeLabel(risk.type)}</span>
                                <span class="risk-level ${risk.level}">${this.getRiskLevelLabel(risk.level)}</span>
                                <span class="risk-probability">${Math.round(risk.probability)}% احتمالية</span>
                            </div>
                            <div class="risk-description">${risk.description}</div>
                            <div class="risk-interventions">
                                <strong>التدخلات المقترحة:</strong>
                                <ul>
                                    ${risk.interventions.map(intervention => `<li>${intervention}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // إنشاء HTML التوصيات
    generateRecommendationsHTML(recommendations) {
        if (!recommendations || recommendations.length === 0) {
            return '<div class="analysis-section"><h4>💡 التوصيات</h4><p>لا توجد توصيات متاحة</p></div>';
        }

        return `
            <div class="analysis-section recommendations-section">
                <h4>💡 التوصيات</h4>
                <div class="recommendations-container">
                    ${recommendations.map(rec => `
                        <div class="recommendation-group">
                            <h5 class="recommendation-title">${rec.title}</h5>
                            <ul class="recommendation-items">
                                ${rec.items.map(item => `<li>${item}</li>`).join('')}
                            </ul>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // مقارنة مع المعايير
    async compareBenchmarks() {
        try {
            if (!this.currentAnalysis) {
                this.showMessage('يرجى تحليل الأداء أولاً', 'warning');
                return;
            }

            this.displayBenchmarkComparison(this.currentAnalysis.benchmarkComparison);
        } catch (error) {
            console.error('خطأ في مقارنة المعايير:', error);
            this.showMessage('خطأ في مقارنة المعايير', 'error');
        }
    }

    // عرض مقارنة المعايير
    displayBenchmarkComparison(comparison) {
        const container = document.getElementById('benchmark-comparison');
        if (!container || !comparison) return;

        container.innerHTML = `
            <div class="benchmark-comparison-container">
                <h4>📊 مقارنة مع المعايير</h4>
                <div class="comparison-cards">
                    <div class="comparison-card student-performance">
                        <div class="card-header">أداء الطالب</div>
                        <div class="card-value">${comparison.studentPerformance}%</div>
                        <div class="card-label">النسبة الإجمالية</div>
                    </div>
                    <div class="comparison-card national">
                        <div class="card-header">المقارنة الوطنية</div>
                        <div class="card-value">${comparison.nationalComparison.level}</div>
                        <div class="card-label">${comparison.nationalComparison.comparison}</div>
                    </div>
                    <div class="comparison-card school">
                        <div class="card-header">مقارنة المدرسة</div>
                        <div class="card-value">${comparison.schoolComparison.percentile}%</div>
                        <div class="card-label">${comparison.schoolComparison.comparison}</div>
                    </div>
                    <div class="comparison-card international">
                        <div class="card-header">المقارنة الدولية</div>
                        <div class="card-value">${comparison.internationalComparison.level}</div>
                        <div class="card-label">${comparison.internationalComparison.comparison}</div>
                    </div>
                </div>
                <div class="performance-level">
                    <h5>مستوى الأداء: <span class="level-badge ${comparison.performanceLevel}">${comparison.performanceLevel}</span></h5>
                    <p>الترتيب المئوي: ${comparison.percentileRank}%</p>
                </div>
            </div>
        `;

        container.style.display = 'block';
    }

    // التنبؤ بالأداء
    async predictPerformance() {
        try {
            if (!this.currentAnalysis) {
                this.showMessage('يرجى تحليل الأداء أولاً', 'warning');
                return;
            }

            this.displayPerformancePrediction(this.currentAnalysis.performancePrediction);
        } catch (error) {
            console.error('خطأ في التنبؤ بالأداء:', error);
            this.showMessage('خطأ في التنبؤ بالأداء', 'error');
        }
    }

    // عرض التنبؤ بالأداء
    displayPerformancePrediction(prediction) {
        const container = document.getElementById('performance-prediction');
        if (!container || !prediction) return;

        if (prediction.error) {
            container.innerHTML = `
                <div class="prediction-error">
                    <h4>🔮 التنبؤ بالأداء المستقبلي</h4>
                    <p class="error-message">${prediction.error}</p>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="prediction-container">
                    <h4>🔮 التنبؤ بالأداء المستقبلي</h4>
                    <div class="prediction-cards">
                        <div class="prediction-card next-semester">
                            <div class="card-icon">📅</div>
                            <div class="card-content">
                                <div class="card-value">${prediction.nextSemesterPrediction}</div>
                                <div class="card-label">الفصل القادم (متوقع)</div>
                            </div>
                        </div>
                        <div class="prediction-card year-end">
                            <div class="card-icon">🎯</div>
                            <div class="card-content">
                                <div class="card-value">${prediction.yearEndPrediction}</div>
                                <div class="card-label">نهاية العام (متوقع)</div>
                            </div>
                        </div>
                        <div class="prediction-card confidence">
                            <div class="card-icon">📈</div>
                            <div class="card-content">
                                <div class="card-value">${prediction.confidenceLevel}%</div>
                                <div class="card-label">مستوى الثقة</div>
                            </div>
                        </div>
                    </div>
                    <div class="prediction-details">
                        <div class="risk-factors">
                            <h5>⚠️ عوامل المخاطر:</h5>
                            <ul>
                                ${prediction.riskFactors.map(risk => `<li>${risk}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="improvement-potential">
                            <h5>🚀 إمكانية التحسن:</h5>
                            <p>${prediction.improvementPotential}</p>
                        </div>
                        <div class="recommended-actions">
                            <h5>🎯 الإجراءات المقترحة:</h5>
                            <ul>
                                ${prediction.recommendedActions.map(action => `<li>${action}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }

        container.style.display = 'block';
    }

    // إنشاء خطة التحسين
    async generateImprovementPlan() {
        try {
            if (!this.currentAnalysis) {
                this.showMessage('يرجى تحليل الأداء أولاً', 'warning');
                return;
            }

            this.displayImprovementPlan(this.currentAnalysis.improvementPlan);
        } catch (error) {
            console.error('خطأ في إنشاء خطة التحسين:', error);
            this.showMessage('خطأ في إنشاء خطة التحسين', 'error');
        }
    }

    // عرض خطة التحسين
    displayImprovementPlan(plan) {
        const container = document.getElementById('improvement-plan');
        if (!container || !plan) return;

        container.innerHTML = `
            <div class="improvement-plan-container">
                <h4>📋 خطة التحسين المخصصة</h4>
                <div class="plan-overview">
                    <div class="plan-duration">
                        <strong>مدة الخطة:</strong> ${plan.duration}
                    </div>
                </div>
                
                <div class="plan-goals">
                    <h5>🎯 الأهداف:</h5>
                    <div class="goals-list">
                        ${plan.goals.map(goal => `
                            <div class="goal-item priority-${goal.priority}">
                                <div class="goal-header">
                                    <span class="goal-subject">${goal.subject}</span>
                                    <span class="goal-priority">أولوية ${goal.priority}</span>
                                </div>
                                <div class="goal-progress">
                                    <span class="current-level">${goal.currentLevel}%</span>
                                    <div class="progress-arrow">→</div>
                                    <span class="target-level">${goal.targetLevel}%</span>
                                </div>
                                <div class="goal-timeframe">${goal.timeframe}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="plan-strategies">
                    <h5>💡 الاستراتيجيات:</h5>
                    <div class="strategies-list">
                        ${plan.strategies.map(strategy => `
                            <div class="strategy-item">
                                <div class="strategy-subject">${strategy.subject}</div>
                                <div class="strategy-description">${strategy.strategy}</div>
                                <div class="strategy-timeframe">${strategy.timeframe}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="plan-timeline">
                    <h5>📅 الجدول الزمني:</h5>
                    <div class="timeline-list">
                        ${plan.timeline.map(item => `
                            <div class="timeline-item">
                                <div class="timeline-goal">${item.goal}</div>
                                <div class="timeline-duration">الأسبوع ${item.startWeek} - ${item.endWeek}</div>
                                <div class="timeline-milestones">
                                    ${item.milestones.map(milestone => `
                                        <div class="milestone">
                                            <span class="milestone-week">أسبوع ${milestone.week}:</span>
                                            <span class="milestone-task">${milestone.task}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="plan-resources">
                    <h5>📚 الموارد المقترحة:</h5>
                    <div class="resources-list">
                        ${plan.resources.map(resource => `
                            <div class="resource-item">
                                <div class="resource-subject">${resource.subject}</div>
                                <ul class="resource-list">
                                    ${resource.resources.map(res => `<li>${res}</li>`).join('')}
                                </ul>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="plan-assessment">
                    <h5>📊 طرق التقييم:</h5>
                    <ul class="assessment-methods">
                        ${plan.assessmentMethods.map(method => `<li>${method}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;

        container.style.display = 'block';
    }

    // دوال مساعدة للتسميات
    getSeverityLabel(severity) {
        const labels = {
            critical: 'حرج',
            high: 'عالي',
            medium: 'متوسط',
            low: 'منخفض'
        };
        return labels[severity] || severity;
    }

    getStrengthLevelLabel(level) {
        const labels = {
            exceptional: 'استثنائي',
            excellent: 'ممتاز',
            good: 'جيد',
            average: 'متوسط'
        };
        return labels[level] || level;
    }

    getRiskTypeLabel(type) {
        const labels = {
            failure_risk: 'خطر الرسوب',
            decline_risk: 'خطر التراجع',
            performance_risk: 'خطر الأداء'
        };
        return labels[type] || type;
    }

    getRiskLevelLabel(level) {
        const labels = {
            high: 'عالي',
            medium: 'متوسط',
            low: 'منخفض',
            minimal: 'ضئيل'
        };
        return labels[level] || level;
    }

    getScoreClass(score) {
        if (score >= 80) return 'excellent';
        if (score >= 60) return 'good';
        if (score >= 40) return 'average';
        return 'poor';
    }

    // إظهار حالة التحميل
    showLoadingState(message) {
        const loadingContainer = document.getElementById('analysis-loading');
        if (loadingContainer) {
            loadingContainer.innerHTML = `
                <div class="loading-spinner">
                    <div class="spinner"></div>
                    <p>${message}</p>
                </div>
            `;
            loadingContainer.style.display = 'block';
        }
    }

    // إخفاء حالة التحميل
    hideLoadingState() {
        const loadingContainer = document.getElementById('analysis-loading');
        if (loadingContainer) {
            loadingContainer.style.display = 'none';
        }
    }

    // مسح عرض التحليل
    clearAnalysisDisplay() {
        const containers = [
            'student-info-display',
            'analysis-results',
            'benchmark-comparison',
            'performance-prediction',
            'improvement-plan'
        ];

        containers.forEach(containerId => {
            const container = document.getElementById(containerId);
            if (container) {
                container.style.display = 'none';
                container.innerHTML = '';
            }
        });

        // تعطيل أزرار التحليل
        const buttons = [
            'analyze-performance-btn',
            'compare-benchmarks-btn',
            'predict-performance-btn',
            'generate-plan-btn'
        ];

        buttons.forEach(btnId => {
            const btn = document.getElementById(btnId);
            if (btn) {
                btn.disabled = true;
            }
        });
    }

    // عرض رسالة
    showMessage(message, type = 'info') {
        if (typeof showMessage === 'function') {
            showMessage(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// إنشاء مثيل واجهة تحليل الأداء
const performanceAnalysisUI = new PerformanceAnalysisUI();

// دوال عامة للاستخدام
function initPerformanceAnalysisUI() {
    return performanceAnalysisUI.init();
}

// تصدير واجهة تحليل الأداء للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceAnalysisUI;
}
