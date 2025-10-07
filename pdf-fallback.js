// مدير PDF احتياطي بدون مكتبات خارجية
class PDFFallbackManager {
    constructor() {
        this.isInitialized = false;
    }

    // تهيئة المدير الاحتياطي
    async init() {
        try {
            console.log('تهيئة مدير PDF الاحتياطي...');
            this.isInitialized = true;
            console.log('تم تهيئة مدير PDF الاحتياطي بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير PDF الاحتياطي:', error);
            throw error;
        }
    }

    // تصدير قائمة الطلاب كـ HTML قابل للطباعة
    async exportStudentsList(students, grade = '', section = '') {
        try {
            const htmlContent = this.generateStudentsListHTML(students, grade, section);
            this.downloadHTML(htmlContent, `قائمة_الطلاب_${grade || 'جميع_الصفوف'}_${section || ''}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.html`);
            this.showMessage('تم إنشاء ملف HTML قابل للطباعة كـ PDF', 'success');
        } catch (error) {
            console.error('خطأ في تصدير قائمة الطلاب:', error);
            this.showMessage('خطأ في تصدير قائمة الطلاب', 'error');
        }
    }

    // تصدير كشف الدرجات
    async exportGradesList(students, grade, section, semester) {
        try {
            const htmlContent = this.generateGradesListHTML(students, grade, section, semester);
            this.downloadHTML(htmlContent, `كشف_الدرجات_${grade}_${section}_${semester}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.html`);
            this.showMessage('تم إنشاء ملف HTML قابل للطباعة كـ PDF', 'success');
        } catch (error) {
            console.error('خطأ في تصدير كشف الدرجات:', error);
            this.showMessage('خطأ في تصدير كشف الدرجات', 'error');
        }
    }

    // تصدير النتائج النهائية
    async exportFinalResults(students, grade, section) {
        try {
            const htmlContent = this.generateFinalResultsHTML(students, grade, section);
            this.downloadHTML(htmlContent, `النتائج_النهائية_${grade}_${section}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.html`);
            this.showMessage('تم إنشاء ملف HTML قابل للطباعة كـ PDF', 'success');
        } catch (error) {
            console.error('خطأ في تصدير النتائج النهائية:', error);
            this.showMessage('خطأ في تصدير النتائج النهائية', 'error');
        }
    }

    // تصدير شهادة طالب
    async exportStudentCertificate(student, grade, section, academicYear) {
        try {
            const htmlContent = this.generateCertificateHTML(student, grade, section, academicYear);
            this.downloadHTML(htmlContent, `شهادة_${student.studentName.replace(/\s+/g, '_')}_${grade}_${section}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.html`);
            this.showMessage('تم إنشاء شهادة HTML قابلة للطباعة كـ PDF', 'success');
        } catch (error) {
            console.error('خطأ في تصدير الشهادة:', error);
            this.showMessage('خطأ في تصدير الشهادة', 'error');
        }
    }

    // تصدير التقارير الإحصائية
    async exportStatisticsReport(statisticsData, filters = {}) {
        try {
            const htmlContent = this.generateStatisticsHTML(statisticsData, filters);
            this.downloadHTML(htmlContent, `التقرير_الإحصائي_${this.getFilterFileName(filters)}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.html`);
            this.showMessage('تم إنشاء تقرير HTML قابل للطباعة كـ PDF', 'success');
        } catch (error) {
            console.error('خطأ في تصدير التقرير الإحصائي:', error);
            this.showMessage('خطأ في تصدير التقرير الإحصائي', 'error');
        }
    }

