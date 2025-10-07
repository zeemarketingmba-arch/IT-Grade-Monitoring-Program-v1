// مدير الرسوم البيانية التفاعلية
class ChartsManager {
    constructor() {
        this.charts = {};
        this.isInitialized = false;
        this.chartColors = {
            excellent: '#28a745',
            veryGood: '#17a2b8', 
            good: '#ffc107',
            acceptable: '#fd7e14',
            weak: '#dc3545',
            fail: '#6c757d'
        };
    }

    // تهيئة مدير الرسوم البيانية
    async init() {
        try {
            // تحميل مكتبة Chart.js إذا لم تكن محملة
            await this.loadChartJS();
            
            // إعداد الخيارات الافتراضية
            this.setupDefaultOptions();
            
            this.isInitialized = true;
            console.log('تم تهيئة مدير الرسوم البيانية بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير الرسوم البيانية:', error);
            throw error;
        }
    }

    // تحميل مكتبة Chart.js
    async loadChartJS() {
        return new Promise((resolve, reject) => {
            // التحقق من وجود المكتبة
            if (typeof Chart !== 'undefined') {
                resolve();
                return;
            }

            // تحميل المكتبة من CDN
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js';
            script.onload = () => {
                console.log('تم تحميل مكتبة Chart.js بنجاح');
                resolve();
            };
            script.onerror = () => {
                console.error('فشل في تحميل مكتبة Chart.js');
                reject(new Error('فشل في تحميل مكتبة Chart.js'));
            };
            document.head.appendChild(script);
        });
    }

    // إعداد الخيارات الافتراضية
    setupDefaultOptions() {
        if (typeof Chart !== 'undefined') {
            Chart.defaults.font.family = 'Cairo, sans-serif';
            Chart.defaults.font.size = 14;
            Chart.defaults.color = '#495057';
            Chart.defaults.plugins.legend.rtl = true;
            Chart.defaults.plugins.legend.textDirection = 'rtl';
        }
    }

