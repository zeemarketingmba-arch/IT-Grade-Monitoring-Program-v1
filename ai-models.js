// نماذج الذكاء الاصطناعي للتنبؤ بالأداء
class PerformancePredictionModel {
    constructor() {
        this.weights = {};
        this.biases = {};
        this.trainingData = [];
        this.isTrained = false;
        this.accuracy = 0;
        
        // معاملات النموذج الافتراضية
        this.defaultWeights = {
            homework: 0.25,
            participation: 0.15,
            quiz: 0.25,
            midterm: 0.15,
            final: 0.20,
            trend: 0.30,
            consistency: 0.20
        };
    }

    // تدريب النموذج
    async train(trainingData) {
        try {
            console.log('بدء تدريب نموذج التنبؤ بالأداء...');
            this.trainingData = trainingData;
            
            if (trainingData.length < 5) {
                console.warn('بيانات التدريب قليلة، سيتم استخدام النموذج الافتراضي');
                this.weights = { ...this.defaultWeights };
                this.isTrained = true;
                return;
            }

            // تحضير البيانات للتدريب
            const features = this.extractFeatures(trainingData);
            const targets = this.extractTargets(trainingData);

            // تدريب النموذج باستخدام الانحدار الخطي المبسط
            this.weights = this.trainLinearRegression(features, targets);
            this.isTrained = true;
            
            // حساب دقة النموذج
            this.accuracy = this.calculateAccuracy(features, targets);
            
            console.log(`تم تدريب النموذج بدقة: ${Math.round(this.accuracy * 100)}%`);
        } catch (error) {
            console.error('خطأ في تدريب النموذج:', error);
            this.weights = { ...this.defaultWeights };
            this.isTrained = true;
        }
    }

    // استخراج الميزات من البيانات
    extractFeatures(data) {
        return data.map(student => {
            const features = {};
            
            // درجات المواد
            Object.keys(this.defaultWeights).forEach(subject => {
                if (subject !== 'trend' && subject !== 'consistency') {
                    features[subject] = student.totalGrades[subject] || 0;
                }
            });
            
            // الاتجاه العام
            const trends = Object.values(student.trends || {});
            features.trend = trends.length > 0 ? 
                trends.reduce((sum, t) => sum + t, 0) / trends.length : 0;
            
            // الثبات في الأداء
            features.consistency = this.calculateConsistency(student);
            
            return features;
        });
    }

    // استخراج الأهداف من البيانات
    extractTargets(data) {
        return data.map(student => {
            // نفترض أن الهدف هو الأداء في الفصل التالي
            // (يمكن تحسينه بناءً على البيانات الفعلية)
            const currentTotal = student.totalGrades.overall || 0;
            const trend = Object.values(student.trends || {}).reduce((sum, t) => sum + t, 0) / 5;
            
            // تقدير بسيط للأداء المستقبلي
            return Math.max(0, Math.min(200, currentTotal + (trend * 0.1)));
        });
    }

    // تدريب الانحدار الخطي
    trainLinearRegression(features, targets) {
        const weights = { ...this.defaultWeights };
        const learningRate = 0.001;
        const epochs = 100;

        for (let epoch = 0; epoch < epochs; epoch++) {
            for (let i = 0; i < features.length; i++) {
                const prediction = this.predict_internal(features[i], weights);
                const error = targets[i] - prediction;
                
                // تحديث الأوزان
                Object.keys(weights).forEach(key => {
                    if (features[i][key] !== undefined) {
                        weights[key] += learningRate * error * features[i][key];
                    }
                });
            }
        }

        return weights;
    }

    // التنبؤ الداخلي
    predict_internal(features, weights) {
        let prediction = 0;
        Object.keys(weights).forEach(key => {
            if (features[key] !== undefined) {
                prediction += features[key] * weights[key];
            }
        });
        return prediction;
    }

    // حساب دقة النموذج
    calculateAccuracy(features, targets) {
        let totalError = 0;
        for (let i = 0; i < features.length; i++) {
            const prediction = this.predict_internal(features[i], this.weights);
            const error = Math.abs(targets[i] - prediction);
            totalError += error;
        }
        
        const meanError = totalError / features.length;
        const maxPossibleError = Math.max(...targets) - Math.min(...targets);
        
        return Math.max(0, 1 - (meanError / maxPossibleError));
    }

