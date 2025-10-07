// نظام تحليل الأداء المتقدم مع الذكاء الاصطناعي
class PerformanceAnalysisManager {
    constructor() {
        this.analysisData = {};
        this.benchmarks = {};
        this.aiModels = {};
        this.weaknessPatterns = {};
        this.improvementPlans = {};
        this.isInitialized = false;
        
        // معايير الأداء الوطنية والدولية
        this.nationalBenchmarks = {
            elementary: {
                excellent: 90, veryGood: 80, good: 70, acceptable: 60, weak: 50
            },
            intermediate: {
                excellent: 85, veryGood: 75, good: 65, acceptable: 55, weak: 45
            },
            secondary: {
                excellent: 80, veryGood: 70, good: 60, acceptable: 50, weak: 40
            }
        };
        
        // معايير دولية (PISA, TIMSS, etc.)
        this.internationalBenchmarks = {
            mathematics: { advanced: 625, high: 550, intermediate: 475, low: 400 },
            science: { advanced: 625, high: 550, intermediate: 475, low: 400 },
            reading: { advanced: 625, high: 550, intermediate: 475, low: 400 }
        };
    }

    // تهيئة نظام تحليل الأداء
    async init() {
        try {
            console.log('بدء تهيئة نظام تحليل الأداء المتقدم...');
            await this.loadBenchmarks();
            await this.initializeAIModels();
            this.setupEventListeners();
            this.isInitialized = true;
            console.log('تم تهيئة نظام تحليل الأداء بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة نظام تحليل الأداء:', error);
            throw error;
        }
    }

    // تحميل المعايير المرجعية
    async loadBenchmarks() {
        try {
            // تحميل المعايير المحفوظة أو استخدام الافتراضية
            const savedBenchmarks = localStorage.getItem('performanceBenchmarks');
            if (savedBenchmarks) {
                this.benchmarks = JSON.parse(savedBenchmarks);
            } else {
                this.benchmarks = {
                    national: this.nationalBenchmarks,
                    international: this.internationalBenchmarks,
                    school: await this.calculateSchoolBenchmarks()
                };
                this.saveBenchmarks();
            }
        } catch (error) {
            console.error('خطأ في تحميل المعايير:', error);
        }
    }

    // حفظ المعايير
    async saveBenchmarks() {
        try {
            localStorage.setItem('performanceBenchmarks', JSON.stringify(this.benchmarks));
        } catch (error) {
            console.error('خطأ في حفظ المعايير:', error);
        }
    }

    // تهيئة نماذج الذكاء الاصطناعي
    async initializeAIModels() {
        try {
            // نموذج التنبؤ بالأداء
            this.aiModels.performancePrediction = new PerformancePredictionModel();
            
            // نموذج تحليل نقاط الضعف
            this.aiModels.weaknessAnalysis = new WeaknessAnalysisModel();
            
            // نموذج اقتراح الخطط العلاجية
            this.aiModels.remedialPlanning = new RemedialPlanningModel();
            
            // تدريب النماذج على البيانات الموجودة
            await this.trainModels();
        } catch (error) {
            console.error('خطأ في تهيئة نماذج الذكاء الاصطناعي:', error);
        }
    }

    // تدريب نماذج الذكاء الاصطناعي
    async trainModels() {
        try {
            const students = await database.getAllStudents();
            const trainingData = [];

            for (const student of students) {
                const studentData = await this.collectStudentData(student);
                if (studentData) {
                    trainingData.push(studentData);
                }
            }

            // تدريب النماذج
            if (trainingData.length > 0) {
                await this.aiModels.performancePrediction.train(trainingData);
                await this.aiModels.weaknessAnalysis.train(trainingData);
                await this.aiModels.remedialPlanning.train(trainingData);
            }
        } catch (error) {
            console.error('خطأ في تدريب النماذج:', error);
        }
    }

