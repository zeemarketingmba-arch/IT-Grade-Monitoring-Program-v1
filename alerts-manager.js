// مدير التنبيهات الذكي
class AlertsManager {
    constructor() {
        this.alerts = [];
        this.settings = {
            // إعدادات تنبيهات عدم إدخال الدرجات
            noGradesAlert: {
                enabled: true,
                daysThreshold: 7, // عدد الأيام بدون إدخال درجات
                checkFrequency: 'daily', // daily, weekly
                notifyFor: ['all'], // all, specific grades
                excludeWeekends: true,
                excludeHolidays: true
            },
            // إعدادات تنبيهات الدرجات الشاذة
            anomalyAlert: {
                enabled: true,
                zScoreThreshold: 2.5, // عتبة الانحراف المعياري
                percentageThreshold: 30, // نسبة التغيير المفاجئ
                checkOnSave: true,
                checkOnImport: true,
                autoCorrectSuggestions: true
            },
            // إعدادات عامة
            general: {
                showNotifications: true,
                playSound: false,
                emailNotifications: false,
                autoMarkAsRead: false,
                maxAlertsDisplay: 50
            }
        };
        this.lastCheck = {
            noGrades: null,
            anomalies: null
        };
        this.isInitialized = false;
    }

    // تهيئة مدير التنبيهات
    async init() {
        try {
            console.log('بدء تهيئة مدير التنبيهات...');
            await this.loadSettings();
            await this.loadAlerts();
            this.setupEventListeners();
            this.startPeriodicChecks();
            this.isInitialized = true;
            console.log('تم تهيئة مدير التنبيهات بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير التنبيهات:', error);
            throw error;
        }
    }

    // تحميل الإعدادات
    async loadSettings() {
        try {
            const savedSettings = localStorage.getItem('alertsSettings');
            if (savedSettings) {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            }
        } catch (error) {
            console.warn('لم يتم العثور على إعدادات التنبيهات المحفوظة');
        }
    }

