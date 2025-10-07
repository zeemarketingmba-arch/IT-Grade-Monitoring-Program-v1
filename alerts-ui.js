// واجهة التنبيهات
class AlertsUI {
    constructor() {
        this.currentFilter = {
            type: '',
            severity: '',
            status: '',
            date: ''
        };
        this.isInitialized = false;
    }

    // تهيئة واجهة التنبيهات
    async init() {
        try {
            console.log('بدء تهيئة واجهة التنبيهات...');
            this.setupEventListeners();
            this.loadQuickSettings();
            this.updateAlertsDisplay();
            this.isInitialized = true;
            console.log('تم تهيئة واجهة التنبيهات بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة واجهة التنبيهات:', error);
            throw error;
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // تحديث العرض عند تغيير التنبيهات
        document.addEventListener('alertsUpdated', () => {
            this.updateAlertsDisplay();
        });

        // تحديث العداد عند تغيير التنبيهات
        document.addEventListener('alertCountChanged', () => {
            this.updateAlertsSummary();
        });
    }

    // تحميل الإعدادات السريعة
    loadQuickSettings() {
        if (typeof alertsManager !== 'undefined' && alertsManager.settings) {
            const settings = alertsManager.settings;
            
            document.getElementById('quick-notifications').checked = settings.general.showNotifications;
            document.getElementById('quick-sounds').checked = settings.general.playSound;
            document.getElementById('quick-missing-grades').checked = settings.noGradesAlert.enabled;
            document.getElementById('quick-anomalies').checked = settings.anomalyAlert.enabled;
        }
    }

    // تحديث عرض التنبيهات
    updateAlertsDisplay() {
        this.updateAlertsSummary();
        this.displayAlertsList();
    }

    // تحديث ملخص التنبيهات
    updateAlertsSummary() {
        if (typeof alertsManager === 'undefined') return;

        const alerts = alertsManager.alerts || [];
        const highPriority = alerts.filter(a => a.severity === 'error' && !a.isRead).length;
        const mediumPriority = alerts.filter(a => a.severity === 'warning' && !a.isRead).length;
        const totalAlerts = alerts.filter(a => !a.isRead).length;
        const resolvedAlerts = alerts.filter(a => a.isRead).length;

        // تحديث البطاقات
        const highPriorityElement = document.getElementById('high-priority-count');
        const mediumPriorityElement = document.getElementById('medium-priority-count');
        const totalAlertsElement = document.getElementById('total-alerts-count');
        const resolvedAlertsElement = document.getElementById('resolved-alerts-count');

        if (highPriorityElement) highPriorityElement.textContent = highPriority;
        if (mediumPriorityElement) mediumPriorityElement.textContent = mediumPriority;
        if (totalAlertsElement) totalAlertsElement.textContent = totalAlerts;
        if (resolvedAlertsElement) resolvedAlertsElement.textContent = resolvedAlerts;

        // تحديث عداد الشريط العلوي
        const counter = document.getElementById('alerts-counter');
        if (counter) {
            counter.textContent = totalAlerts;
            counter.style.display = totalAlerts > 0 ? 'block' : 'none';
        }

        // تحديث أيقونة التنبيهات
        const alertsIcon = document.getElementById('alerts-icon');
        if (alertsIcon) {
            alertsIcon.className = totalAlerts > 0 ? 'alerts-icon has-alerts' : 'alerts-icon';
        }
    }

    // عرض قائمة التنبيهات
    displayAlertsList() {
        const alertsList = document.getElementById('alerts-list');
        if (!alertsList || typeof alertsManager === 'undefined') return;

        const alerts = this.getFilteredAlerts();

        if (alerts.length === 0) {
            alertsList.innerHTML = `
                <div class="no-alerts-message">
                    <div class="no-alerts-icon">🔕</div>
                    <h4>لا توجد تنبيهات</h4>
                    <p>لا توجد تنبيهات تطابق المعايير المحددة.</p>
                </div>
            `;
            return;
        }

        alertsList.innerHTML = alerts.map(alert => this.createAlertHTML(alert)).join('');
    }

    // الحصول على التنبيهات المفلترة
    getFilteredAlerts() {
        if (typeof alertsManager === 'undefined') return [];

        let alerts = [...alertsManager.alerts];

        // فلترة حسب النوع
        if (this.currentFilter.type) {
            alerts = alerts.filter(a => a.type === this.currentFilter.type);
        }

        // فلترة حسب الأولوية
        if (this.currentFilter.severity) {
            alerts = alerts.filter(a => a.severity === this.currentFilter.severity);
        }

        // فلترة حسب الحالة
        if (this.currentFilter.status) {
            if (this.currentFilter.status === 'unread') {
                alerts = alerts.filter(a => !a.isRead);
            } else if (this.currentFilter.status === 'read') {
                alerts = alerts.filter(a => a.isRead);
            }
        }

        // فلترة حسب التاريخ
        if (this.currentFilter.date) {
            const now = new Date();
            alerts = alerts.filter(a => {
                const alertDate = new Date(a.timestamp);
                switch (this.currentFilter.date) {
                    case 'today':
                        return alertDate.toDateString() === now.toDateString();
                    case 'week':
                        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                        return alertDate >= weekAgo;
                    case 'month':
                        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                        return alertDate >= monthAgo;
                    default:
                        return true;
                }
            });
        }

        // ترتيب حسب التاريخ (الأحدث أولاً)
        alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        return alerts;
    }

    // إنشاء HTML للتنبيه
    createAlertHTML(alert) {
        const timeAgo = this.getTimeAgo(new Date(alert.timestamp));
        const severityClass = this.getSeverityClass(alert.severity);
        const typeLabel = this.getTypeLabel(alert.type);
        const severityLabel = this.getSeverityLabel(alert.severity);

        return `
            <div class="alert-item ${severityClass} ${alert.isRead ? 'read' : 'unread'}" data-alert-id="${alert.id}">
                <div class="alert-item-header">
                    <div class="alert-item-info">
                        <span class="alert-type-badge ${alert.type}">${typeLabel}</span>
                        <span class="alert-severity-badge ${alert.severity}">${severityLabel}</span>
                        <span class="alert-time">${timeAgo}</span>
                    </div>
                    <div class="alert-item-actions">
                        ${!alert.isRead ? '<span class="unread-indicator">●</span>' : ''}
                        <button class="alert-action-btn" onclick="alertsUI.toggleAlertDetails('${alert.id}')" title="عرض التفاصيل">
                            👁️
                        </button>
                        <button class="alert-action-btn" onclick="alertsUI.markAlertAsRead('${alert.id}')" title="تحديد كمقروء">
                            ✓
                        </button>
                        <button class="alert-action-btn danger" onclick="alertsUI.dismissAlert('${alert.id}')" title="حذف">
                            ✕
                        </button>
                    </div>
                </div>
                <div class="alert-item-content">
                    <h5 class="alert-title">${alert.title}</h5>
                    <p class="alert-message">${alert.message}</p>
                    ${alert.actions ? this.createAlertActionsHTML(alert) : ''}
                </div>
                <div class="alert-item-details" id="alert-details-${alert.id}" style="display: none;">
                    ${this.createAlertDetailsHTML(alert)}
                </div>
            </div>
        `;
    }

    // إنشاء HTML لإجراءات التنبيه
    createAlertActionsHTML(alert) {
        return `
            <div class="alert-actions-buttons">
                ${alert.actions.map(action => `
                    <button class="btn btn-sm btn-${action.type}" 
                            onclick="alertsManager.handleAlertAction('${alert.id}', '${action.id}')">
                        ${action.label}
                    </button>
                `).join('')}
            </div>
        `;
    }

    // إنشاء HTML لتفاصيل التنبيه
    createAlertDetailsHTML(alert) {
        switch (alert.type) {
            case 'missing_grades':
                return this.createMissingGradesDetailsHTML(alert.data);
            case 'grade_anomaly':
                return this.createAnomalyDetailsHTML(alert.data);
            default:
                return `<p>لا توجد تفاصيل إضافية متاحة.</p>`;
        }
    }

    // تفاصيل تنبيه عدم إدخال الدرجات
    createMissingGradesDetailsHTML(data) {
        if (!data || data.length === 0) return '<p>لا توجد بيانات متاحة.</p>';

        return `
            <div class="alert-details-content">
                <h6>الطلاب المتأثرون (${data.length}):</h6>
                <div class="affected-students">
                    ${data.slice(0, 5).map(item => `
                        <div class="student-detail">
                            <span class="student-name">${item.student.studentName}</span>
                            <span class="student-class">${item.student.studentGrade} - ${item.student.studentSection}</span>
                            <span class="days-since">${typeof item.daysSince === 'number' ? item.daysSince + ' يوم' : item.daysSince}</span>
                        </div>
                    `).join('')}
                    ${data.length > 5 ? `<p class="more-students">و ${data.length - 5} طالب آخر...</p>` : ''}
                </div>
            </div>
        `;
    }

    // تفاصيل تنبيه الدرجات الشاذة
    createAnomalyDetailsHTML(data) {
        if (!data || data.length === 0) return '<p>لا توجد بيانات متاحة.</p>';

        return `
            <div class="alert-details-content">
                <h6>الدرجات الشاذة المكتشفة (${data.length}):</h6>
                <div class="anomalies-summary">
                    ${data.slice(0, 3).map(anomaly => `
                        <div class="anomaly-detail">
                            <span class="student-name">${anomaly.student.studentName}</span>
                            <span class="subject">${this.getSubjectLabel(anomaly.subject)}</span>
                            <span class="grade">الدرجة: ${anomaly.grade}</span>
                            <span class="anomaly-type">${this.getAnomalyTypeLabel(anomaly.type)}</span>
                        </div>
                    `).join('')}
                    ${data.length > 3 ? `<p class="more-anomalies">و ${data.length - 3} درجة شاذة أخرى...</p>` : ''}
                </div>
            </div>
        `;
    }

    // تبديل عرض تفاصيل التنبيه
    toggleAlertDetails(alertId) {
        const detailsElement = document.getElementById(`alert-details-${alertId}`);
        if (detailsElement) {
            const isVisible = detailsElement.style.display !== 'none';
            detailsElement.style.display = isVisible ? 'none' : 'block';
        }
    }

    // تحديد التنبيه كمقروء
    markAlertAsRead(alertId) {
        if (typeof alertsManager !== 'undefined') {
            alertsManager.dismissAlert(alertId);
            this.updateAlertsDisplay();
        }
    }

    // رفض التنبيه
    dismissAlert(alertId) {
        if (typeof alertsManager !== 'undefined') {
            alertsManager.dismissAlert(alertId);
            this.updateAlertsDisplay();
        }
    }

    // دوال مساعدة للتسميات
    getSeverityClass(severity) {
        const classes = {
            error: 'high-priority',
            warning: 'medium-priority',
            info: 'low-priority'
        };
        return classes[severity] || 'low-priority';
    }

    getTypeLabel(type) {
        const labels = {
            missing_grades: 'عدم إدخال درجات',
            grade_anomaly: 'درجات شاذة',
            system: 'النظام',
            info: 'معلومات'
        };
        return labels[type] || type;
    }

    getSeverityLabel(severity) {
        const labels = {
            error: 'عالية',
            warning: 'متوسطة',
            info: 'منخفضة'
        };
        return labels[severity] || severity;
    }

    getAnomalyTypeLabel(type) {
        const labels = {
            out_of_range: 'خارج النطاق',
            sudden_change: 'تغيير مفاجئ',
            statistical_outlier: 'انحراف إحصائي'
        };
        return labels[type] || type;
    }

    getSubjectLabel(subject) {
        const labels = {
            homework: 'الواجبات',
            participation: 'المشاركة',
            quiz: 'الاختبارات',
            midterm: 'منتصف الفصل',
            final: 'النهائي'
        };
        return labels[subject] || subject;
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'الآن';
        if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
        if (diffHours < 24) return `منذ ${diffHours} ساعة`;
        if (diffDays < 7) return `منذ ${diffDays} يوم`;
        return date.toLocaleDateString('ar-SA');
    }
}

// إنشاء مثيل واجهة التنبيهات
const alertsUI = new AlertsUI();

// دوال عامة للاستخدام في HTML
function showAlertsPanel() {
    // التبديل إلى تبويب التنبيهات
    const alertsTab = document.querySelector('[onclick="openTab(event, \'alerts-tab\')"]');
    if (alertsTab) {
        alertsTab.click();
    }
}

function filterAlerts() {
    // تحديث الفلاتر
    alertsUI.currentFilter.type = document.getElementById('alert-type-filter').value;
    alertsUI.currentFilter.severity = document.getElementById('alert-severity-filter').value;
    alertsUI.currentFilter.status = document.getElementById('alert-status-filter').value;
    alertsUI.currentFilter.date = document.getElementById('alert-date-filter').value;
    
    // تحديث العرض
    alertsUI.displayAlertsList();
}

function markAllAlertsAsRead() {
    if (typeof alertsManager !== 'undefined') {
        alertsManager.alerts.forEach(alert => {
            if (!alert.isRead) {
                alert.isRead = true;
            }
        });
        alertsManager.saveAlerts();
        alertsUI.updateAlertsDisplay();
        showMessage('تم تحديد جميع التنبيهات كمقروءة', 'success');
    }
}

function clearOldAlerts() {
    if (typeof alertsManager !== 'undefined') {
        const thirtyDaysAgo = new Date(Date.now() - (30 * 24 * 60 * 60 * 1000));
        const oldAlertsCount = alertsManager.alerts.filter(alert => new Date(alert.timestamp) < thirtyDaysAgo).length;
        
        if (oldAlertsCount === 0) {
            showMessage('لا توجد تنبيهات قديمة لحذفها', 'info');
            return;
        }
        
        if (confirm(`هل تريد حذف ${oldAlertsCount} تنبيه قديم؟`)) {
            alertsManager.cleanOldAlerts();
            alertsManager.saveAlerts();
            alertsUI.updateAlertsDisplay();
            showMessage(`تم حذف ${oldAlertsCount} تنبيه قديم`, 'success');
        }
    }
}

function refreshAlerts() {
    if (typeof alertsManager !== 'undefined') {
        alertsManager.checkForMissingGrades();
        alertsUI.updateAlertsDisplay();
        showMessage('تم تحديث التنبيهات', 'success');
    }
}

function toggleQuickSetting(settingName) {
    if (typeof alertsManager === 'undefined') return;

    const checkbox = document.getElementById(`quick-${settingName.toLowerCase().replace(/([A-Z])/g, '-$1')}`);
    if (!checkbox) return;

    switch (settingName) {
        case 'notifications':
            alertsManager.settings.general.showNotifications = checkbox.checked;
            break;
        case 'sounds':
            alertsManager.settings.general.playSound = checkbox.checked;
            break;
        case 'missingGrades':
            alertsManager.settings.noGradesAlert.enabled = checkbox.checked;
            break;
        case 'anomalies':
            alertsManager.settings.anomalyAlert.enabled = checkbox.checked;
            break;
    }

    alertsManager.saveSettings();
    showMessage('تم حفظ الإعداد', 'success');
}

// تهيئة واجهة التنبيهات
function initAlertsUI() {
    return alertsUI.init();
}

// تصدير واجهة التنبيهات للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AlertsUI;
}