    // جمع بيانات الطالب للتحليل
    async collectStudentData(student) {
        try {
            if (!student || !student.id) {
                console.warn('بيانات الطالب غير صحيحة:', student);
                return null;
            }

            // محاولة الحصول على الدرجات مع معالجة الأخطاء
            let firstSemesterGrades = {};
            let secondSemesterGrades = {};

            try {
                firstSemesterGrades = await database.getStudentGrades(
                    student.id, student.studentGrade, student.studentSection, 'الأول'
                ) || {};
            } catch (error) {
                console.warn('لا توجد درجات للفصل الأول للطالب:', student.studentName);
                firstSemesterGrades = {};
            }

            try {
                secondSemesterGrades = await database.getStudentGrades(
                    student.id, student.studentGrade, student.studentSection, 'الثاني'
                ) || {};
            } catch (error) {
                console.warn('لا توجد درجات للفصل الثاني للطالب:', student.studentName);
                secondSemesterGrades = {};
            }

            // إنشاء درجات افتراضية إذا لم توجد درجات
            const defaultGrades = {
                homework: 0,
                participation: 0,
                quiz: 0,
                midterm: 0,
                final: 0
            };

            firstSemesterGrades = { ...defaultGrades, ...firstSemesterGrades };
            secondSemesterGrades = { ...defaultGrades, ...secondSemesterGrades };

            return {
                studentId: student.id,
                studentInfo: student,
                firstSemester: firstSemesterGrades,
                secondSemester: secondSemesterGrades,
                totalGrades: this.calculateTotalGrades(firstSemesterGrades, secondSemesterGrades),
                trends: this.calculateTrends(firstSemesterGrades, secondSemesterGrades),
                timestamp: new Date(),
                hasGrades: this.hasValidGrades(firstSemesterGrades, secondSemesterGrades)
            };
        } catch (error) {
            console.error('خطأ في جمع بيانات الطالب:', error);
            return null;
        }
    }

    // فحص وجود درجات صحيحة
    hasValidGrades(firstSemester, secondSemester) {
        const subjects = ['homework', 'participation', 'quiz', 'midterm', 'final'];

        // فحص إذا كان هناك أي درجة أكبر من 0
        for (const subject of subjects) {
            if ((firstSemester[subject] || 0) > 0 || (secondSemester[subject] || 0) > 0) {
                return true;
            }
        }

        return false;
    }

    // حساب إجمالي الدرجات
    calculateTotalGrades(firstSemester, secondSemester) {
        const subjects = ['homework', 'participation', 'quiz', 'midterm', 'final'];
        const totals = {};

        subjects.forEach(subject => {
            const first = parseFloat(firstSemester[subject]) || 0;
            const second = parseFloat(secondSemester[subject]) || 0;
            totals[subject] = first + second;
        });

        totals.overall = Object.values(totals).reduce((sum, grade) => sum + grade, 0);
        return totals;
    }

    // حساب الاتجاهات
    calculateTrends(firstSemester, secondSemester) {
        const subjects = ['homework', 'participation', 'quiz', 'midterm', 'final'];
        const trends = {};

        subjects.forEach(subject => {
            const first = parseFloat(firstSemester[subject]) || 0;
            const second = parseFloat(secondSemester[subject]) || 0;
            
            if (first > 0) {
                trends[subject] = ((second - first) / first) * 100;
            } else {
                trends[subject] = second > 0 ? 100 : 0;
            }
        });

        return trends;
    }

    // تحليل شامل لأداء الطالب
    async analyzeStudentPerformance(studentId) {
        try {
            const student = await database.getStudentById(studentId);
            if (!student) {
                throw new Error('الطالب غير موجود');
            }

            const studentData = await this.collectStudentData(student);
            if (!studentData) {
                throw new Error('لا توجد بيانات كافية للتحليل');
            }

            // فحص إذا كان الطالب لديه درجات
            const hasGrades = studentData.hasGrades;

            const analysis = {
                studentInfo: student,
                hasGrades: hasGrades,
                dataQuality: hasGrades ? 'جيد' : 'لا توجد درجات',
                weaknessAnalysis: await this.analyzeWeaknesses(studentData),
                strengthsAnalysis: await this.analyzeStrengths(studentData),
                benchmarkComparison: hasGrades ? await this.compareToBenchmarks(studentData) : this.getNoGradesComparison(),
                performancePrediction: hasGrades ? await this.predictFuturePerformance(studentData) : this.getNoGradesPrediction(),
                improvementPlan: await this.generateImprovementPlan(studentData),
                riskAssessment: await this.assessRisks(studentData),
                recommendations: await this.generateRecommendations(studentData)
            };

            // حفظ التحليل
            this.analysisData[studentId] = analysis;
            await this.saveAnalysisData();

            return analysis;
        } catch (error) {
            console.error('خطأ في تحليل أداء الطالب:', error);
            throw error;
        }
    }