    // حفظ الإعدادات
    async saveSettings() {
        try {
            localStorage.setItem('alertsSettings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('خطأ في حفظ إعدادات التنبيهات:', error);
        }
    }

    // تحميل التنبيهات
    async loadAlerts() {
        try {
            const savedAlerts = localStorage.getItem('alertsHistory');
            if (savedAlerts) {
                this.alerts = JSON.parse(savedAlerts);
                // تنظيف التنبيهات القديمة (أكثر من 30 يوم)
                this.cleanOldAlerts();
            }
        } catch (error) {
            console.warn('لم يتم العثور على تاريخ التنبيهات');
        }
    }

    // حفظ التنبيهات
    async saveAlerts() {
        try {
            localStorage.setItem('alertsHistory', JSON.stringify(this.alerts));
        } catch (error) {
            console.error('خطأ في حفظ التنبيهات:', error);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // مراقبة حفظ الدرجات للكشف عن الدرجات الشاذة
        document.addEventListener('gradesSaved', (event) => {
            if (this.settings.anomalyAlert.checkOnSave) {
                this.checkForAnomalies(event.detail);
            }
        });

        // مراقبة استيراد الدرجات
        document.addEventListener('gradesImported', (event) => {
            if (this.settings.anomalyAlert.checkOnImport) {
                this.checkForAnomalies(event.detail);
            }
        });

        // مراقبة تغيير التبويبات لتحديث عداد التنبيهات
        document.addEventListener('tabChanged', () => {
            this.updateAlertsCounter();
        });
    }

    // بدء الفحوصات الدورية
    startPeriodicChecks() {
        // فحص عدم إدخال الدرجات كل ساعة
        setInterval(() => {
            if (this.settings.noGradesAlert.enabled) {
                this.checkForMissingGrades();
            }
        }, 60 * 60 * 1000); // كل ساعة

        // فحص أولي
        setTimeout(() => {
            if (this.settings.noGradesAlert.enabled) {
                this.checkForMissingGrades();
            }
        }, 5000); // بعد 5 ثوان من التهيئة
    }

    // فحص عدم إدخال الدرجات
    async checkForMissingGrades() {
        try {
            const now = new Date();
            const thresholdDate = new Date(now.getTime() - (this.settings.noGradesAlert.daysThreshold * 24 * 60 * 60 * 1000));

            // تحميل جميع الطلاب
            const students = await database.getAllStudents();
            const missingGradesData = [];

            for (const student of students) {
                const lastGradeEntry = await this.getLastGradeEntryDate(student);
                
                if (!lastGradeEntry || lastGradeEntry < thresholdDate) {
                    const daysSinceLastEntry = lastGradeEntry ? 
                        Math.floor((now - lastGradeEntry) / (24 * 60 * 60 * 1000)) : 
                        'لم يتم إدخال درجات مطلقاً';

                    missingGradesData.push({
                        student: student,
                        lastEntry: lastGradeEntry,
                        daysSince: daysSinceLastEntry
                    });
                }
            }

            if (missingGradesData.length > 0) {
                this.createMissingGradesAlert(missingGradesData);
            }

            this.lastCheck.noGrades = now;
        } catch (error) {
            console.error('خطأ في فحص عدم إدخال الدرجات:', error);
        }
    }

    // الحصول على تاريخ آخر إدخال درجات للطالب
    async getLastGradeEntryDate(student) {
        try {
            // فحص الفصل الأول
            const firstSemesterGrades = await database.getStudentGrades(
                student.id, student.studentGrade, student.studentSection, 'الأول'
            );
            
            // فحص الفصل الثاني
            const secondSemesterGrades = await database.getStudentGrades(
                student.id, student.studentGrade, student.studentSection, 'الثاني'
            );

            let lastDate = null;

            // البحث عن آخر تاريخ تعديل في البيانات المحفوظة
            const gradeEntries = await database.getGradeEntries(student.id);
            if (gradeEntries && gradeEntries.length > 0) {
                const dates = gradeEntries.map(entry => new Date(entry.timestamp)).filter(date => !isNaN(date));
                if (dates.length > 0) {
                    lastDate = new Date(Math.max(...dates));
                }
            }

            return lastDate;
        } catch (error) {
            console.error('خطأ في الحصول على تاريخ آخر إدخال:', error);
            return null;
        }
    }

    // إنشاء تنبيه عدم إدخال الدرجات
    createMissingGradesAlert(missingGradesData) {
        const alert = {
            id: this.generateAlertId(),
            type: 'missing_grades',
            severity: 'warning',
            title: 'تنبيه: عدم إدخال درجات',
            message: `يوجد ${missingGradesData.length} طالب لم يتم إدخال درجاتهم لفترة تزيد عن ${this.settings.noGradesAlert.daysThreshold} أيام`,
            data: missingGradesData,
            timestamp: new Date(),
            isRead: false,
            actions: [
                { id: 'view_details', label: 'عرض التفاصيل', type: 'primary' },
                { id: 'dismiss', label: 'تجاهل', type: 'secondary' },
                { id: 'settings', label: 'الإعدادات', type: 'tertiary' }
            ]
        };

        this.addAlert(alert);
    }

    // فحص الدرجات الشاذة
    async checkForAnomalies(gradeData) {
        try {
            const anomalies = [];
            
            // فحص الدرجات المدخلة حديثاً
            for (const [subject, grade] of Object.entries(gradeData.grades)) {
                const numericGrade = parseFloat(grade);
                
                if (isNaN(numericGrade)) continue;

                // فحص الحدود المنطقية
                const maxGrade = this.getMaxGradeForSubject(subject, gradeData.studentGrade);
                if (numericGrade > maxGrade || numericGrade < 0) {
                    anomalies.push({
                        type: 'out_of_range',
                        subject: subject,
                        grade: numericGrade,
                        maxGrade: maxGrade,
                        student: gradeData.student,
                        severity: 'high'
                    });
                }

                // فحص التغيير المفاجئ
                const previousGrade = await this.getPreviousGrade(gradeData.student, subject);
                if (previousGrade !== null) {
                    const changePercentage = Math.abs((numericGrade - previousGrade) / previousGrade) * 100;
                    if (changePercentage > this.settings.anomalyAlert.percentageThreshold) {
                        anomalies.push({
                            type: 'sudden_change',
                            subject: subject,
                            grade: numericGrade,
                            previousGrade: previousGrade,
                            changePercentage: Math.round(changePercentage),
                            student: gradeData.student,
                            severity: changePercentage > 50 ? 'high' : 'medium'
                        });
                    }
                }

                // فحص الانحراف الإحصائي
                const classStats = await this.getClassStatistics(gradeData.studentGrade, gradeData.studentSection, subject);
                if (classStats && classStats.standardDeviation > 0) {
                    const zScore = Math.abs((numericGrade - classStats.mean) / classStats.standardDeviation);
                    if (zScore > this.settings.anomalyAlert.zScoreThreshold) {
                        anomalies.push({
                            type: 'statistical_outlier',
                            subject: subject,
                            grade: numericGrade,
                            classMean: Math.round(classStats.mean),
                            zScore: Math.round(zScore * 100) / 100,
                            student: gradeData.student,
                            severity: zScore > 3 ? 'high' : 'medium'
                        });
                    }
                }
            }

            if (anomalies.length > 0) {
                this.createAnomalyAlert(anomalies);
            }

        } catch (error) {
            console.error('خطأ في فحص الدرجات الشاذة:', error);
        }
    }

    // إنشاء تنبيه الدرجات الشاذة
    createAnomalyAlert(anomalies) {
        const highSeverityCount = anomalies.filter(a => a.severity === 'high').length;
        const severity = highSeverityCount > 0 ? 'error' : 'warning';

        const alert = {
            id: this.generateAlertId(),
            type: 'grade_anomaly',
            severity: severity,
            title: 'تنبيه: درجات شاذة مكتشفة',
            message: `تم اكتشاف ${anomalies.length} درجة شاذة أو غير منطقية`,
            data: anomalies,
            timestamp: new Date(),
            isRead: false,
            actions: [
                { id: 'review_anomalies', label: 'مراجعة الدرجات', type: 'primary' },
                { id: 'auto_correct', label: 'تصحيح تلقائي', type: 'secondary' },
                { id: 'dismiss', label: 'تجاهل', type: 'tertiary' }
            ]
        };

        this.addAlert(alert);
    }

    // إضافة تنبيه جديد
    addAlert(alert) {
        // تجنب التنبيهات المكررة
        const existingAlert = this.alerts.find(a => 
            a.type === alert.type && 
            !a.isRead && 
            (new Date() - new Date(a.timestamp)) < 60000 // خلال دقيقة واحدة
        );

        if (existingAlert) {
            return;
        }

        this.alerts.unshift(alert);
        
        // الحد الأقصى للتنبيهات
        if (this.alerts.length > this.settings.general.maxAlertsDisplay) {
            this.alerts = this.alerts.slice(0, this.settings.general.maxAlertsDisplay);
        }

        this.saveAlerts();
        this.showNotification(alert);
        this.updateAlertsCounter();
    }

    // عرض الإشعار
    showNotification(alert) {
        if (!this.settings.general.showNotifications) return;

        // إنشاء إشعار في الواجهة
        this.createNotificationElement(alert);

        // تشغيل الصوت إذا كان مفعلاً
        if (this.settings.general.playSound) {
            this.playNotificationSound(alert.severity);
        }
    }

    // إنشاء عنصر الإشعار
    createNotificationElement(alert) {
        const notification = document.createElement('div');
        notification.className = `alert-notification ${alert.severity}`;
        notification.innerHTML = `
            <div class="alert-icon">${this.getAlertIcon(alert.type, alert.severity)}</div>
            <div class="alert-content">
                <div class="alert-title">${alert.title}</div>
                <div class="alert-message">${alert.message}</div>
            </div>
            <div class="alert-actions">
                <button class="alert-btn primary" onclick="alertsManager.handleAlertAction('${alert.id}', 'view')">
                    عرض
                </button>
                <button class="alert-btn secondary" onclick="alertsManager.dismissAlert('${alert.id}')">
                    ✕
                </button>
            </div>
        `;

        // إضافة الإشعار للصفحة
        const container = document.getElementById('notifications-container') || this.createNotificationsContainer();
        container.appendChild(notification);

        // إزالة الإشعار تلقائياً بعد 10 ثوان
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 10000);
    }

    // إنشاء حاوي الإشعارات
    createNotificationsContainer() {
        const container = document.createElement('div');
        container.id = 'notifications-container';
        container.className = 'notifications-container';
        document.body.appendChild(container);
        return container;
    }

    // تحديث عداد التنبيهات
    updateAlertsCounter() {
        const unreadCount = this.alerts.filter(a => !a.isRead).length;
        const counter = document.getElementById('alerts-counter');
        
        if (counter) {
            counter.textContent = unreadCount;
            counter.style.display = unreadCount > 0 ? 'block' : 'none';
        }

        // تحديث أيقونة التنبيهات في الشريط العلوي
        const alertsIcon = document.getElementById('alerts-icon');
        if (alertsIcon) {
            alertsIcon.className = unreadCount > 0 ? 'alerts-icon has-alerts' : 'alerts-icon';
        }
    }

    // معالجة إجراءات التنبيه
    handleAlertAction(alertId, actionId) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (!alert) return;

        switch (actionId) {
            case 'view':
            case 'view_details':
                this.showAlertDetails(alert);
                break;
            case 'review_anomalies':
                this.showAnomaliesReview(alert);
                break;
            case 'auto_correct':
                this.autoCorrectAnomalies(alert);
                break;
            case 'settings':
                this.showAlertsSettings();
                break;
            case 'dismiss':
                this.dismissAlert(alertId);
                break;
        }

        // تحديد التنبيه كمقروء
        if (!alert.isRead) {
            alert.isRead = true;
            this.saveAlerts();
            this.updateAlertsCounter();
        }
    }