    // إنشاء رسم بياني دائري لتوزيع التقديرات
    createGradesDistributionPieChart(canvasId, data, title = 'توزيع التقديرات') {
        try {
            const canvas = document.getElementById(canvasId);
            if (!canvas) {
                throw new Error(`لم يتم العثور على العنصر: ${canvasId}`);
            }

            // تدمير الرسم السابق إذا كان موجوداً
            if (this.charts[canvasId]) {
                this.charts[canvasId].destroy();
            }

            const ctx = canvas.getContext('2d');
            
            // إعداد البيانات
            const chartData = {
                labels: ['ممتاز (أ)', 'جيد جداً (ب)', 'جيد (ج)', 'مقبول (د)', 'ضعيف (هـ)', 'راسب (و)'],
                datasets: [{
                    data: [
                        data.excellent || 0,
                        data.veryGood || 0,
                        data.good || 0,
                        data.acceptable || 0,
                        data.weak || 0,
                        data.fail || 0
                    ],
                    backgroundColor: [
                        this.chartColors.excellent,
                        this.chartColors.veryGood,
                        this.chartColors.good,
                        this.chartColors.acceptable,
                        this.chartColors.weak,
                        this.chartColors.fail
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            };

            // إعداد الخيارات
            const options = {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        color: '#333'
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                                return `${context.label}: ${context.parsed} طالب (${percentage}%)`;
                            }
                        },
                        titleFont: {
                            family: 'Cairo'
                        },
                        bodyFont: {
                            family: 'Cairo'
                        }
                    }
                }
            };

            // إنشاء الرسم البياني
            this.charts[canvasId] = new Chart(ctx, {
                type: 'pie',
                data: chartData,
                options: options
            });

            return this.charts[canvasId];

        } catch (error) {
            console.error('خطأ في إنشاء الرسم البياني الدائري:', error);
            throw error;
        }
    }

    // إنشاء رسم بياني عمودي لمقارنة الشعب
    createSectionsComparisonBarChart(canvasId, data, title = 'مقارنة أداء الشعب') {
        try {
            const canvas = document.getElementById(canvasId);
            if (!canvas) {
                throw new Error(`لم يتم العثور على العنصر: ${canvasId}`);
            }

            // تدمير الرسم السابق إذا كان موجوداً
            if (this.charts[canvasId]) {
                this.charts[canvasId].destroy();
            }

            const ctx = canvas.getContext('2d');
            
            // إعداد البيانات
            const sections = Object.keys(data);
            const averages = sections.map(section => data[section].average || 0);
            const passRates = sections.map(section => data[section].passRate || 0);

            const chartData = {
                labels: sections,
                datasets: [
                    {
                        label: 'المعدل العام',
                        data: averages,
                        backgroundColor: 'rgba(102, 126, 234, 0.8)',
                        borderColor: 'rgba(102, 126, 234, 1)',
                        borderWidth: 2,
                        yAxisID: 'y'
                    },
                    {
                        label: 'نسبة النجاح (%)',
                        data: passRates,
                        backgroundColor: 'rgba(40, 167, 69, 0.8)',
                        borderColor: 'rgba(40, 167, 69, 1)',
                        borderWidth: 2,
                        yAxisID: 'y1'
                    }
                ]
            };

            // إعداد الخيارات
            const options = {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        color: '#333'
                    },
                    legend: {
                        position: 'top',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        titleFont: {
                            family: 'Cairo'
                        },
                        bodyFont: {
                            family: 'Cairo'
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'الشعبة',
                            font: {
                                weight: 'bold'
                            }
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'المعدل العام',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: 0,
                        max: 100
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'نسبة النجاح (%)',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: 0,
                        max: 100,
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            };

            // إنشاء الرسم البياني
            this.charts[canvasId] = new Chart(ctx, {
                type: 'bar',
                data: chartData,
                options: options
            });

            return this.charts[canvasId];

        } catch (error) {
            console.error('خطأ في إنشاء الرسم البياني العمودي:', error);
            throw error;
        }
    }

    // إنشاء رسم بياني خطي لتطور الدرجات
    createGradesProgressLineChart(canvasId, data, title = 'تطور الدرجات عبر الفصول') {
        try {
            const canvas = document.getElementById(canvasId);
            if (!canvas) {
                throw new Error(`لم يتم العثور على العنصر: ${canvasId}`);
            }

            // تدمير الرسم السابق إذا كان موجوداً
            if (this.charts[canvasId]) {
                this.charts[canvasId].destroy();
            }

            const ctx = canvas.getContext('2d');
            
            // إعداد البيانات
            const chartData = {
                labels: ['الفصل الأول', 'الفصل الثاني'],
                datasets: data.map((student, index) => ({
                    label: student.name,
                    data: [student.firstSemester || 0, student.secondSemester || 0],
                    borderColor: this.getRandomColor(index),
                    backgroundColor: this.getRandomColor(index, 0.1),
                    borderWidth: 3,
                    fill: false,
                    tension: 0.4,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }))
            };

            // إعداد الخيارات
            const options = {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: title,
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        color: '#333'
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true,
                            font: {
                                size: 11
                            }
                        }
                    },
                    tooltip: {
                        titleFont: {
                            family: 'Cairo'
                        },
                        bodyFont: {
                            family: 'Cairo'
                        },
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y} درجة`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'الفصل الدراسي',
                            font: {
                                weight: 'bold'
                            }
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'الدرجة',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: 0,
                        max: 100
                    }
                }
            };

            // إنشاء الرسم البياني
            this.charts[canvasId] = new Chart(ctx, {
                type: 'line',
                data: chartData,
                options: options
            });

            return this.charts[canvasId];

        } catch (error) {
            console.error('خطأ في إنشاء الرسم البياني الخطي:', error);
            throw error;
        }
    }

    // الحصول على لون عشوائي
    getRandomColor(index, alpha = 1) {
        const colors = [
            `rgba(102, 126, 234, ${alpha})`,
            `rgba(40, 167, 69, ${alpha})`,
            `rgba(255, 193, 7, ${alpha})`,
            `rgba(253, 126, 20, ${alpha})`,
            `rgba(220, 53, 69, ${alpha})`,
            `rgba(23, 162, 184, ${alpha})`,
            `rgba(108, 117, 125, ${alpha})`,
            `rgba(111, 66, 193, ${alpha})`,
            `rgba(232, 62, 140, ${alpha})`,
            `rgba(13, 202, 240, ${alpha})`
        ];
        return colors[index % colors.length];
    }

    // تدمير رسم بياني محدد
    destroyChart(canvasId) {
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
            delete this.charts[canvasId];
        }
    }

    // تدمير جميع الرسوم البيانية
    destroyAllCharts() {
        Object.keys(this.charts).forEach(canvasId => {
            this.destroyChart(canvasId);
        });
    }

    // تحديث رسم بياني
    updateChart(canvasId, newData) {
        if (this.charts[canvasId]) {
            this.charts[canvasId].data = newData;
            this.charts[canvasId].update();
        }
    }

    // تصدير رسم بياني كصورة
    exportChartAsImage(canvasId, filename = 'chart.png') {
        if (this.charts[canvasId]) {
            const canvas = this.charts[canvasId].canvas;
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL();
            link.click();
        }
    }

    // عرض رسالة خطأ في حالة فشل تحميل المكتبة
    showChartError(containerId, message = 'خطأ في تحميل الرسم البياني') {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="chart-error">
                    <div class="error-icon">📊</div>
                    <h4>غير متاح</h4>
                    <p>${message}</p>
                    <small>تأكد من اتصال الإنترنت وحاول مرة أخرى</small>
                </div>
            `;
        }
    }
}

// إنشاء مثيل مدير الرسوم البيانية
const chartsManager = new ChartsManager();

// دوال عامة للاستخدام
function initCharts() {
    return chartsManager.init();
}

function createGradesDistributionChart(canvasId, data, title) {
    return chartsManager.createGradesDistributionPieChart(canvasId, data, title);
}

function createSectionsComparisonChart(canvasId, data, title) {
    return chartsManager.createSectionsComparisonBarChart(canvasId, data, title);
}

function createGradesProgressChart(canvasId, data, title) {
    return chartsManager.createGradesProgressLineChart(canvasId, data, title);
}

function destroyChart(canvasId) {
    chartsManager.destroyChart(canvasId);
}

function exportChart(canvasId, filename) {
    chartsManager.exportChartAsImage(canvasId, filename);
}

// تصدير المدير للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartsManager;
}