    // مقارنة افتراضية للطلاب بدون درجات
    getNoGradesComparison() {
        return {
            studentPerformance: 0,
            nationalComparison: { level: 'غير محدد', comparison: 'لا توجد درجات للمقارنة', percentile: 0 },
            schoolComparison: { comparison: 'لا توجد درجات للمقارنة', percentile: 0 },
            internationalComparison: { level: 'غير محدد', comparison: 'لا توجد درجات للمقارنة', score: 0 },
            percentileRank: 0,
            performanceLevel: 'غير محدد'
        };
    }

    // تنبؤ افتراضي للطلاب بدون درجات
    getNoGradesPrediction() {
        return {
            nextSemester: 0,
            yearEnd: 0,
            confidence: 0,
            risks: ['لا توجد درجات للتحليل'],
            potential: 'غير محدد - يحتاج إدخال درجات',
            actions: ['إدخال درجات الطالب أولاً', 'بدء عملية التقييم']
        };
    }

    // تحليل نقاط الضعف
    async analyzeWeaknesses(studentData) {
        try {
            const weaknesses = [];
            const subjects = ['homework', 'participation', 'quiz', 'midterm', 'final'];

            // فحص إذا كان الطالب لديه درجات
            if (!studentData.hasGrades) {
                return {
                    count: 0,
                    items: [],
                    overallWeaknessScore: 0,
                    priorityAreas: [],
                    message: 'لا توجد درجات للطالب لتحليل نقاط الضعف'
                };
            }

            subjects.forEach(subject => {
                const grade = studentData.totalGrades[subject] || 0;
                const maxSubjectGrade = this.getMaxSubjectGrade(subject, studentData.studentInfo.studentGrade);
                const percentage = maxSubjectGrade > 0 ? (grade / maxSubjectGrade) * 100 : 0;

                // اعتبار المادة نقطة ضعف إذا كانت أقل من 60% أو إذا كانت الدرجة 0
                if (percentage < 60 || grade === 0) {
                    weaknesses.push({
                        subject: subject,
                        subjectName: this.getSubjectName(subject),
                        currentGrade: grade,
                        maxGrade: maxSubjectGrade,
                        percentage: Math.round(percentage),
                        severity: this.getWeaknessSeverity(percentage),
                        trend: studentData.trends[subject] || 0,
                        recommendations: this.getSubjectRecommendations(subject, percentage),
                        isZeroGrade: grade === 0
                    });
                }
            });

            // ترتيب نقاط الضعف حسب الشدة (الدرجات الصفرية أولاً، ثم الأقل نسبة)
            weaknesses.sort((a, b) => {
                if (a.isZeroGrade && !b.isZeroGrade) return -1;
                if (!a.isZeroGrade && b.isZeroGrade) return 1;
                return a.percentage - b.percentage;
            });

            return {
                count: weaknesses.length,
                items: weaknesses,
                overallWeaknessScore: this.calculateOverallWeaknessScore(weaknesses),
                priorityAreas: weaknesses.slice(0, 3), // أهم 3 نقاط ضعف
                hasData: true
            };
        } catch (error) {
            console.error('خطأ في تحليل نقاط الضعف:', error);
            return {
                count: 0,
                items: [],
                overallWeaknessScore: 0,
                priorityAreas: [],
                hasData: false,
                error: 'خطأ في التحليل'
            };
        }
    }

    // تحليل نقاط القوة
    async analyzeStrengths(studentData) {
        try {
            const strengths = [];
            const subjects = ['homework', 'participation', 'quiz', 'midterm', 'final'];

            subjects.forEach(subject => {
                const grade = studentData.totalGrades[subject];
                const maxSubjectGrade = this.getMaxSubjectGrade(subject, studentData.studentInfo.studentGrade);
                const percentage = (grade / maxSubjectGrade) * 100;

                if (percentage >= 80) { // 80% أو أكثر يعتبر نقطة قوة
                    strengths.push({
                        subject: subject,
                        subjectName: this.getSubjectName(subject),
                        currentGrade: grade,
                        maxGrade: maxSubjectGrade,
                        percentage: Math.round(percentage),
                        level: this.getStrengthLevel(percentage),
                        trend: studentData.trends[subject]
                    });
                }
            });

            // ترتيب نقاط القوة حسب الأداء
            strengths.sort((a, b) => b.percentage - a.percentage);

            return {
                count: strengths.length,
                items: strengths,
                overallStrengthScore: this.calculateOverallStrengthScore(strengths),
                topStrengths: strengths.slice(0, 3) // أفضل 3 نقاط قوة
            };
        } catch (error) {
            console.error('خطأ في تحليل نقاط القوة:', error);
            return { count: 0, items: [], overallStrengthScore: 0, topStrengths: [] };
        }
    }