    // إنشاء HTML لقائمة الطلاب
    generateStudentsListHTML(students, grade, section) {
        const title = 'قائمة الطلاب';
        const subtitle = `${grade ? `الصف: ${grade}` : 'جميع الصفوف'} ${section ? `- الشعبة: ${section}` : ''}`;
        
        let tableRows = '';
        students.forEach((student, index) => {
            tableRows += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${student.studentName || ''}</td>
                    <td>${student.studentGrade || ''}</td>
                    <td>${student.studentSection || ''}</td>
                    <td>${new Date(student.createdAt || Date.now()).toLocaleDateString('en-GB')}</td>
                </tr>
            `;
        });

        return this.generateHTMLTemplate(title, subtitle, `
            <div class="info-section">
                <p><strong>إجمالي عدد الطلاب:</strong> ${students.length}</p>
                <p><strong>تاريخ التصدير:</strong> ${new Date().toLocaleDateString('en-GB')}</p>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>م</th>
                        <th>اسم الطالب</th>
                        <th>الصف</th>
                        <th>الشعبة</th>
                        <th>تاريخ الإضافة</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        `);
    }

    // إنشاء HTML لكشف الدرجات
    generateGradesListHTML(students, grade, section, semester) {
        const title = 'كشف الدرجات';
        const subtitle = `الصف: ${grade} - الشعبة: ${section} - الفصل: ${semester}`;
        
        const totalStudents = students.length;
        const passedStudents = students.filter(s => (s.total || 0) >= 25).length;
        const averageGrade = totalStudents > 0 ? 
            Math.round(students.reduce((sum, s) => sum + (s.total || 0), 0) / totalStudents) : 0;
        
        let tableRows = '';
        students.forEach((student, index) => {
            tableRows += `
                <tr class="${(student.total || 0) >= 25 ? 'passed' : 'failed'}">
                    <td>${index + 1}</td>
                    <td>${student.studentName || ''}</td>
                    <td>${student.grades?.oral1 || 0}</td>
                    <td>${student.grades?.oral2 || 0}</td>
                    <td>${student.grades?.written1 || 0}</td>
                    <td>${student.grades?.written2 || 0}</td>
                    <td class="total">${student.total || 0}</td>
                    <td>${student.gradeInfo?.gradeName || ''}</td>
                    <td>${student.gradeInfo?.gradeLevel || ''}</td>
                    <td class="status">${(student.total || 0) >= 25 ? 'ناجح' : 'راسب'}</td>
                </tr>
            `;
        });

        return this.generateHTMLTemplate(title, subtitle, `
            <div class="info-section">
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="label">عدد الطلاب:</span>
                        <span class="value">${totalStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">الناجحون:</span>
                        <span class="value success">${passedStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">المتوسط:</span>
                        <span class="value">${averageGrade}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">معدل النجاح:</span>
                        <span class="value">${totalStudents > 0 ? Math.round((passedStudents/totalStudents)*100) : 0}%</span>
                    </div>
                </div>
            </div>
            <table class="data-table grades-table">
                <thead>
                    <tr>
                        <th>م</th>
                        <th>اسم الطالب</th>
                        <th>شفوي 1</th>
                        <th>شفوي 2</th>
                        <th>تحريري 1</th>
                        <th>تحريري 2</th>
                        <th>المجموع</th>
                        <th>التقدير</th>
                        <th>المستوى</th>
                        <th>الحالة</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        `);
    }

    // إنشاء HTML للنتائج النهائية
    generateFinalResultsHTML(students, grade, section) {
        const title = 'النتائج النهائية';
        const subtitle = `الصف: ${grade} - الشعبة: ${section}`;
        
        const totalStudents = students.length;
        const passedStudents = students.filter(s => (s.totalGrade || 0) >= 50).length;
        const averageGrade = totalStudents > 0 ? 
            Math.round(students.reduce((sum, s) => sum + (s.totalGrade || 0), 0) / totalStudents) : 0;
        
        let tableRows = '';
        students.forEach((student, index) => {
            tableRows += `
                <tr class="${(student.totalGrade || 0) >= 50 ? 'passed' : 'failed'}">
                    <td>${student.rank || index + 1}</td>
                    <td>${student.studentName || ''}</td>
                    <td>${student.firstSemesterTotal || 0}</td>
                    <td>${student.secondSemesterTotal || 0}</td>
                    <td class="total">${student.totalGrade || 0}</td>
                    <td>${student.percentage || 0}%</td>
                    <td>${student.gradeName || ''}</td>
                    <td>${student.gradeLevel || ''}</td>
                    <td class="status">${(student.totalGrade || 0) >= 50 ? 'ناجح' : 'راسب'}</td>
                </tr>
            `;
        });

        return this.generateHTMLTemplate(title, subtitle, `
            <div class="info-section">
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="label">عدد الطلاب:</span>
                        <span class="value">${totalStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">الناجحون:</span>
                        <span class="value success">${passedStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">المتوسط العام:</span>
                        <span class="value">${averageGrade}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">معدل النجاح:</span>
                        <span class="value">${totalStudents > 0 ? Math.round((passedStudents/totalStudents)*100) : 0}%</span>
                    </div>
                </div>
            </div>
            <table class="data-table final-results-table">
                <thead>
                    <tr>
                        <th>الترتيب</th>
                        <th>اسم الطالب</th>
                        <th>الفصل الأول</th>
                        <th>الفصل الثاني</th>
                        <th>المجموع الكلي</th>
                        <th>النسبة المئوية</th>
                        <th>التقدير</th>
                        <th>المستوى</th>
                        <th>الحالة</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        `);
    }

    // إنشاء HTML للشهادة
    generateCertificateHTML(student, grade, section, academicYear) {
        const title = 'شـهـادة درجـات';
        
        return `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>شهادة ${student.studentName}</title>
            ${this.getCertificateStyles()}
        </head>
        <body>
            <div class="certificate">
                <div class="certificate-border">
                    <div class="certificate-content">
                        <div class="header">
                            <h1>سلطنة عُمان</h1>
                            <h2>وزارة التربية والتعليم</h2>
                            <h3>مدرسة المعارف الخاصة</h3>
                        </div>
                        
                        <div class="certificate-title">
                            <h1>${title}</h1>
                        </div>
                        
                        <div class="student-info">
                            <p><strong>اسم الطالب:</strong> ${student.studentName}</p>
                            <p><strong>الصف:</strong> ${grade} - <strong>الشعبة:</strong> ${section}</p>
                            <p><strong>العام الدراسي:</strong> ${academicYear}</p>
                            <p><strong>المادة:</strong> تقنية المعلومات</p>
                        </div>
                        
                        <div class="grades-info">
                            <p><strong>درجة الفصل الأول:</strong> ${student.firstSemesterTotal || 0}</p>
                            <p><strong>درجة الفصل الثاني:</strong> ${student.secondSemesterTotal || 0}</p>
                            <p><strong>المجموع الكلي:</strong> ${student.finalTotal || 0}</p>
                            <p><strong>النسبة المئوية:</strong> ${student.percentage || 0}%</p>
                        </div>
                        
                        <div class="final-grade">
                            <div class="grade-box">
                                <p><strong>التقدير النهائي:</strong> ${student.gradeInfo?.gradeName || 'غير محدد'}</p>
                                <p><strong>المستوى:</strong> ${student.gradeInfo?.gradeLevel || 'غير محدد'}</p>
                            </div>
                        </div>
                        
                        <div class="issue-date">
                            <p><strong>تاريخ الإصدار:</strong> ${new Date().toLocaleDateString('en-GB')}</p>
                        </div>
                        
                        <div class="signatures">
                            <div class="signature">
                                <p>مدير المدرسة</p>
                                <div class="signature-line"></div>
                            </div>
                            <div class="seal">
                                <div class="seal-circle">الختم الرسمي</div>
                            </div>
                            <div class="signature">
                                <p>المعلم المسؤول</p>
                                <div class="signature-line"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="print-instructions">
                <p><strong>تعليمات الطباعة:</strong></p>
                <ul>
                    <li>اضغط Ctrl+P أو Cmd+P للطباعة</li>
                    <li>اختر "حفظ كـ PDF" من خيارات الطابعة</li>
                    <li>تأكد من اختيار حجم الورق A4</li>
                    <li>قم بإزالة الرؤوس والتذييلات</li>
                </ul>
            </div>
        </body>
        </html>
        `;
    }

    // إنشاء HTML للإحصائيات
    generateStatisticsHTML(statisticsData, filters) {
        const title = 'التقرير الإحصائي';
        const subtitle = this.getFilterDescription(filters);
        
        const totalStudents = statisticsData.length;
        const passedStudents = statisticsData.filter(s => s.status === 'ناجح').length;
        const failedStudents = totalStudents - passedStudents;
        const averageGrade = totalStudents > 0 ? 
            Math.round(statisticsData.reduce((sum, s) => sum + s.finalTotal, 0) / totalStudents) : 0;
        const successRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;
        
        const gradeDistribution = this.calculateGradeDistribution(statisticsData);
        
        let distributionRows = '';
        const grades = [
            { key: 'excellent', name: 'ممتاز (أ)' },
            { key: 'veryGood', name: 'جيد جداً (ب)' },
            { key: 'good', name: 'جيد (ج)' },
            { key: 'acceptable', name: 'مقبول (د)' },
            { key: 'weak', name: 'ضعيف (هـ)' },
            { key: 'fail', name: 'راسب (F)' }
        ];
        
        grades.forEach(grade => {
            const count = gradeDistribution[grade.key] || 0;
            const percentage = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
            distributionRows += `
                <tr>
                    <td>${grade.name}</td>
                    <td>${count}</td>
                    <td>${percentage}%</td>
                </tr>
            `;
        });

        return this.generateHTMLTemplate(title, subtitle, `
            <div class="info-section">
                <h3>الإحصائيات العامة</h3>
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="label">إجمالي الطلاب:</span>
                        <span class="value">${totalStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">الطلاب الناجحون:</span>
                        <span class="value success">${passedStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">الطلاب الراسبون:</span>
                        <span class="value fail">${failedStudents}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">معدل النجاح:</span>
                        <span class="value">${successRate}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">المتوسط العام:</span>
                        <span class="value">${averageGrade}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">أعلى درجة:</span>
                        <span class="value">${totalStudents > 0 ? Math.max(...statisticsData.map(s => s.finalTotal)) : 0}</span>
                    </div>
                </div>
            </div>
            
            <div class="distribution-section">
                <h3>توزيع التقديرات</h3>
                <table class="data-table distribution-table">
                    <thead>
                        <tr>
                            <th>التقدير</th>
                            <th>عدد الطلاب</th>
                            <th>النسبة المئوية</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${distributionRows}
                    </tbody>
                </table>
            </div>
        `);
    }

    // قالب HTML أساسي
    generateHTMLTemplate(title, subtitle, content) {
        return `
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${title}</title>
            ${this.getCommonStyles()}
        </head>
        <body>
            <div class="document">
                <div class="header">
                    <h1>${title}</h1>
                    ${subtitle ? `<h2>${subtitle}</h2>` : ''}
                    <div class="header-line"></div>
                </div>
                
                <div class="content">
                    ${content}
                </div>
                
                <div class="footer">
                    <div class="footer-line"></div>
                    <p>تم إنشاء هذا التقرير بواسطة نظام رصد درجات الطلاب - ${new Date().toLocaleDateString('en-GB')}</p>
                </div>
            </div>
            
            <div class="print-instructions">
                <p><strong>تعليمات التحويل إلى PDF:</strong></p>
                <ul>
                    <li>اضغط Ctrl+P أو Cmd+P للطباعة</li>
                    <li>اختر "حفظ كـ PDF" من خيارات الطابعة</li>
                    <li>تأكد من اختيار حجم الورق A4</li>
                    <li>قم بإزالة الرؤوس والتذييلات</li>
                </ul>
            </div>
        </body>
        </html>
        `;
    }

    // الأنماط المشتركة
    getCommonStyles() {
        return `
        <style>
            @media print {
                .print-instructions { display: none !important; }
                body { margin: 0; }
                .document { box-shadow: none; margin: 0; }
            }
            
            body {
                font-family: 'Arial', sans-serif;
                margin: 20px;
                direction: rtl;
                background: #f5f5f5;
                line-height: 1.6;
            }
            
            .document {
                background: white;
                max-width: 210mm;
                margin: 0 auto;
                padding: 20mm;
                box-shadow: 0 0 10px rgba(0,0,0,0.1);
                min-height: 297mm;
            }
            
            .header {
                text-align: center;
                margin-bottom: 30px;
            }
            
            .header h1 {
                color: #333;
                font-size: 24px;
                margin-bottom: 10px;
            }
            
            .header h2 {
                color: #666;
                font-size: 18px;
                margin-bottom: 20px;
            }
            
            .header-line {
                height: 2px;
                background: linear-gradient(to left, #667eea, #764ba2);
                margin: 20px 0;
            }
            
            .info-section {
                background: #f8f9fa;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 30px;
                border-right: 4px solid #667eea;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin-top: 15px;
            }
            
            .stat-item {
                display: flex;
                justify-content: space-between;
                padding: 10px;
                background: white;
                border-radius: 5px;
                border: 1px solid #e9ecef;
            }
            
            .stat-item .label {
                font-weight: 600;
                color: #495057;
            }
            
            .stat-item .value {
                font-weight: bold;
                color: #333;
            }
            
            .stat-item .value.success {
                color: #28a745;
            }
            
            .stat-item .value.fail {
                color: #dc3545;
            }
            
            .data-table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
                font-size: 14px;
            }
            
            .data-table th {
                background: #667eea;
                color: white;
                padding: 12px 8px;
                text-align: center;
                font-weight: bold;
                border: 1px solid #5a6fd8;
            }
            
            .data-table td {
                padding: 10px 8px;
                text-align: center;
                border: 1px solid #dee2e6;
            }
            
            .data-table tbody tr:nth-child(even) {
                background: #f8f9fa;
            }
            
            .data-table tbody tr:hover {
                background: #e8f4fd;
            }
            
            .data-table .total {
                font-weight: bold;
                color: #667eea;
            }
            
            .data-table .status {
                font-weight: bold;
            }
            
            .data-table tr.passed {
                background: rgba(40, 167, 69, 0.1);
            }
            
            .data-table tr.failed {
                background: rgba(220, 53, 69, 0.1);
            }
            
            .footer {
                margin-top: 50px;
                text-align: center;
                color: #666;
                font-size: 12px;
            }
            
            .footer-line {
                height: 1px;
                background: #dee2e6;
                margin: 20px 0;
            }
            
            .print-instructions {
                background: #fff3cd;
                border: 1px solid #ffeaa7;
                border-radius: 8px;
                padding: 20px;
                margin: 20px auto;
                max-width: 210mm;
                color: #856404;
            }
            
            .print-instructions h3 {
                margin-top: 0;
                color: #856404;
            }
            
            .print-instructions ul {
                margin: 10px 0;
                padding-right: 20px;
            }
            
            .print-instructions li {
                margin-bottom: 5px;
            }
        </style>
        `;
    }

    // أنماط الشهادة
    getCertificateStyles() {
        return `
        <style>
            @media print {
                .print-instructions { display: none !important; }
                body { margin: 0; }
                .certificate { box-shadow: none; margin: 0; }
            }
            
            body {
                font-family: 'Arial', sans-serif;
                margin: 20px;
                direction: rtl;
                background: #f5f5f5;
                line-height: 1.8;
            }
            
            .certificate {
                background: white;
                width: 210mm;
                height: 297mm;
                margin: 0 auto;
                box-shadow: 0 0 10px rgba(0,0,0,0.1);
                position: relative;
            }
            
            .certificate-border {
                border: 8px solid #667eea;
                height: 100%;
                margin: 15mm;
                position: relative;
            }
            
            .certificate-border::before {
                content: '';
                position: absolute;
                top: 10px;
                left: 10px;
                right: 10px;
                bottom: 10px;
                border: 2px solid #667eea;
            }
            
            .certificate-content {
                padding: 40px;
                height: calc(100% - 80px);
                display: flex;
                flex-direction: column;
                justify-content: space-between;
            }
            
            .header {
                text-align: center;
                margin-bottom: 30px;
            }
            
            .header h1 {
                font-size: 22px;
                color: #333;
                margin: 10px 0;
            }
            
            .header h2 {
                font-size: 20px;
                color: #555;
                margin: 8px 0;
            }
            
            .header h3 {
                font-size: 18px;
                color: #777;
                margin: 8px 0;
            }
            
            .certificate-title {
                text-align: center;
                margin: 30px 0;
            }
            
            .certificate-title h1 {
                font-size: 32px;
                color: #667eea;
                text-decoration: underline;
                text-underline-offset: 10px;
                text-decoration-thickness: 3px;
            }
            
            .student-info,
            .grades-info {
                margin: 25px 0;
                text-align: center;
            }
            
            .student-info p,
            .grades-info p {
                font-size: 18px;
                margin: 15px 0;
                color: #333;
            }
            
            .final-grade {
                text-align: center;
                margin: 30px 0;
            }
            
            .grade-box {
                border: 3px solid #667eea;
                padding: 20px;
                border-radius: 10px;
                background: #f8f9fa;
                display: inline-block;
                min-width: 300px;
            }
            
            .grade-box p {
                font-size: 20px;
                font-weight: bold;
                margin: 10px 0;
                color: #333;
            }
            
            .issue-date {
                text-align: center;
                margin: 30px 0;
            }
            
            .issue-date p {
                font-size: 16px;
                color: #666;
            }
            
            .signatures {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 50px;
            }
            
            .signature {
                text-align: center;
                flex: 1;
            }
            
            .signature p {
                font-size: 16px;
                font-weight: bold;
                color: #333;
                margin-bottom: 20px;
            }
            
            .signature-line {
                width: 120px;
                height: 2px;
                background: #333;
                margin: 0 auto;
            }
            
            .seal {
                flex: 1;
                text-align: center;
            }
            
            .seal-circle {
                width: 100px;
                height: 100px;
                border: 3px solid #667eea;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto;
                font-size: 12px;
                font-weight: bold;
                color: #667eea;
                text-align: center;
                line-height: 1.2;
            }
            
            .print-instructions {
                background: #fff3cd;
                border: 1px solid #ffeaa7;
                border-radius: 8px;
                padding: 20px;
                margin: 20px auto;
                max-width: 210mm;
                color: #856404;
            }
        </style>
        `;
    }

    // تحميل ملف HTML
    downloadHTML(htmlContent, fileName) {
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // حساب توزيع التقديرات
    calculateGradeDistribution(data) {
        const distribution = {
            excellent: 0, veryGood: 0, good: 0,
            acceptable: 0, weak: 0, fail: 0
        };

        data.forEach(student => {
            if (student.gradeInfo && student.gradeInfo.gradeKey) {
                distribution[student.gradeInfo.gradeKey]++;
            }
        });

        return distribution;
    }

    // الحصول على وصف الفلاتر
    getFilterDescription(filters) {
        const parts = [];
        if (filters.grade) parts.push(`الصف: ${filters.grade}`);
        if (filters.section) parts.push(`الشعبة: ${filters.section}`);
        if (filters.semester) parts.push(`الفصل: ${filters.semester}`);
        return parts.length > 0 ? parts.join(' - ') : 'جميع البيانات';
    }

    // الحصول على اسم ملف الفلاتر
    getFilterFileName(filters) {
        const parts = [];
        if (filters.grade) parts.push(filters.grade);
        if (filters.section) parts.push(filters.section);
        if (filters.semester) parts.push(filters.semester);
        return parts.length > 0 ? parts.join('_') : 'جميع_البيانات';
    }

    // تصدير التقرير الإحصائي (HTML)
    async exportReport(reportData) {
        try {
            const htmlContent = this.generateReportHTML(reportData);
            this.downloadHTML(htmlContent, `تقرير_الدرجات_${reportData.grade}_${reportData.section}`);
        } catch (error) {
            console.error('خطأ في تصدير التقرير:', error);
            throw error;
        }
    }

    // إنشاء HTML للتقرير
    generateReportHTML(reportData) {
        return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>تقرير الدرجات والإحصائيات</title>
    <style>
        @media print {
            body { margin: 0; }
            .no-print { display: none; }
            .page-break { page-break-before: always; }
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 20px;
            direction: rtl;
            background: white;
            color: #333;
            line-height: 1.6;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 10px;
        }

        .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: bold;
        }

        .header .subtitle {
            margin: 10px 0 0 0;
            font-size: 16px;
            opacity: 0.9;
        }

        .info-section {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #667eea;
        }

        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 15px 0;
        }

        .info-item {
            background: white;
            padding: 15px;
            border-radius: 5px;
            text-align: center;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }

        .info-item .label {
            font-size: 14px;
            color: #666;
            margin-bottom: 5px;
        }

        .info-item .value {
            font-size: 20px;
            font-weight: bold;
            color: #667eea;
        }

        .grades-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .grades-table th,
        .grades-table td {
            padding: 12px;
            text-align: center;
            border-bottom: 1px solid #eee;
        }

        .grades-table th {
            background: #667eea;
            color: white;
            font-weight: bold;
        }

        .grades-table tr:nth-child(even) {
            background: #f8f9fa;
        }

        .grades-table tr:hover {
            background: #e3f2fd;
        }

        .grade-excellent { background: #d4edda !important; color: #155724; }
        .grade-very-good { background: #d1ecf1 !important; color: #0c5460; }
        .grade-good { background: #fff3cd !important; color: #856404; }
        .grade-acceptable { background: #ffeaa7 !important; color: #856404; }
        .grade-weak { background: #f8d7da !important; color: #721c24; }
        .grade-fail { background: #f5c6cb !important; color: #721c24; }

        .footer {
            text-align: center;
            margin-top: 40px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            font-size: 12px;
            color: #666;
        }

        .print-instructions {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
            text-align: center;
        }

        .print-instructions h3 {
            color: #856404;
            margin: 0 0 10px 0;
        }

        .print-instructions p {
            margin: 5px 0;
            color: #856404;
        }
    </style>
</head>
<body>
    <div class="print-instructions no-print">
        <h3>📄 تعليمات التحويل إلى PDF</h3>
        <p><strong>1.</strong> اضغط Ctrl+P (أو Cmd+P على Mac)</p>
        <p><strong>2.</strong> اختر "حفظ كـ PDF" من قائمة الطابعة</p>
        <p><strong>3.</strong> تأكد من اختيار حجم الورق A4</p>
        <p><strong>4.</strong> قم بإزالة الرؤوس والتذييلات</p>
    </div>

    <div class="header">
        <h1>تقرير الدرجات والإحصائيات</h1>
        <div class="subtitle">
            ${reportData.grade} - ${reportData.section} - ${reportData.semester}
        </div>
        <div class="subtitle">
            تاريخ التقرير: ${new Date().toLocaleDateString('en-GB')}
        </div>
    </div>

    <div class="info-section">
        <h3>📊 الملخص العام</h3>
        <div class="info-grid">
            <div class="info-item">
                <div class="label">إجمالي الطلاب</div>
                <div class="value">${reportData.totalStudents}</div>
            </div>
            <div class="info-item">
                <div class="label">متوسط الدرجات</div>
                <div class="value">${reportData.average}</div>
            </div>
            <div class="info-item">
                <div class="label">معدل النجاح</div>
                <div class="value">${reportData.successRate}</div>
            </div>
            <div class="info-item">
                <div class="label">معدل الرسوب</div>
                <div class="value">${reportData.failureRate}</div>
            </div>
        </div>
    </div>

    <div class="info-section">
        <h3>📈 توزيع التقديرات</h3>
        <table class="grades-table">
            <thead>
                <tr>
                    <th>التقدير</th>
                    <th>العدد</th>
                    <th>النسبة المئوية</th>
                </tr>
            </thead>
            <tbody>
                <tr class="grade-excellent">
                    <td>ممتاز (A)</td>
                    <td>${reportData.gradeDistribution.excellent.count}</td>
                    <td>${reportData.gradeDistribution.excellent.percentage}</td>
                </tr>
                <tr class="grade-very-good">
                    <td>جيد جداً (B)</td>
                    <td>${reportData.gradeDistribution.veryGood.count}</td>
                    <td>${reportData.gradeDistribution.veryGood.percentage}</td>
                </tr>
                <tr class="grade-good">
                    <td>جيد (C)</td>
                    <td>${reportData.gradeDistribution.good.count}</td>
                    <td>${reportData.gradeDistribution.good.percentage}</td>
                </tr>
                <tr class="grade-acceptable">
                    <td>مقبول (D)</td>
                    <td>${reportData.gradeDistribution.acceptable.count}</td>
                    <td>${reportData.gradeDistribution.acceptable.percentage}</td>
                </tr>
                <tr class="grade-weak">
                    <td>ضعيف (E)</td>
                    <td>${reportData.gradeDistribution.weak.count}</td>
                    <td>${reportData.gradeDistribution.weak.percentage}</td>
                </tr>
                <tr class="grade-fail">
                    <td>راسب (F)</td>
                    <td>${reportData.gradeDistribution.fail.count}</td>
                    <td>${reportData.gradeDistribution.fail.percentage}</td>
                </tr>
            </tbody>
        </table>
    </div>

    <div class="footer">
        <p>تم إنشاء هذا التقرير بواسطة نظام رصد درجات الطلاب</p>
        <p>تاريخ الإنشاء: ${new Date().toLocaleDateString('en-GB')} - ${new Date().toLocaleTimeString('en-GB')}</p>
    </div>
</body>
</html>`;
    }

    // عرض رسالة
    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `pdf-fallback-message pdf-fallback-message-${type}`;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1002;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            font-family: 'Cairo', sans-serif;
            direction: rtl;
            text-align: right;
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
        }, 5000);
    }
}

// إنشاء مثيل من المدير الاحتياطي
const pdfFallbackManager = new PDFFallbackManager();

// تصدير للنطاق العام
window.PDFFallbackManager = PDFFallbackManager;
window.pdfFallbackManager = pdfFallbackManager;