    // حساب الثبات في الأداء
    calculateConsistency(student) {
        const grades = Object.values(student.totalGrades || {}).filter(g => typeof g === 'number');
        if (grades.length < 2) return 0;
        
        const mean = grades.reduce((sum, g) => sum + g, 0) / grades.length;
        const variance = grades.reduce((sum, g) => sum + Math.pow(g - mean, 2), 0) / grades.length;
        const standardDeviation = Math.sqrt(variance);
        
        // كلما قل الانحراف المعياري، زاد الثبات
        return Math.max(0, 100 - standardDeviation);
    }

    // التنبؤ بالأداء
    async predict(studentData) {
        try {
            if (!this.isTrained) {
                throw new Error('النموذج غير مدرب');
            }

            const features = this.extractFeatures([studentData])[0];
            const nextSemesterPrediction = this.predict_internal(features, this.weights);
            
            // تنبؤات إضافية
            const yearEndPrediction = this.predictYearEnd(studentData, nextSemesterPrediction);
            const confidence = this.calculateConfidence(features);
            const risks = this.identifyRisks(studentData, nextSemesterPrediction);
            const potential = this.assessImprovementPotential(studentData);
            const actions = this.recommendActions(studentData, risks);

            return {
                nextSemester: Math.round(Math.max(0, Math.min(200, nextSemesterPrediction))),
                yearEnd: Math.round(yearEndPrediction),
                confidence: Math.round(confidence * 100),
                risks: risks,
                potential: potential,
                actions: actions
            };
        } catch (error) {
            console.error('خطأ في التنبؤ:', error);
            return {
                nextSemester: 0,
                yearEnd: 0,
                confidence: 0,
                risks: ['خطأ في التنبؤ'],
                potential: 'غير محدد',
                actions: ['مراجعة البيانات']
            };
        }
    }

    // التنبؤ بنهاية العام
    predictYearEnd(studentData, nextSemesterPrediction) {
        const currentTotal = studentData.totalGrades.overall || 0;
        const trend = Object.values(studentData.trends || {}).reduce((sum, t) => sum + t, 0) / 5;
        
        // متوسط الفصلين مع تأثير الاتجاه
        return (currentTotal + nextSemesterPrediction) / 2 + (trend * 0.05);
    }

    // حساب مستوى الثقة
    calculateConfidence(features) {
        // الثقة تعتمد على ثبات البيانات ودقة النموذج
        const consistency = features.consistency || 0;
        const dataQuality = Object.values(features).filter(v => v > 0).length / Object.keys(features).length;
        
        return Math.min(1, (this.accuracy * 0.6) + (consistency / 100 * 0.2) + (dataQuality * 0.2));
    }

    // تحديد المخاطر
    identifyRisks(studentData, prediction) {
        const risks = [];
        const currentTotal = studentData.totalGrades.overall || 0;
        
        if (prediction < currentTotal * 0.8) {
            risks.push('خطر تراجع الأداء');
        }
        
        if (prediction < 100) {
            risks.push('خطر عدم تحقيق المستوى المطلوب');
        }
        
        const negativetrends = Object.values(studentData.trends || {}).filter(t => t < -10).length;
        if (negativetrends >= 2) {
            risks.push('اتجاه تراجعي مستمر');
        }
        
        if (risks.length === 0) {
            risks.push('لا توجد مخاطر واضحة');
        }
        
        return risks;
    }

    // تقييم إمكانية التحسن
    assessImprovementPotential(studentData) {
        const currentTotal = studentData.totalGrades.overall || 0;
        const maxPossible = 200; // الحد الأقصى للدرجات
        const currentPercentage = (currentTotal / maxPossible) * 100;
        
        if (currentPercentage >= 90) {
            return 'محدود - الطالب يحقق أداءً ممتازاً';
        } else if (currentPercentage >= 75) {
            return 'متوسط - يمكن تحسين بعض الجوانب';
        } else if (currentPercentage >= 50) {
            return 'جيد - إمكانية تحسن واضحة';
        } else {
            return 'عالي - إمكانية تحسن كبيرة';
        }
    }