    // مقارنة مع المعايير المرجعية
    async compareToBenchmarks(studentData) {
        try {
            const overallPercentage = (studentData.totalGrades.overall / this.getMaxGradeForLevel(studentData.studentInfo.studentGrade, true)) * 100;
            const gradeLevel = this.getGradeLevelCategory(studentData.studentInfo.studentGrade);

            const comparison = {
                studentPerformance: Math.round(overallPercentage),
                nationalComparison: this.compareToNational(overallPercentage, gradeLevel),
                schoolComparison: await this.compareToSchool(studentData),
                internationalComparison: this.compareToInternational(overallPercentage),
                percentileRank: await this.calculatePercentileRank(studentData),
                performanceLevel: this.getPerformanceLevel(overallPercentage, gradeLevel)
            };

            return comparison;
        } catch (error) {
            console.error('خطأ في مقارنة المعايير:', error);
            return null;
        }
    }

    // التنبؤ بالأداء المستقبلي
    async predictFuturePerformance(studentData) {
        try {
            if (!this.aiModels.performancePrediction) {
                return { error: 'نموذج التنبؤ غير متاح' };
            }

            const prediction = await this.aiModels.performancePrediction.predict(studentData);
            
            return {
                nextSemesterPrediction: prediction.nextSemester,
                yearEndPrediction: prediction.yearEnd,
                confidenceLevel: prediction.confidence,
                riskFactors: prediction.risks,
                improvementPotential: prediction.potential,
                recommendedActions: prediction.actions
            };
        } catch (error) {
            console.error('خطأ في التنبؤ بالأداء:', error);
            return { error: 'فشل في التنبؤ بالأداء' };
        }
    }

    // إنشاء خطة التحسين
    async generateImprovementPlan(studentData) {
        try {
            const weaknesses = await this.analyzeWeaknesses(studentData);
            const plan = {
                duration: '3 أشهر',
                goals: [],
                strategies: [],
                timeline: [],
                resources: [],
                assessmentMethods: []
            };

            // إنشاء أهداف محددة لكل نقطة ضعف
            weaknesses.priorityAreas.forEach((weakness, index) => {
                const targetImprovement = Math.min(20, 80 - weakness.percentage); // تحسن 20% أو حتى 80%
                
                plan.goals.push({
                    subject: weakness.subjectName,
                    currentLevel: weakness.percentage,
                    targetLevel: weakness.percentage + targetImprovement,
                    priority: index + 1,
                    timeframe: '4-6 أسابيع'
                });

                plan.strategies.push(...this.getImprovementStrategies(weakness));
            });

            // جدولة زمنية
            plan.timeline = this.createTimeline(plan.goals);
            
            // موارد مقترحة
            plan.resources = this.suggestResources(weaknesses.priorityAreas);
            
            // طرق التقييم
            plan.assessmentMethods = this.suggestAssessmentMethods(weaknesses.priorityAreas);

            return plan;
        } catch (error) {
            console.error('خطأ في إنشاء خطة التحسين:', error);
            return null;
        }
    }

    // تقييم المخاطر
    async assessRisks(studentData) {
        try {
            const risks = [];
            const overallPercentage = (studentData.totalGrades.overall / this.getMaxGradeForLevel(studentData.studentInfo.studentGrade, true)) * 100;

            // مخاطر الرسوب
            if (overallPercentage < 50) {
                risks.push({
                    type: 'failure_risk',
                    level: 'high',
                    description: 'خطر عالي للرسوب',
                    probability: this.calculateFailureRisk(overallPercentage),
                    interventions: ['برنامج دعم مكثف', 'دروس إضافية', 'متابعة يومية']
                });
            } else if (overallPercentage < 60) {
                risks.push({
                    type: 'failure_risk',
                    level: 'medium',
                    description: 'خطر متوسط للرسوب',
                    probability: this.calculateFailureRisk(overallPercentage),
                    interventions: ['برنامج دعم', 'مراجعة أسبوعية']
                });
            }

            // مخاطر التراجع
            const negativetrends = Object.values(studentData.trends).filter(trend => trend < -10).length;
            if (negativetrends >= 2) {
                risks.push({
                    type: 'decline_risk',
                    level: negativetrends >= 3 ? 'high' : 'medium',
                    description: 'اتجاه تراجعي في الأداء',
                    probability: (negativetrends / 5) * 100,
                    interventions: ['تحليل أسباب التراجع', 'خطة تدخل سريع']
                });
            }

            return {
                totalRisks: risks.length,
                highRiskCount: risks.filter(r => r.level === 'high').length,
                risks: risks,
                overallRiskLevel: this.calculateOverallRiskLevel(risks)
            };
        } catch (error) {
            console.error('خطأ في تقييم المخاطر:', error);
            return { totalRisks: 0, highRiskCount: 0, risks: [], overallRiskLevel: 'low' };
        }
    }