    // رفض التنبيه
    dismissAlert(alertId) {
        const alertIndex = this.alerts.findIndex(a => a.id === alertId);
        if (alertIndex !== -1) {
            this.alerts[alertIndex].isRead = true;
            this.saveAlerts();
            this.updateAlertsCounter();
        }

        // إزالة الإشعار من الواجهة
        const notification = document.querySelector(`[data-alert-id="${alertId}"]`);
        if (notification) {
            notification.remove();
        }
    }

    // دوال مساعدة
    generateAlertId() {
        return 'alert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getAlertIcon(type, severity) {
        const icons = {
            missing_grades: '⏰',
            grade_anomaly: '⚠️',
            system: '🔧',
            info: 'ℹ️'
        };
        return icons[type] || '🔔';
    }

    getMaxGradeForSubject(subject, studentGrade) {
        // تحديد الدرجة القصوى حسب المادة والصف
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

    async getPreviousGrade(student, subject) {
        try {
            // البحث عن الدرجة السابقة في نفس المادة
            const gradeHistory = await database.getGradeHistory(student.id, subject);
            if (gradeHistory && gradeHistory.length > 1) {
                return parseFloat(gradeHistory[gradeHistory.length - 2].grade);
            }
            return null;
        } catch (error) {
            return null;
        }
    }

    async getClassStatistics(grade, section, subject) {
        try {
            const students = await database.getStudentsByClass(grade, section);
            const grades = [];

            for (const student of students) {
                const studentGrades = await database.getStudentGrades(
                    student.id, grade, section, 'الأول'
                );
                if (studentGrades && studentGrades[subject]) {
                    grades.push(parseFloat(studentGrades[subject]));
                }
            }

            if (grades.length < 2) return null;

            const mean = grades.reduce((sum, g) => sum + g, 0) / grades.length;
            const variance = grades.reduce((sum, g) => sum + Math.pow(g - mean, 2), 0) / grades.length;
            const standardDeviation = Math.sqrt(variance);

            return { mean, standardDeviation, count: grades.length };
        } catch (error) {
            return null;
        }
    }

    playNotificationSound(severity) {
        try {
            const audio = new Audio();
            audio.volume = 0.3;
            
            // أصوات مختلفة حسب نوع التنبيه
            switch (severity) {
                case 'error':
                    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT';
                    break;
                case 'warning':
                    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT';
                    break;
                default:
                    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT';
            }
            
            audio.play().catch(() => {
                // تجاهل أخطاء تشغيل الصوت
            });
        } catch (error) {
            // تجاهل أخطاء الصوت
        }
    }

    cleanOldAlerts() {
        const thirtyDaysAgo = new Date(Date.now() - (30 * 24 * 60 * 60 * 1000));
        this.alerts = this.alerts.filter(alert => new Date(alert.timestamp) > thirtyDaysAgo);
    }

    // عرض تفاصيل التنبيه
    showAlertDetails(alert) {
        const modal = this.createAlertModal(alert);
        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    // إنشاء نافذة منبثقة للتنبيه
    createAlertModal(alert) {
        const modal = document.createElement('div');
        modal.className = 'alert-modal';
        modal.innerHTML = `
            <div class="alert-modal-content">
                <div class="alert-modal-header">
                    <h3>${alert.title}</h3>
                    <button class="alert-modal-close" onclick="this.closest('.alert-modal').remove()">✕</button>
                </div>
                <div class="alert-modal-body">
                    ${this.generateAlertDetailsHTML(alert)}
                </div>
                <div class="alert-modal-footer">
                    <button class="btn btn-primary" onclick="alertsManager.handleAlertAction('${alert.id}', 'resolve')">
                        حل المشكلة
                    </button>
                    <button class="btn btn-secondary" onclick="this.closest('.alert-modal').remove()">
                        إغلاق
                    </button>
                </div>
            </div>
        `;
        return modal;
    }

    // إنشاء HTML تفاصيل التنبيه
    generateAlertDetailsHTML(alert) {
        switch (alert.type) {
            case 'missing_grades':
                return this.generateMissingGradesDetailsHTML(alert.data);
            case 'grade_anomaly':
                return this.generateAnomalyDetailsHTML(alert.data);
            default:
                return `<p>${alert.message}</p>`;
        }
    }

    // تفاصيل تنبيه عدم إدخال الدرجات
    generateMissingGradesDetailsHTML(data) {
        return `
            <div class="missing-grades-details">
                <p>الطلاب الذين لم يتم إدخال درجاتهم:</p>
                <div class="students-list">
                    ${data.map(item => `
                        <div class="student-item">
                            <div class="student-info">
                                <strong>${item.student.studentName}</strong>
                                <span class="student-class">${item.student.studentGrade} - ${item.student.studentSection}</span>
                            </div>
                            <div class="days-info">
                                ${typeof item.daysSince === 'number' ?
                                    `${item.daysSince} يوم منذ آخر إدخال` :
                                    item.daysSince
                                }
                            </div>
                            <div class="student-actions">
                                <button class="btn btn-sm btn-primary" onclick="goToStudentGrades('${item.student.id}')">
                                    إدخال الدرجات
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // تفاصيل تنبيه الدرجات الشاذة
    generateAnomalyDetailsHTML(data) {
        return `
            <div class="anomalies-details">
                <p>الدرجات الشاذة المكتشفة:</p>
                <div class="anomalies-list">
                    ${data.map(anomaly => `
                        <div class="anomaly-item ${anomaly.severity}">
                            <div class="anomaly-header">
                                <span class="anomaly-type">${this.getAnomalyTypeLabel(anomaly.type)}</span>
                                <span class="anomaly-severity ${anomaly.severity}">${this.getSeverityLabel(anomaly.severity)}</span>
                            </div>
                            <div class="anomaly-details">
                                <div class="student-info">
                                    <strong>${anomaly.student.studentName}</strong>
                                    <span>${anomaly.student.studentGrade} - ${anomaly.student.studentSection}</span>
                                </div>
                                <div class="grade-info">
                                    <span class="subject">${this.getSubjectLabel(anomaly.subject)}</span>
                                    <span class="grade">الدرجة: ${anomaly.grade}</span>
                                    ${this.generateAnomalySpecificInfo(anomaly)}
                                </div>
                            </div>
                            <div class="anomaly-actions">
                                <button class="btn btn-sm btn-warning" onclick="correctGrade('${anomaly.student.id}', '${anomaly.subject}')">
                                    تصحيح
                                </button>
                                <button class="btn btn-sm btn-secondary" onclick="ignoreAnomaly('${anomaly.student.id}', '${anomaly.subject}')">
                                    تجاهل
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // معلومات إضافية حسب نوع الشذوذ
    generateAnomalySpecificInfo(anomaly) {
        switch (anomaly.type) {
            case 'out_of_range':
                return `<span class="max-grade">الحد الأقصى: ${anomaly.maxGrade}</span>`;
            case 'sudden_change':
                return `
                    <span class="previous-grade">الدرجة السابقة: ${anomaly.previousGrade}</span>
                    <span class="change-percentage">التغيير: ${anomaly.changePercentage}%</span>
                `;
            case 'statistical_outlier':
                return `
                    <span class="class-mean">متوسط الصف: ${anomaly.classMean}</span>
                    <span class="z-score">الانحراف: ${anomaly.zScore}</span>
                `;
            default:
                return '';
        }
    }

    // عرض مراجعة الدرجات الشاذة
    showAnomaliesReview(alert) {
        // إنشاء واجهة مراجعة تفاعلية
        const reviewModal = document.createElement('div');
        reviewModal.className = 'anomalies-review-modal';
        reviewModal.innerHTML = `
            <div class="review-modal-content">
                <div class="review-header">
                    <h3>مراجعة الدرجات الشاذة</h3>
                    <button class="modal-close" onclick="this.closest('.anomalies-review-modal').remove()">✕</button>
                </div>
                <div class="review-body">
                    ${this.generateAnomaliesReviewHTML(alert.data)}
                </div>
                <div class="review-footer">
                    <button class="btn btn-success" onclick="alertsManager.applyAnomalyCorrections()">
                        تطبيق التصحيحات
                    </button>
                    <button class="btn btn-secondary" onclick="this.closest('.anomalies-review-modal').remove()">
                        إلغاء
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(reviewModal);
    }

    // إنشاء HTML مراجعة الدرجات الشاذة
    generateAnomaliesReviewHTML(anomalies) {
        return `
            <div class="anomalies-review">
                <div class="review-summary">
                    <h4>ملخص الدرجات الشاذة</h4>
                    <div class="summary-stats">
                        <div class="stat-item">
                            <span class="stat-label">إجمالي الدرجات الشاذة:</span>
                            <span class="stat-value">${anomalies.length}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">عالية الخطورة:</span>
                            <span class="stat-value">${anomalies.filter(a => a.severity === 'high').length}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">متوسطة الخطورة:</span>
                            <span class="stat-value">${anomalies.filter(a => a.severity === 'medium').length}</span>
                        </div>
                    </div>
                </div>
                <div class="anomalies-table">
                    <table class="review-table">
                        <thead>
                            <tr>
                                <th>الطالب</th>
                                <th>المادة</th>
                                <th>الدرجة</th>
                                <th>نوع الشذوذ</th>
                                <th>الخطورة</th>
                                <th>الإجراء المقترح</th>
                                <th>تصحيح</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${anomalies.map((anomaly, index) => `
                                <tr class="anomaly-row ${anomaly.severity}">
                                    <td>${anomaly.student.studentName}</td>
                                    <td>${this.getSubjectLabel(anomaly.subject)}</td>
                                    <td class="grade-cell">${anomaly.grade}</td>
                                    <td>${this.getAnomalyTypeLabel(anomaly.type)}</td>
                                    <td class="severity-cell ${anomaly.severity}">${this.getSeverityLabel(anomaly.severity)}</td>
                                    <td>${this.getSuggestedAction(anomaly)}</td>
                                    <td>
                                        <input type="number"
                                               class="correction-input"
                                               data-anomaly-index="${index}"
                                               placeholder="درجة مصححة"
                                               min="0"
                                               max="${this.getMaxGradeForSubject(anomaly.subject, anomaly.student.studentGrade)}">
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // التصحيح التلقائي للدرجات الشاذة
    autoCorrectAnomalies(alert) {
        const corrections = [];

        alert.data.forEach(anomaly => {
            let suggestedGrade = null;

            switch (anomaly.type) {
                case 'out_of_range':
                    if (anomaly.grade > anomaly.maxGrade) {
                        suggestedGrade = anomaly.maxGrade;
                    } else if (anomaly.grade < 0) {
                        suggestedGrade = 0;
                    }
                    break;
                case 'sudden_change':
                    // اقتراح متوسط بين الدرجة الحالية والسابقة
                    suggestedGrade = Math.round((anomaly.grade + anomaly.previousGrade) / 2);
                    break;
                case 'statistical_outlier':
                    // اقتراح الدرجة الأقرب للمتوسط
                    suggestedGrade = Math.round(anomaly.classMean);
                    break;
            }

            if (suggestedGrade !== null) {
                corrections.push({
                    student: anomaly.student,
                    subject: anomaly.subject,
                    originalGrade: anomaly.grade,
                    suggestedGrade: suggestedGrade,
                    reason: this.getAnomalyTypeLabel(anomaly.type)
                });
            }
        });

        if (corrections.length > 0) {
            this.showCorrectionsConfirmation(corrections);
        } else {
            this.showMessage('لا توجد تصحيحات تلقائية متاحة', 'info');
        }
    }

    // عرض تأكيد التصحيحات
    showCorrectionsConfirmation(corrections) {
        const confirmModal = document.createElement('div');
        confirmModal.className = 'corrections-confirm-modal';
        confirmModal.innerHTML = `
            <div class="confirm-modal-content">
                <div class="confirm-header">
                    <h3>تأكيد التصحيحات التلقائية</h3>
                </div>
                <div class="confirm-body">
                    <p>سيتم تطبيق التصحيحات التالية:</p>
                    <div class="corrections-list">
                        ${corrections.map(correction => `
                            <div class="correction-item">
                                <span class="student-name">${correction.student.studentName}</span>
                                <span class="subject">${this.getSubjectLabel(correction.subject)}</span>
                                <span class="grade-change">${correction.originalGrade} ← ${correction.suggestedGrade}</span>
                                <span class="reason">${correction.reason}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="confirm-footer">
                    <button class="btn btn-success" onclick="alertsManager.applyCorrections(${JSON.stringify(corrections).replace(/"/g, '&quot;')})">
                        تطبيق التصحيحات
                    </button>
                    <button class="btn btn-secondary" onclick="this.closest('.corrections-confirm-modal').remove()">
                        إلغاء
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(confirmModal);
    }

    // تطبيق التصحيحات
    async applyCorrections(corrections) {
        try {
            for (const correction of corrections) {
                await this.updateStudentGrade(
                    correction.student,
                    correction.subject,
                    correction.suggestedGrade
                );
            }

            this.showMessage(`تم تطبيق ${corrections.length} تصحيح بنجاح`, 'success');

            // إزالة النافذة المنبثقة
            const modal = document.querySelector('.corrections-confirm-modal');
            if (modal) modal.remove();

        } catch (error) {
            console.error('خطأ في تطبيق التصحيحات:', error);
            this.showMessage('خطأ في تطبيق التصحيحات', 'error');
        }
    }

    // تحديث درجة الطالب
    async updateStudentGrade(student, subject, newGrade) {
        try {
            // تحديث الدرجة في قاعدة البيانات
            await database.updateStudentGrade(
                student.id,
                student.studentGrade,
                student.studentSection,
                subject,
                newGrade
            );

            // تسجيل التغيير في السجل
            await database.logGradeChange({
                studentId: student.id,
                subject: subject,
                newGrade: newGrade,
                reason: 'تصحيح تلقائي للدرجة الشاذة',
                timestamp: new Date()
            });

        } catch (error) {
            throw new Error(`فشل في تحديث درجة ${student.studentName}: ${error.message}`);
        }
    }

    // دوال مساعدة للتسميات
    getAnomalyTypeLabel(type) {
        const labels = {
            out_of_range: 'خارج النطاق المسموح',
            sudden_change: 'تغيير مفاجئ',
            statistical_outlier: 'انحراف إحصائي'
        };
        return labels[type] || type;
    }

    getSeverityLabel(severity) {
        const labels = {
            high: 'عالية',
            medium: 'متوسطة',
            low: 'منخفضة'
        };
        return labels[severity] || severity;
    }

    getSubjectLabel(subject) {
        const labels = {
            homework: 'الواجبات',
            participation: 'المشاركة',
            quiz: 'الاختبارات القصيرة',
            midterm: 'منتصف الفصل',
            final: 'النهائي'
        };
        return labels[subject] || subject;
    }

    getSuggestedAction(anomaly) {
        switch (anomaly.type) {
            case 'out_of_range':
                return anomaly.grade > anomaly.maxGrade ?
                    `تقليل إلى ${anomaly.maxGrade}` :
                    'تصحيح إلى 0';
            case 'sudden_change':
                return 'مراجعة الدرجة';
            case 'statistical_outlier':
                return 'التحقق من صحة الدرجة';
            default:
                return 'مراجعة مطلوبة';
        }
    }

    // عرض إعدادات التنبيهات
    showAlertsSettings() {
        const settingsModal = document.createElement('div');
        settingsModal.className = 'alerts-settings-modal';
        settingsModal.innerHTML = `
            <div class="settings-modal-content">
                <div class="settings-header">
                    <h3>إعدادات التنبيهات</h3>
                    <button class="modal-close" onclick="this.closest('.alerts-settings-modal').remove()">✕</button>
                </div>
                <div class="settings-body">
                    ${this.generateSettingsHTML()}
                </div>
                <div class="settings-footer">
                    <button class="btn btn-success" onclick="alertsManager.saveSettingsFromModal()">
                        حفظ الإعدادات
                    </button>
                    <button class="btn btn-secondary" onclick="this.closest('.alerts-settings-modal').remove()">
                        إلغاء
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(settingsModal);
    }

    // إنشاء HTML الإعدادات
    generateSettingsHTML() {
        return `
            <div class="settings-tabs">
                <div class="tab-buttons">
                    <button class="tab-btn active" onclick="alertsManager.switchSettingsTab('missing-grades')">
                        عدم إدخال الدرجات
                    </button>
                    <button class="tab-btn" onclick="alertsManager.switchSettingsTab('anomalies')">
                        الدرجات الشاذة
                    </button>
                    <button class="tab-btn" onclick="alertsManager.switchSettingsTab('general')">
                        إعدادات عامة
                    </button>
                </div>

                <div class="tab-content">
                    <div id="missing-grades-tab" class="tab-panel active">
                        ${this.generateMissingGradesSettingsHTML()}
                    </div>
                    <div id="anomalies-tab" class="tab-panel">
                        ${this.generateAnomaliesSettingsHTML()}
                    </div>
                    <div id="general-tab" class="tab-panel">
                        ${this.generateGeneralSettingsHTML()}
                    </div>
                </div>
            </div>
        `;
    }

    // إعدادات تنبيهات عدم إدخال الدرجات
    generateMissingGradesSettingsHTML() {
        return `
            <div class="settings-section">
                <h4>إعدادات تنبيهات عدم إدخال الدرجات</h4>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="no-grades-enabled" ${this.settings.noGradesAlert.enabled ? 'checked' : ''}>
                        تفعيل تنبيهات عدم إدخال الدرجات
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">عدد الأيام قبل التنبيه:</label>
                    <input type="number" id="days-threshold" value="${this.settings.noGradesAlert.daysThreshold}" min="1" max="30">
                </div>

                <div class="setting-item">
                    <label class="setting-label">تكرار الفحص:</label>
                    <select id="check-frequency">
                        <option value="daily" ${this.settings.noGradesAlert.checkFrequency === 'daily' ? 'selected' : ''}>يومياً</option>
                        <option value="weekly" ${this.settings.noGradesAlert.checkFrequency === 'weekly' ? 'selected' : ''}>أسبوعياً</option>
                    </select>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="exclude-weekends" ${this.settings.noGradesAlert.excludeWeekends ? 'checked' : ''}>
                        استثناء عطل نهاية الأسبوع
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="exclude-holidays" ${this.settings.noGradesAlert.excludeHolidays ? 'checked' : ''}>
                        استثناء العطل الرسمية
                    </label>
                </div>
            </div>
        `;
    }

    // إعدادات تنبيهات الدرجات الشاذة
    generateAnomaliesSettingsHTML() {
        return `
            <div class="settings-section">
                <h4>إعدادات تنبيهات الدرجات الشاذة</h4>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="anomaly-enabled" ${this.settings.anomalyAlert.enabled ? 'checked' : ''}>
                        تفعيل تنبيهات الدرجات الشاذة
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">عتبة الانحراف المعياري:</label>
                    <input type="number" id="z-score-threshold" value="${this.settings.anomalyAlert.zScoreThreshold}" min="1" max="5" step="0.1">
                    <small>القيم الأعلى تعني حساسية أقل للشذوذ</small>
                </div>

                <div class="setting-item">
                    <label class="setting-label">نسبة التغيير المفاجئ (%):</label>
                    <input type="number" id="percentage-threshold" value="${this.settings.anomalyAlert.percentageThreshold}" min="10" max="100">
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="check-on-save" ${this.settings.anomalyAlert.checkOnSave ? 'checked' : ''}>
                        فحص عند حفظ الدرجات
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="check-on-import" ${this.settings.anomalyAlert.checkOnImport ? 'checked' : ''}>
                        فحص عند استيراد الدرجات
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="auto-correct-suggestions" ${this.settings.anomalyAlert.autoCorrectSuggestions ? 'checked' : ''}>
                        اقتراح تصحيحات تلقائية
                    </label>
                </div>
            </div>
        `;
    }

    // الإعدادات العامة
    generateGeneralSettingsHTML() {
        return `
            <div class="settings-section">
                <h4>الإعدادات العامة</h4>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="show-notifications" ${this.settings.general.showNotifications ? 'checked' : ''}>
                        عرض الإشعارات
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="play-sound" ${this.settings.general.playSound ? 'checked' : ''}>
                        تشغيل الأصوات
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="email-notifications" ${this.settings.general.emailNotifications ? 'checked' : ''}>
                        إشعارات البريد الإلكتروني
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">
                        <input type="checkbox" id="auto-mark-read" ${this.settings.general.autoMarkAsRead ? 'checked' : ''}>
                        تحديد التنبيهات كمقروءة تلقائياً
                    </label>
                </div>

                <div class="setting-item">
                    <label class="setting-label">الحد الأقصى للتنبيهات المعروضة:</label>
                    <input type="number" id="max-alerts-display" value="${this.settings.general.maxAlertsDisplay}" min="10" max="200">
                </div>
            </div>
        `;
    }

    // تبديل تبويب الإعدادات
    switchSettingsTab(tabName) {
        // إزالة الفئة النشطة من جميع التبويبات
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));

        // تفعيل التبويب المحدد
        document.querySelector(`[onclick="alertsManager.switchSettingsTab('${tabName}')"]`).classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }

    // حفظ الإعدادات من النافذة المنبثقة
    saveSettingsFromModal() {
        try {
            // إعدادات عدم إدخال الدرجات
            this.settings.noGradesAlert.enabled = document.getElementById('no-grades-enabled').checked;
            this.settings.noGradesAlert.daysThreshold = parseInt(document.getElementById('days-threshold').value);
            this.settings.noGradesAlert.checkFrequency = document.getElementById('check-frequency').value;
            this.settings.noGradesAlert.excludeWeekends = document.getElementById('exclude-weekends').checked;
            this.settings.noGradesAlert.excludeHolidays = document.getElementById('exclude-holidays').checked;

            // إعدادات الدرجات الشاذة
            this.settings.anomalyAlert.enabled = document.getElementById('anomaly-enabled').checked;
            this.settings.anomalyAlert.zScoreThreshold = parseFloat(document.getElementById('z-score-threshold').value);
            this.settings.anomalyAlert.percentageThreshold = parseInt(document.getElementById('percentage-threshold').value);
            this.settings.anomalyAlert.checkOnSave = document.getElementById('check-on-save').checked;
            this.settings.anomalyAlert.checkOnImport = document.getElementById('check-on-import').checked;
            this.settings.anomalyAlert.autoCorrectSuggestions = document.getElementById('auto-correct-suggestions').checked;

            // الإعدادات العامة
            this.settings.general.showNotifications = document.getElementById('show-notifications').checked;
            this.settings.general.playSound = document.getElementById('play-sound').checked;
            this.settings.general.emailNotifications = document.getElementById('email-notifications').checked;
            this.settings.general.autoMarkAsRead = document.getElementById('auto-mark-read').checked;
            this.settings.general.maxAlertsDisplay = parseInt(document.getElementById('max-alerts-display').value);

            // حفظ الإعدادات
            this.saveSettings();

            // إغلاق النافذة
            document.querySelector('.alerts-settings-modal').remove();

            this.showMessage('تم حفظ الإعدادات بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في حفظ الإعدادات:', error);
            this.showMessage('خطأ في حفظ الإعدادات', 'error');
        }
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

// إنشاء مثيل مدير التنبيهات
const alertsManager = new AlertsManager();

// دوال عامة للاستخدام
function initAlertsManager() {
    return alertsManager.init();
}

// تصدير المدير للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AlertsManager;
}