    // اقتراح الإجراءات
    recommendActions(studentData, risks) {
        const actions = [];
        
        if (risks.includes('خطر تراجع الأداء')) {
            actions.push('مراجعة استراتيجيات التعلم');
            actions.push('زيادة وقت المراجعة');
        }
        
        if (risks.includes('خطر عدم تحقيق المستوى المطلوب')) {
            actions.push('برنامج دعم إضافي');
            actions.push('متابعة مكثفة');
        }
        
        if (risks.includes('اتجاه تراجعي مستمر')) {
            actions.push('تحليل أسباب التراجع');
            actions.push('تدخل فوري');
        }
        
        if (actions.length === 0) {
            actions.push('الاستمرار في الأداء الجيد');
            actions.push('تحدي الذات لتحقيق المزيد');
        }
        
        return actions;
    }
}

// نموذج تحليل نقاط الضعف
class WeaknessAnalysisModel {
    constructor() {
        this.patterns = {};
        this.isTrained = false;
    }

    async train(trainingData) {
        try {
            console.log('بدء تدريب نموذج تحليل نقاط الضعف...');
            this.patterns = this.identifyWeaknessPatterns(trainingData);
            this.isTrained = true;
            console.log('تم تدريب نموذج تحليل نقاط الضعف');
        } catch (error) {
            console.error('خطأ في تدريب نموذج تحليل نقاط الضعف:', error);
        }
    }

    identifyWeaknessPatterns(data) {
        const patterns = {
            homework: { threshold: 60, commonIssues: [] },
            participation: { threshold: 70, commonIssues: [] },
            quiz: { threshold: 65, commonIssues: [] },
            midterm: { threshold: 60, commonIssues: [] },
            final: { threshold: 55, commonIssues: [] }
        };

        // تحليل الأنماط الشائعة
        data.forEach(student => {
            Object.keys(patterns).forEach(subject => {
                const grade = student.totalGrades[subject] || 0;
                const maxGrade = this.getMaxSubjectGrade(subject, student.studentInfo.studentGrade);
                const percentage = (grade / maxGrade) * 100;
                
                if (percentage < patterns[subject].threshold) {
                    patterns[subject].commonIssues.push({
                        studentId: student.studentId,
                        percentage: percentage,
                        trend: student.trends[subject] || 0
                    });
                }
            });
        });

        return patterns;
    }

    getMaxSubjectGrade(subject, studentGrade) {
        // نفس الدالة من performance-analysis.js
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
}

// نموذج التخطيط العلاجي
class RemedialPlanningModel {
    constructor() {
        this.strategies = {};
        this.isTrained = false;
    }

    async train(trainingData) {
        try {
            console.log('بدء تدريب نموذج التخطيط العلاجي...');
            this.strategies = this.developStrategies(trainingData);
            this.isTrained = true;
            console.log('تم تدريب نموذج التخطيط العلاجي');
        } catch (error) {
            console.error('خطأ في تدريب نموذج التخطيط العلاجي:', error);
        }
    }

    developStrategies(data) {
        return {
            homework: {
                low: ['تنظيم الوقت', 'تقسيم المهام', 'المتابعة اليومية'],
                medium: ['تحسين بيئة الدراسة', 'استخدام التقنية'],
                high: ['تطوير مهارات البحث', 'التعلم التشاركي']
            },
            participation: {
                low: ['تشجيع المشاركة', 'بناء الثقة', 'أنشطة تفاعلية'],
                medium: ['تطوير مهارات التواصل', 'العمل الجماعي'],
                high: ['القيادة في المجموعات', 'العروض التقديمية']
            },
            quiz: {
                low: ['مراجعة أساسيات المادة', 'تمارين إضافية', 'تقنيات الحفظ'],
                medium: ['حل اختبارات تجريبية', 'إدارة الوقت'],
                high: ['تطوير مهارات التحليل', 'التفكير النقدي']
            },
            midterm: {
                low: ['خطة مراجعة مكثفة', 'دروس خصوصية', 'تبسيط المفاهيم'],
                medium: ['تنظيم المراجعة', 'استراتيجيات الاختبار'],
                high: ['تطوير مهارات متقدمة', 'التحليل العميق']
            },
            final: {
                low: ['مراجعة شاملة', 'دعم نفسي', 'تقليل القلق'],
                medium: ['تنظيم المراجعة النهائية', 'محاكاة الاختبارات'],
                high: ['تحسين الأداء', 'تطوير الإبداع']
            }
        };
    }
}

// تصدير النماذج
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PerformancePredictionModel,
        WeaknessAnalysisModel,
        RemedialPlanningModel
    };
}