    // إنشاء التوصيات
    async generateRecommendations(studentData) {
        try {
            const recommendations = [];
            const weaknesses = await this.analyzeWeaknesses(studentData);
            const strengths = await this.analyzeStrengths(studentData);

            // توصيات للمعلم
            recommendations.push({
                target: 'teacher',
                title: 'توصيات للمعلم',
                items: [
                    'التركيز على نقاط الضعف المحددة',
                    'استخدام نقاط القوة لتعزيز التعلم',
                    'تطبيق استراتيجيات تعليم متنوعة',
                    'متابعة التقدم بانتظام'
                ]
            });

            // توصيات للطالب
            recommendations.push({
                target: 'student',
                title: 'توصيات للطالب',
                items: [
                    'وضع جدول دراسي منتظم',
                    'التركيز على المواد الضعيفة',
                    'طلب المساعدة عند الحاجة',
                    'ممارسة التقييم الذاتي'
                ]
            });

            // توصيات لولي الأمر
            recommendations.push({
                target: 'parent',
                title: 'توصيات لولي الأمر',
                items: [
                    'توفير بيئة دراسية مناسبة',
                    'متابعة الواجبات المنزلية',
                    'التواصل مع المعلم',
                    'تشجيع الطالب وتحفيزه'
                ]
            });

            return recommendations;
        } catch (error) {
            console.error('خطأ في إنشاء التوصيات:', error);
            return [];
        }
    }

    // دوال مساعدة
    getSubjectName(subject) {
        const names = {
            homework: 'الواجبات المنزلية',
            participation: 'المشاركة الصفية',
            quiz: 'الاختبارات القصيرة',
            midterm: 'اختبار منتصف الفصل',
            final: 'الاختبار النهائي'
        };
        return names[subject] || subject;
    }

    getMaxSubjectGrade(subject, studentGrade) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };
        
        const gradeNumber = gradeNumbers[studentGrade];
        const isElementary = gradeNumber >= 1 && gradeNumber <= 6;
        
        const subjectMaxGrades = {
            homework: isElementary ? 10 : 20,
            participation: 10,
            quiz: isElementary ? 15 : 20,
            midterm: isElementary ? 0 : 25,
            final: isElementary ? 15 : 25
        };

        return subjectMaxGrades[subject] || (isElementary ? 50 : 100);
    }

    getMaxGradeForLevel(studentGrade, isFinal = false) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };
        const gradeNumber = gradeNumbers[studentGrade];
        const baseGrade = (gradeNumber >= 1 && gradeNumber <= 6) ? 50 : 100;
        return isFinal ? baseGrade * 2 : baseGrade;
    }

    getWeaknessSeverity(percentage) {
        if (percentage < 30) return 'critical';
        if (percentage < 45) return 'high';
        if (percentage < 60) return 'medium';
        return 'low';
    }

    getStrengthLevel(percentage) {
        if (percentage >= 95) return 'exceptional';
        if (percentage >= 90) return 'excellent';
        if (percentage >= 80) return 'good';
        return 'average';
    }

    calculateOverallWeaknessScore(weaknesses) {
        if (weaknesses.length === 0) return 0;
        const totalPercentage = weaknesses.reduce((sum, w) => sum + w.percentage, 0);
        return Math.round(totalPercentage / weaknesses.length);
    }

    calculateOverallStrengthScore(strengths) {
        if (strengths.length === 0) return 0;
        const totalPercentage = strengths.reduce((sum, s) => sum + s.percentage, 0);
        return Math.round(totalPercentage / strengths.length);
    }

    // حفظ بيانات التحليل
    async saveAnalysisData() {
        try {
            localStorage.setItem('performanceAnalysisData', JSON.stringify(this.analysisData));
        } catch (error) {
            console.error('خطأ في حفظ بيانات التحليل:', error);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // مراقبة تحديث الدرجات لإعادة التحليل
        document.addEventListener('gradesSaved', (event) => {
            this.scheduleReanalysis(event.detail.student.id);
        });
    }

    // جدولة إعادة التحليل
    scheduleReanalysis(studentId) {
        // إعادة التحليل بعد 5 ثوان من تحديث الدرجات
        setTimeout(() => {
            this.analyzeStudentPerformance(studentId).catch(error => {
                console.error('خطأ في إعادة التحليل:', error);
            });
        }, 5000);
    }

    // مقارنة مع المعايير الوطنية
    compareToNational(percentage, gradeLevel) {
        const benchmarks = this.benchmarks.national[gradeLevel];
        if (!benchmarks) return { level: 'unknown', comparison: 'غير محدد' };

        if (percentage >= benchmarks.excellent) {
            return { level: 'excellent', comparison: 'أداء ممتاز مقارنة بالمعدل الوطني', percentile: 95 };
        } else if (percentage >= benchmarks.veryGood) {
            return { level: 'veryGood', comparison: 'أداء جيد جداً مقارنة بالمعدل الوطني', percentile: 80 };
        } else if (percentage >= benchmarks.good) {
            return { level: 'good', comparison: 'أداء جيد مقارنة بالمعدل الوطني', percentile: 65 };
        } else if (percentage >= benchmarks.acceptable) {
            return { level: 'acceptable', comparison: 'أداء مقبول مقارنة بالمعدل الوطني', percentile: 50 };
        } else {
            return { level: 'weak', comparison: 'أداء ضعيف مقارنة بالمعدل الوطني', percentile: 25 };
        }
    }

    // مقارنة مع المعايير الدولية
    compareToInternational(percentage) {
        // تحويل النسبة المئوية إلى نقاط PISA/TIMSS تقريبية
        const scaledScore = (percentage / 100) * 700 + 200; // تحويل إلى مقياس 200-900

        const mathBenchmarks = this.benchmarks.international.mathematics;

        if (scaledScore >= mathBenchmarks.advanced) {
            return { level: 'advanced', comparison: 'أداء متقدم دولياً', score: Math.round(scaledScore) };
        } else if (scaledScore >= mathBenchmarks.high) {
            return { level: 'high', comparison: 'أداء عالي دولياً', score: Math.round(scaledScore) };
        } else if (scaledScore >= mathBenchmarks.intermediate) {
            return { level: 'intermediate', comparison: 'أداء متوسط دولياً', score: Math.round(scaledScore) };
        } else {
            return { level: 'low', comparison: 'أداء منخفض دولياً', score: Math.round(scaledScore) };
        }
    }

    // مقارنة مع معدل المدرسة
    async compareToSchool(studentData) {
        try {
            const allStudents = await database.getAllStudents();
            const sameGradeStudents = allStudents.filter(s => s.studentGrade === studentData.studentInfo.studentGrade);

            if (sameGradeStudents.length < 2) {
                return { comparison: 'لا توجد بيانات كافية للمقارنة', percentile: 50 };
            }

            const schoolGrades = [];
            for (const student of sameGradeStudents) {
                const data = await this.collectStudentData(student);
                if (data) {
                    schoolGrades.push(data.totalGrades.overall);
                }
            }

            if (schoolGrades.length === 0) {
                return { comparison: 'لا توجد بيانات للمقارنة', percentile: 50 };
            }

            const studentGrade = studentData.totalGrades.overall;
            const betterCount = schoolGrades.filter(grade => studentGrade > grade).length;
            const percentile = Math.round((betterCount / schoolGrades.length) * 100);

            const average = schoolGrades.reduce((sum, grade) => sum + grade, 0) / schoolGrades.length;
            const difference = studentGrade - average;

            return {
                schoolAverage: Math.round(average),
                studentGrade: Math.round(studentGrade),
                difference: Math.round(difference),
                percentile: percentile,
                comparison: this.getSchoolComparisonText(percentile, difference)
            };
        } catch (error) {
            console.error('خطأ في مقارنة المدرسة:', error);
            return { comparison: 'خطأ في المقارنة', percentile: 50 };
        }
    }

    // نص مقارنة المدرسة
    getSchoolComparisonText(percentile, difference) {
        if (percentile >= 90) {
            return `أداء متميز - ضمن أفضل 10% في المدرسة (${difference > 0 ? '+' : ''}${difference} نقطة)`;
        } else if (percentile >= 75) {
            return `أداء جيد جداً - ضمن أفضل 25% في المدرسة (${difference > 0 ? '+' : ''}${difference} نقطة)`;
        } else if (percentile >= 50) {
            return `أداء فوق المتوسط - أفضل من ${percentile}% من الطلاب (${difference > 0 ? '+' : ''}${difference} نقطة)`;
        } else if (percentile >= 25) {
            return `أداء تحت المتوسط - أفضل من ${percentile}% من الطلاب (${difference > 0 ? '+' : ''}${difference} نقطة)`;
        } else {
            return `أداء ضعيف - ضمن أضعف 25% في المدرسة (${difference > 0 ? '+' : ''}${difference} نقطة)`;
        }
    }

    // حساب الترتيب المئوي
    async calculatePercentileRank(studentData) {
        try {
            const allStudents = await database.getAllStudents();
            const allGrades = [];

            for (const student of allStudents) {
                const data = await this.collectStudentData(student);
                if (data) {
                    allGrades.push(data.totalGrades.overall);
                }
            }

            if (allGrades.length === 0) return 50;

            const studentGrade = studentData.totalGrades.overall;
            const betterCount = allGrades.filter(grade => studentGrade > grade).length;

            return Math.round((betterCount / allGrades.length) * 100);
        } catch (error) {
            console.error('خطأ في حساب الترتيب المئوي:', error);
            return 50;
        }
    }

    // تحديد مستوى الأداء
    getPerformanceLevel(percentage, gradeLevel) {
        const benchmarks = this.benchmarks.national[gradeLevel];
        if (!benchmarks) return 'غير محدد';

        if (percentage >= benchmarks.excellent) return 'ممتاز';
        if (percentage >= benchmarks.veryGood) return 'جيد جداً';
        if (percentage >= benchmarks.good) return 'جيد';
        if (percentage >= benchmarks.acceptable) return 'مقبول';
        return 'ضعيف';
    }

    // تحديد فئة المرحلة التعليمية
    getGradeLevelCategory(studentGrade) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };

        const gradeNumber = gradeNumbers[studentGrade];
        if (gradeNumber >= 1 && gradeNumber <= 6) return 'elementary';
        if (gradeNumber >= 7 && gradeNumber <= 9) return 'intermediate';
        if (gradeNumber >= 10 && gradeNumber <= 12) return 'secondary';
        return 'unknown';
    }

    // حساب معايير المدرسة
    async calculateSchoolBenchmarks() {
        try {
            const allStudents = await database.getAllStudents();
            const benchmarks = { elementary: {}, intermediate: {}, secondary: {} };

            for (const category of ['elementary', 'intermediate', 'secondary']) {
                const categoryStudents = allStudents.filter(student => {
                    const gradeCategory = this.getGradeLevelCategory(student.studentGrade);
                    return gradeCategory === category;
                });

                if (categoryStudents.length > 0) {
                    const grades = [];
                    for (const student of categoryStudents) {
                        const data = await this.collectStudentData(student);
                        if (data) {
                            const maxGrade = this.getMaxGradeForLevel(student.studentGrade, true);
                            const percentage = (data.totalGrades.overall / maxGrade) * 100;
                            grades.push(percentage);
                        }
                    }

                    if (grades.length > 0) {
                        grades.sort((a, b) => b - a);
                        benchmarks[category] = {
                            excellent: Math.round(grades[Math.floor(grades.length * 0.1)] || 90),
                            veryGood: Math.round(grades[Math.floor(grades.length * 0.25)] || 80),
                            good: Math.round(grades[Math.floor(grades.length * 0.5)] || 70),
                            acceptable: Math.round(grades[Math.floor(grades.length * 0.75)] || 60),
                            weak: Math.round(grades[Math.floor(grades.length * 0.9)] || 50)
                        };
                    }
                }
            }

            return benchmarks;
        } catch (error) {
            console.error('خطأ في حساب معايير المدرسة:', error);
            return this.nationalBenchmarks;
        }
    }

    // اقتراحات التحسين حسب المادة
    getSubjectRecommendations(subject, percentage) {
        const recommendations = {
            homework: [
                'وضع جدول زمني للواجبات',
                'تقسيم الواجبات إلى أجزاء صغيرة',
                'طلب المساعدة من المعلم أو الزملاء',
                'مراجعة الواجبات قبل التسليم'
            ],
            participation: [
                'المشاركة الفعالة في النقاشات',
                'طرح الأسئلة عند عدم الفهم',
                'التطوع للإجابة على الأسئلة',
                'العمل الجماعي مع الزملاء'
            ],
            quiz: [
                'المراجعة المنتظمة للدروس',
                'حل تمارين إضافية',
                'تكوين مجموعات دراسية',
                'استخدام تقنيات الحفظ المختلفة'
            ],
            midterm: [
                'وضع خطة مراجعة شاملة',
                'التركيز على النقاط المهمة',
                'حل اختبارات سابقة',
                'إدارة الوقت أثناء الاختبار'
            ],
            final: [
                'البدء بالمراجعة مبكراً',
                'تنظيم المواد الدراسية',
                'النوم الكافي قبل الاختبار',
                'مراجعة الإجابات قبل التسليم'
            ]
        };

        return recommendations[subject] || ['مراجعة عامة', 'طلب المساعدة', 'الممارسة المنتظمة'];
    }

    // استراتيجيات التحسين
    getImprovementStrategies(weakness) {
        const strategies = [];

        if (weakness.severity === 'critical') {
            strategies.push(
                'برنامج دعم مكثف فردي',
                'دروس إضافية يومية',
                'متابعة مستمرة من المعلم',
                'تبسيط المفاهيم الأساسية'
            );
        } else if (weakness.severity === 'high') {
            strategies.push(
                'جلسات دعم أسبوعية',
                'مراجعة المفاهيم الأساسية',
                'تمارين إضافية موجهة',
                'تقييم تقدم أسبوعي'
            );
        } else {
            strategies.push(
                'مراجعة دورية',
                'تمارين تطبيقية',
                'تقييم شهري',
                'تشجيع الممارسة الذاتية'
            );
        }

        return strategies.map(strategy => ({
            strategy: strategy,
            subject: weakness.subjectName,
            timeframe: weakness.severity === 'critical' ? '2-3 أسابيع' : '4-6 أسابيع'
        }));
    }

    // إنشاء جدول زمني
    createTimeline(goals) {
        const timeline = [];
        const startDate = new Date();

        goals.forEach((goal, index) => {
            const startWeek = index * 2 + 1;
            const endWeek = startWeek + parseInt(goal.timeframe.split('-')[1]) - 1;

            timeline.push({
                goal: goal.subject,
                startWeek: startWeek,
                endWeek: endWeek,
                milestones: [
                    { week: startWeek, task: 'تقييم المستوى الحالي' },
                    { week: Math.floor((startWeek + endWeek) / 2), task: 'تقييم منتصف المدة' },
                    { week: endWeek, task: 'تقييم نهائي' }
                ]
            });
        });

        return timeline;
    }

    // اقتراح الموارد
    suggestResources(weaknesses) {
        const resources = [];

        weaknesses.forEach(weakness => {
            resources.push({
                subject: weakness.subjectName,
                resources: [
                    'كتب مراجعة إضافية',
                    'مواقع تعليمية متخصصة',
                    'تطبيقات تعليمية',
                    'مقاطع فيديو تعليمية',
                    'مجموعات دراسية'
                ]
            });
        });

        return resources;
    }

    // اقتراح طرق التقييم
    suggestAssessmentMethods(weaknesses) {
        return [
            'اختبارات قصيرة أسبوعية',
            'مشاريع تطبيقية',
            'تقييم الأقران',
            'ملف الإنجاز',
            'المراقبة المستمرة',
            'التقييم الذاتي'
        ];
    }

    // حساب خطر الرسوب
    calculateFailureRisk(percentage) {
        if (percentage < 30) return 90;
        if (percentage < 40) return 70;
        if (percentage < 50) return 50;
        if (percentage < 60) return 30;
        return 10;
    }

    // حساب مستوى المخاطر الإجمالي
    calculateOverallRiskLevel(risks) {
        const highRisks = risks.filter(r => r.level === 'high').length;
        const mediumRisks = risks.filter(r => r.level === 'medium').length;

        if (highRisks > 0) return 'high';
        if (mediumRisks > 1) return 'medium';
        if (mediumRisks > 0) return 'low';
        return 'minimal';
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

// إنشاء مثيل مدير تحليل الأداء
const performanceAnalysisManager = new PerformanceAnalysisManager();

// دوال عامة للاستخدام
function initPerformanceAnalysis() {
    return performanceAnalysisManager.init();
}

// تصدير المدير للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceAnalysisManager;
}
