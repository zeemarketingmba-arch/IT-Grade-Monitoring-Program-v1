// إدارة الطباعة الاحترافية
class PrintManager {
    constructor() {
        this.printSettings = {
            paperSize: 'A4',
            orientation: 'portrait',
            margins: '20mm',
            fontSize: '12pt',
            includeHeader: true,
            includeFooter: true,
            includeDate: true,
            includeLogo: false
        };
        
        this.templates = {
            studentsList: 'قائمة الطلاب',
            gradesList: 'كشف الدرجات',
            finalResults: 'النتائج النهائية',
            report: 'التقرير الإحصائي',
            certificate: 'الشهادة',
            receipt: 'إيصال'
        };
    }

    // تهيئة مدير الطباعة
    init() {
        this.loadPrintSettings();
        this.setupPrintStyles();
        console.log('تم تهيئة مدير الطباعة');
    }

    // تحميل إعدادات الطباعة
    loadPrintSettings() {
        const savedSettings = localStorage.getItem('printSettings');
        if (savedSettings) {
            this.printSettings = { ...this.printSettings, ...JSON.parse(savedSettings) };
        }
    }

    // حفظ إعدادات الطباعة
    savePrintSettings() {
        localStorage.setItem('printSettings', JSON.stringify(this.printSettings));
    }

    // إعداد أنماط الطباعة المحسنة
    setupPrintStyles() {
        const printStyles = `
            @media print {
                @page {
                    size: ${this.printSettings.paperSize} ${this.printSettings.orientation};
                    margin: ${this.printSettings.margins};
                }

                * {
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }

                body {
                    font-family: 'Times New Roman', 'Arial', serif;
                    font-size: ${this.printSettings.fontSize};
                    line-height: 1.3;
                    color: #000;
                    direction: rtl;
                    margin: 0;
                    padding: 0;
                    background: white;
                }

                .no-print {
                    display: none !important;
                }

                .print-only {
                    display: block !important;
                }

                .page-break {
                    page-break-before: always;
                }

                .avoid-break {
                    page-break-inside: avoid;
                }

                /* تحسين الجداول للطباعة الضيقة */
                table {
                    border-collapse: collapse;
                    width: 100%;
                    margin-bottom: 15px;
                    font-size: 10pt;
                    border: 2px solid #000;
                }

                table th {
                    border: 1px solid #000;
                    padding: 4px 2px;
                    text-align: center;
                    background-color: #e8e8e8 !important;
                    font-weight: bold;
                    font-size: 9pt;
                    vertical-align: middle;
                    word-wrap: break-word;
                }

                table td {
                    border: 1px solid #000;
                    padding: 3px 2px;
                    text-align: center;
                    font-size: 9pt;
                    vertical-align: middle;
                    word-wrap: break-word;
                }

                table td.text-right {
                    text-align: right;
                    padding-right: 5px;
                }

                table td.number {
                    font-weight: bold;
                    font-family: 'Arial', sans-serif;
                }

                /* رأس الصفحة الرسمي */
                .print-header {
                    text-align: center;
                    margin-bottom: 20px;
                    border-bottom: 3px double #000;
                    padding-bottom: 15px;
                    page-break-inside: avoid;
                }

                .ministry-logo {
                    width: 60px;
                    height: 60px;
                    margin: 0 auto 10px;
                    border: 2px solid #000;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 14pt;
                }

                .ministry-name {
                    font-size: 16pt;
                    font-weight: bold;
                    margin: 8px 0;
                    text-decoration: underline;
                }

                .school-name {
                    font-size: 14pt;
                    font-weight: bold;
                    margin: 5px 0;
                }

                .document-title {
                    font-size: 18pt;
                    font-weight: bold;
                    margin: 15px 0;
                    text-align: center;
                    text-decoration: underline;
                    text-underline-offset: 5px;
                }

                .document-subtitle {
                    font-size: 12pt;
                    margin: 10px 0;
                    font-style: italic;
                }

                /* معلومات الوثيقة */
                .document-info {
                    margin: 15px 0;
                    border: 1px solid #000;
                    padding: 8px;
                    background-color: #f9f9f9 !important;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 10px;
                    font-size: 10pt;
                }

                .info-item {
                    display: flex;
                    justify-content: space-between;
                    border-bottom: 1px dotted #666;
                    padding-bottom: 2px;
                }

                .info-label {
                    font-weight: bold;
                }

                .info-value {
                    font-weight: normal;
                }

                /* تذييل الصفحة */
                .print-footer {
                    position: fixed;
                    bottom: 10mm;
                    left: 0;
                    right: 0;
                    text-align: center;
                    font-size: 8pt;
                    border-top: 1px solid #000;
                    padding-top: 5px;
                    background: white;
                }

                /* قسم التوقيعات المحسن */
                .signature-section {
                    margin-top: 30px;
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 20px;
                    page-break-inside: avoid;
                }

                .signature-box {
                    text-align: center;
                    border: 1px solid #000;
                    padding: 15px 5px;
                    min-height: 60px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .signature-title {
                    font-weight: bold;
                    font-size: 10pt;
                    margin-bottom: 30px;
                }

                .signature-line {
                    border-top: 1px solid #000;
                    padding-top: 3px;
                    font-size: 8pt;
                }

                .signature-date {
                    font-size: 8pt;
                    margin-top: 5px;
                    color: #666;
                }

                /* تحسينات للطباعة الضيقة */
                .compact-table {
                    font-size: 8pt;
                }

                .compact-table th,
                .compact-table td {
                    padding: 2px 1px;
                    font-size: 8pt;
                }

                .grade-cell {
                    background-color: #f0f0f0 !important;
                    font-weight: bold;
                }

                .total-cell {
                    background-color: #e0e0e0 !important;
                    font-weight: bold;
                    font-size: 10pt;
                }

                /* رقم الصفحة */
                .page-number {
                    position: fixed;
                    bottom: 5mm;
                    left: 10mm;
                    font-size: 8pt;
                }

                .page-number:before {
                    content: "صفحة " counter(page);
                }

                /* ختم رسمي */
                .official-stamp {
                    position: absolute;
                    top: 20mm;
                    left: 20mm;
                    width: 80px;
                    height: 80px;
                    border: 2px solid #000;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 8pt;
                    font-weight: bold;
                    text-align: center;
                    opacity: 0.3;
                    transform: rotate(-15deg);
                }
            }
        `;
        
        // إضافة الأنماط إلى الصفحة
        const styleElement = document.getElementById('print-styles') || document.createElement('style');
        styleElement.id = 'print-styles';
        styleElement.textContent = printStyles;
        document.head.appendChild(styleElement);
    }

    // الحصول على الأنماط المضمنة للطباعة
    getInlineStyles() {
        return `
            @page {
                size: ${this.printSettings.paperSize} ${this.printSettings.orientation};
                margin: ${this.printSettings.margins};
            }

            * {
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
                print-color-adjust: exact !important;
            }

            body {
                font-family: 'Times New Roman', 'Arial', serif;
                font-size: ${this.printSettings.fontSize};
                line-height: 1.3;
                color: #000;
                direction: rtl;
                margin: 0;
                padding: 0;
                background: white;
            }

            table {
                border-collapse: collapse;
                width: 100%;
                margin-bottom: 15px;
                font-size: 10pt;
                border: 2px solid #000;
            }

            table th {
                border: 1px solid #000;
                padding: 4px 2px;
                text-align: center;
                background-color: #e8e8e8 !important;
                font-weight: bold;
                font-size: 9pt;
                vertical-align: middle;
                word-wrap: break-word;
            }

            table td {
                border: 1px solid #000;
                padding: 3px 2px;
                text-align: center;
                font-size: 9pt;
                vertical-align: middle;
                word-wrap: break-word;
            }

            table td.text-right {
                text-align: right;
                padding-right: 5px;
            }

            table td.number {
                font-weight: bold;
                font-family: 'Arial', sans-serif;
            }

            .print-header {
                text-align: center;
                margin-bottom: 20px;
                border-bottom: 3px double #000;
                padding-bottom: 15px;
                page-break-inside: avoid;
            }

            .ministry-logo {
                width: 60px;
                height: 60px;
                margin: 0 auto 10px;
                border: 2px solid #000;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 14pt;
            }

            .ministry-name {
                font-size: 16pt;
                font-weight: bold;
                margin: 8px 0;
                text-decoration: underline;
            }

            .school-name {
                font-size: 14pt;
                font-weight: bold;
                margin: 5px 0;
            }

            .document-title {
                font-size: 18pt;
                font-weight: bold;
                margin: 15px 0;
                text-align: center;
                text-decoration: underline;
                text-underline-offset: 5px;
            }

            .document-info {
                margin: 15px 0;
                border: 1px solid #000;
                padding: 8px;
                background-color: #f9f9f9 !important;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 10px;
                font-size: 10pt;
            }

            .info-item {
                display: flex;
                justify-content: space-between;
                border-bottom: 1px dotted #666;
                padding-bottom: 2px;
            }

            .info-label {
                font-weight: bold;
            }

            .signature-section {
                margin-top: 30px;
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 20px;
                page-break-inside: avoid;
            }

            .signature-box {
                text-align: center;
                border: 1px solid #000;
                padding: 15px 5px;
                min-height: 60px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
            }

            .signature-title {
                font-weight: bold;
                font-size: 10pt;
                margin-bottom: 30px;
            }

            .signature-line {
                border-top: 1px solid #000;
                padding-top: 3px;
                font-size: 8pt;
            }

            .signature-date {
                font-size: 8pt;
                margin-top: 5px;
                color: #666;
            }

            .compact-table {
                font-size: 8pt;
            }

            .compact-table th,
            .compact-table td {
                padding: 2px 1px;
                font-size: 8pt;
            }

            .avoid-break {
                page-break-inside: avoid;
            }

            .page-break {
                page-break-before: always;
            }

            .print-footer {
                position: fixed;
                bottom: 10mm;
                left: 0;
                right: 0;
                text-align: center;
                font-size: 8pt;
                border-top: 1px solid #000;
                padding-top: 5px;
                background: white;
            }

            .page-number {
                position: fixed;
                bottom: 5mm;
                left: 10mm;
                font-size: 8pt;
            }

            .page-number:before {
                content: "صفحة " counter(page);
            }

            .official-stamp {
                position: absolute;
                top: 20mm;
                left: 20mm;
                width: 80px;
                height: 80px;
                border: 2px solid #000;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 8pt;
                font-weight: bold;
                text-align: center;
                opacity: 0.3;
                transform: rotate(-15deg);
            }
        `;
    }

    // طباعة قائمة الطلاب
    async printStudentsList(grade = '', section = '') {
        try {
            const students = await database.getAllStudents();
            let filteredStudents = students;

            if (grade) {
                filteredStudents = filteredStudents.filter(s => s.studentGrade === grade);
            }
            if (section) {
                filteredStudents = filteredStudents.filter(s => s.studentSection === section);
            }

            const printContent = this.generateStudentsListHTML(filteredStudents, grade, section);
            this.openPrintPreview(printContent, 'قائمة الطلاب');

        } catch (error) {
            console.error('خطأ في طباعة قائمة الطلاب:', error);
            this.showMessage('خطأ في طباعة قائمة الطلاب', 'error');
        }
    }

    // طباعة كشف الدرجات
    async printGradesList(grade, section, semester) {
        if (!grade || !section || !semester) {
            this.showMessage('يرجى تحديد الصف والشعبة والفصل', 'error');
            return;
        }

        try {
            const students = await database.getAllStudents();
            const filteredStudents = students.filter(s => 
                s.studentGrade === grade && s.studentSection === section
            );

            // تحميل درجات الطلاب
            for (const student of filteredStudents) {
                const grades = await database.getStudentGrades(student.id, grade, section, semester);
                student.grades = grades || {};
                student.total = this.calculateTotal(student.grades);
                student.gradeInfo = this.getGradeInfo(student.total, grade);
            }

            const printContent = this.generateGradesListHTML(filteredStudents, grade, section, semester);
            this.openPrintPreview(printContent, 'كشف الدرجات');

        } catch (error) {
            console.error('خطأ في طباعة كشف الدرجات:', error);
            this.showMessage('خطأ في طباعة كشف الدرجات', 'error');
        }
    }

    // طباعة النتائج النهائية
    async printFinalResults(grade, section) {
        if (!grade || !section) {
            this.showMessage('يرجى تحديد الصف والشعبة', 'error');
            return;
        }

        try {
            const students = await database.getAllStudents();
            const filteredStudents = students.filter(s => 
                s.studentGrade === grade && s.studentSection === section
            );

            // تحميل درجات الفصلين
            for (const student of filteredStudents) {
                const firstSemesterGrades = await database.getStudentGrades(student.id, grade, section, 'الأول');
                const secondSemesterGrades = await database.getStudentGrades(student.id, grade, section, 'الثاني');
                
                student.firstSemesterTotal = this.calculateTotal(firstSemesterGrades || {});
                student.secondSemesterTotal = this.calculateTotal(secondSemesterGrades || {});
                student.finalTotal = student.firstSemesterTotal + student.secondSemesterTotal;
                student.gradeInfo = this.getGradeInfo(student.finalTotal, grade, true);
            }

            // ترتيب الطلاب حسب المجموع
            filteredStudents.sort((a, b) => b.finalTotal - a.finalTotal);
            filteredStudents.forEach((student, index) => {
                student.rank = index + 1;
            });

            const printContent = this.generateFinalResultsHTML(filteredStudents, grade, section);
            this.openPrintPreview(printContent, 'النتائج النهائية');

        } catch (error) {
            console.error('خطأ في طباعة النتائج النهائية:', error);
            this.showMessage('خطأ في طباعة النتائج النهائية', 'error');
        }
    }

    // طباعة التقرير الإحصائي
    async printStatisticalReport(reportData) {
        if (!reportData || reportData.length === 0) {
            this.showMessage('لا توجد بيانات للطباعة', 'error');
            return;
        }

        try {
            const printContent = this.generateStatisticalReportHTML(reportData);
            this.openPrintPreview(printContent, 'التقرير الإحصائي');

        } catch (error) {
            console.error('خطأ في طباعة التقرير:', error);
            this.showMessage('خطأ في طباعة التقرير', 'error');
        }
    }

    // طباعة شهادة طالب
    async printStudentCertificate(studentId, grade, section) {
        try {
            const students = await database.getAllStudents();
            const student = students.find(s => s.id === studentId);
            
            if (!student) {
                this.showMessage('لم يتم العثور على الطالب', 'error');
                return;
            }

            // تحميل درجات الطالب
            const firstSemesterGrades = await database.getStudentGrades(studentId, grade, section, 'الأول');
            const secondSemesterGrades = await database.getStudentGrades(studentId, grade, section, 'الثاني');
            
            student.firstSemesterTotal = this.calculateTotal(firstSemesterGrades || {});
            student.secondSemesterTotal = this.calculateTotal(secondSemesterGrades || {});
            student.finalTotal = student.firstSemesterTotal + student.secondSemesterTotal;
            student.gradeInfo = this.getGradeInfo(student.finalTotal, grade, true);

            const printContent = this.generateCertificateHTML(student, grade, section);
            this.openPrintPreview(printContent, 'شهادة الطالب');

        } catch (error) {
            console.error('خطأ في طباعة الشهادة:', error);
            this.showMessage('خطأ في طباعة الشهادة', 'error');
        }
    }

    // إنشاء HTML لقائمة الطلاب المحسنة
    generateStudentsListHTML(students, grade, section) {
        const institutionInfo = this.getInstitutionInfo();

        return `
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>قائمة الطلاب - ${grade || 'جميع الصفوف'} ${section || ''}</title>
                <style>${this.getInlineStyles()}</style>
            </head>
            <body>
                ${this.generatePrintHeader('كشف بأسماء الطلاب', institutionInfo, 'official')}

                <div class="document-info">
                    <div class="info-item">
                        <span class="info-label">الصف الدراسي:</span>
                        <span class="info-value">${grade || 'جميع الصفوف'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">الشعبة:</span>
                        <span class="info-value">${section || 'جميع الشعب'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">إجمالي عدد الطلاب:</span>
                        <span class="info-value">${students.length} طالب/طالبة</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">حالة القائمة:</span>
                        <span class="info-value">نهائية ومعتمدة</span>
                    </div>
                </div>

                <table class="compact-table avoid-break">
                    <thead>
                        <tr>
                            <th style="width: 40px;">م</th>
                            <th style="width: 200px;">اسم الطالب/الطالبة</th>
                            <th style="width: 80px;">الصف</th>
                            <th style="width: 60px;">الشعبة</th>
                            <th style="width: 80px;">تاريخ القيد</th>
                            <th style="width: 100px;">ملاحظات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${students.map((student, index) => `
                            <tr class="avoid-break">
                                <td class="number">${index + 1}</td>
                                <td class="text-right">${student.studentName}</td>
                                <td>${student.studentGrade}</td>
                                <td>${student.studentSection}</td>
                                <td>${new Date(student.createdAt || Date.now()).toLocaleDateString('en-GB')}</td>
                                <td style="border-left: 1px solid #000;"></td>
                            </tr>
                        `).join('')}

                        <!-- صفوف فارغة للإضافات المستقبلية -->
                        ${Array.from({length: Math.max(5, 25 - students.length)}, (_, i) => `
                            <tr class="avoid-break">
                                <td class="number">${students.length + i + 1}</td>
                                <td class="text-right" style="height: 20px;"></td>
                                <td></td>
                                <td></td>
                                <td></td>
                                <td></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <div style="margin: 20px 0; font-size: 10pt; border: 1px solid #000; padding: 10px; background: #f9f9f9;">
                    <strong>ملاحظات هامة:</strong><br>
                    • هذه القائمة معتمدة ومطابقة لسجلات المدرسة الرسمية<br>
                    • يُمنع التلاعب أو التعديل في هذه الوثيقة<br>
                    • صالحة للاستخدام الرسمي والإداري<br>
                    • تاريخ الإصدار: ${new Date().toLocaleDateString('en-GB')}
                </div>

                ${this.generateSignatureSection('official')}
                ${this.generatePrintFooter()}

                <div class="page-number"></div>
            </body>
            </html>
        `;
    }

    // إنشاء HTML لكشف الدرجات المحسن
    generateGradesListHTML(students, grade, section, semester) {
        const institutionInfo = this.getInstitutionInfo();
        const gradeComponents = this.getGradeComponents(grade);

        // حساب الإحصائيات
        const totalStudents = students.length;
        const passedStudents = students.filter(s => (s.total || 0) >= (gradeComponents.total * 0.5)).length;
        const averageGrade = totalStudents > 0 ?
            Math.round(students.reduce((sum, s) => sum + (s.total || 0), 0) / totalStudents) : 0;

        return `
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>كشف درجات - ${grade} ${section} - ${semester}</title>
                <style>${this.getInlineStyles()}</style>
            </head>
            <body>
                ${this.generatePrintHeader('كشف درجات الطلاب', institutionInfo, 'official')}

                <div class="document-info">
                    <div class="info-item">
                        <span class="info-label">الصف الدراسي:</span>
                        <span class="info-value">${grade}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">الشعبة:</span>
                        <span class="info-value">${section}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">الفصل الدراسي:</span>
                        <span class="info-value">${semester}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">عدد الطلاب:</span>
                        <span class="info-value">${totalStudents}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">المتوسط العام:</span>
                        <span class="info-value">${averageGrade}/${gradeComponents.total}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">نسبة النجاح:</span>
                        <span class="info-value">${totalStudents > 0 ? Math.round((passedStudents/totalStudents)*100) : 0}%</span>
                    </div>
                </div>

                <table class="compact-table avoid-break">
                    <thead>
                        <tr>
                            <th style="width: 30px;">م</th>
                            <th style="width: 150px;">اسم الطالب/الطالبة</th>
                            ${Object.entries(gradeComponents.components).map(([key, component]) =>
                                `<th style="width: 50px;">${component.name}<br><small>(${component.maxGrade})</small></th>`
                            ).join('')}
                            <th style="width: 60px;" class="total-cell">المجموع<br><small>(${gradeComponents.total})</small></th>
                            <th style="width: 70px;">النسبة<br><small>%</small></th>
                            <th style="width: 80px;">التقدير</th>
                            <th style="width: 40px;">المستوى</th>
                            <th style="width: 60px;">الحالة</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${students.map((student, index) => {
                            const total = student.total || 0;
                            const percentage = gradeComponents.total > 0 ? Math.round((total / gradeComponents.total) * 100) : 0;
                            const status = total >= (gradeComponents.total * 0.5) ? 'ناجح' : 'راسب';
                            const statusColor = status === 'ناجح' ? '#d4edda' : '#f8d7da';

                            return `
                            <tr class="avoid-break">
                                <td class="number">${index + 1}</td>
                                <td class="text-right">${student.studentName}</td>
                                ${Object.keys(gradeComponents.components).map(key => {
                                    const grade = student.grades[key] || 0;
                                    const maxGrade = gradeComponents.components[key].maxGrade;
                                    const gradeColor = grade >= (maxGrade * 0.8) ? '#d4edda' :
                                                     grade >= (maxGrade * 0.6) ? '#fff3cd' :
                                                     grade >= (maxGrade * 0.5) ? '#ffeaa7' : '#f8d7da';
                                    return `<td class="grade-cell" style="background-color: ${gradeColor} !important;">${grade}</td>`;
                                }).join('')}
                                <td class="total-cell number">${total}</td>
                                <td class="number">${percentage}%</td>
                                <td style="font-weight: bold; font-size: 8pt;">${student.gradeInfo?.gradeName || '-'}</td>
                                <td class="number">${student.gradeInfo?.gradeLevel || '-'}</td>
                                <td style="background-color: ${statusColor} !important; font-weight: bold;">${status}</td>
                            </tr>
                        `}).join('')}
                    </tbody>
                </table>

                <!-- ملخص الإحصائيات -->
                <div style="margin: 15px 0; font-size: 9pt; border: 1px solid #000; padding: 8px; background: #f0f8ff;">
                    <strong>ملخص إحصائي:</strong><br>
                    • إجمالي الطلاب: ${totalStudents} | الناجحون: ${passedStudents} | الراسبون: ${totalStudents - passedStudents}<br>
                    • نسبة النجاح: ${totalStudents > 0 ? Math.round((passedStudents/totalStudents)*100) : 0}% | المتوسط العام: ${averageGrade}/${gradeComponents.total}<br>
                    • أعلى درجة: ${students.length > 0 ? Math.max(...students.map(s => s.total || 0)) : 0} | أقل درجة: ${students.length > 0 ? Math.min(...students.map(s => s.total || 0)) : 0}
                </div>

                <!-- مفتاح الألوان -->
                <div style="margin: 10px 0; font-size: 8pt; border: 1px solid #000; padding: 5px;">
                    <strong>مفتاح الألوان:</strong>
                    <span style="background: #d4edda; padding: 2px 5px; margin: 0 5px;">ممتاز (80%+)</span>
                    <span style="background: #fff3cd; padding: 2px 5px; margin: 0 5px;">جيد (60-79%)</span>
                    <span style="background: #ffeaa7; padding: 2px 5px; margin: 0 5px;">مقبول (50-59%)</span>
                    <span style="background: #f8d7da; padding: 2px 5px; margin: 0 5px;">ضعيف (أقل من 50%)</span>
                </div>

                ${this.generateSignatureSection('official')}
                ${this.generatePrintFooter()}

                <div class="page-number"></div>
            </body>
            </html>
        `;
    }

    // إنشاء HTML للتقرير الإحصائي
    generateStatisticalReportHTML(reportData) {
        const institutionInfo = this.getInstitutionInfo();

        // حساب الإحصائيات
        const totalStudents = reportData.length;
        const gradesDistribution = {
            excellent: 0, veryGood: 0, good: 0,
            acceptable: 0, weak: 0, fail: 0
        };

        reportData.forEach(student => {
            if (student.finalEvaluation) {
                switch (student.finalEvaluation.gradeKey) {
                    case 'excellent': gradesDistribution.excellent++; break;
                    case 'veryGood': gradesDistribution.veryGood++; break;
                    case 'good': gradesDistribution.good++; break;
                    case 'acceptable': gradesDistribution.acceptable++; break;
                    case 'weak': gradesDistribution.weak++; break;
                    case 'fail': gradesDistribution.fail++; break;
                }
            }
        });

        const passedStudents = reportData.filter(s =>
            s.finalEvaluation && s.finalEvaluation.percentage >= 50
        ).length;
        const successRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;

        return `
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>التقرير الإحصائي</title>
            </head>
            <body>
                ${this.generatePrintHeader('التقرير الإحصائي', institutionInfo)}

                <div class="document-info">
                    <div><strong>إجمالي الطلاب:</strong> ${totalStudents}</div>
                    <div><strong>معدل النجاح:</strong> ${successRate}%</div>
                    <div><strong>معدل الرسوب:</strong> ${100 - successRate}%</div>
                </div>

                <h3 style="text-align: center; margin: 30px 0 20px 0;">توزيع التقديرات</h3>
                <table style="margin-bottom: 30px;">
                    <thead>
                        <tr>
                            <th>التقدير</th>
                            <th>المستوى</th>
                            <th>عدد الطلاب</th>
                            <th>النسبة المئوية</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>ممتاز</td>
                            <td>A</td>
                            <td>${gradesDistribution.excellent}</td>
                            <td>${totalStudents > 0 ? Math.round((gradesDistribution.excellent / totalStudents) * 100) : 0}%</td>
                        </tr>
                        <tr>
                            <td>جيد جداً</td>
                            <td>B</td>
                            <td>${gradesDistribution.veryGood}</td>
                            <td>${totalStudents > 0 ? Math.round((gradesDistribution.veryGood / totalStudents) * 100) : 0}%</td>
                        </tr>
                        <tr>
                            <td>جيد</td>
                            <td>C</td>
                            <td>${gradesDistribution.good}</td>
                            <td>${totalStudents > 0 ? Math.round((gradesDistribution.good / totalStudents) * 100) : 0}%</td>
                        </tr>
                        <tr>
                            <td>مقبول</td>
                            <td>D</td>
                            <td>${gradesDistribution.acceptable}</td>
                            <td>${totalStudents > 0 ? Math.round((gradesDistribution.acceptable / totalStudents) * 100) : 0}%</td>
                        </tr>
                        <tr>
                            <td>ضعيف</td>
                            <td>E</td>
                            <td>${gradesDistribution.weak}</td>
                            <td>${totalStudents > 0 ? Math.round((gradesDistribution.weak / totalStudents) * 100) : 0}%</td>
                        </tr>
                        <tr>
                            <td>راسب</td>
                            <td>F</td>
                            <td>${gradesDistribution.fail}</td>
                            <td>${totalStudents > 0 ? Math.round((gradesDistribution.fail / totalStudents) * 100) : 0}%</td>
                        </tr>
                    </tbody>
                </table>

                ${this.generateSignatureSection()}
                ${this.generatePrintFooter()}
            </body>
            </html>
        `;
    }

    // إنشاء HTML لشهادة الطالب
    generateCertificateHTML(student, grade, section) {
        const institutionInfo = this.getInstitutionInfo();

        return `
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>شهادة الطالب</title>
                <style>
                    body {
                        font-family: 'Arial', sans-serif;
                        text-align: center;
                        padding: 40px;
                        border: 5px solid #000;
                        margin: 20px;
                    }
                    .certificate-header {
                        margin-bottom: 40px;
                        border-bottom: 3px solid #000;
                        padding-bottom: 20px;
                    }
                    .certificate-title {
                        font-size: 28pt;
                        font-weight: bold;
                        margin: 20px 0;
                        color: #000;
                    }
                    .student-info {
                        font-size: 18pt;
                        margin: 30px 0;
                        line-height: 2;
                    }
                    .grades-summary {
                        margin: 40px 0;
                        font-size: 16pt;
                    }
                    .final-grade {
                        font-size: 24pt;
                        font-weight: bold;
                        color: #000;
                        margin: 30px 0;
                        padding: 20px;
                        border: 2px solid #000;
                    }
                </style>
            </head>
            <body>
                <div class="certificate-header">
                    <h2>${institutionInfo.directorate}</h2>
                    <h3>${institutionInfo.schoolName}</h3>
                </div>

                <h1 class="certificate-title">شـهـادة درجـات</h1>

                <div class="student-info">
                    <p><strong>اسم الطالب:</strong> ${student.studentName}</p>
                    <p><strong>الصف:</strong> ${grade} - <strong>الشعبة:</strong> ${section}</p>
                    <p><strong>المادة:</strong> ${institutionInfo.subject}</p>
                    <p><strong>العام الدراسي:</strong> ${institutionInfo.academicYear}</p>
                </div>

                <div class="grades-summary">
                    <p><strong>درجة الفصل الأول:</strong> ${student.firstSemesterTotal || 0}</p>
                    <p><strong>درجة الفصل الثاني:</strong> ${student.secondSemesterTotal || 0}</p>
                    <p><strong>المجموع الكلي:</strong> ${student.finalTotal || 0}</p>
                    <p><strong>النسبة المئوية:</strong> ${student.gradeInfo?.percentage || 0}%</p>
                </div>

                <div class="final-grade">
                    <p>التقدير النهائي: ${student.gradeInfo?.gradeName || 'غير محدد'}</p>
                    <p>المستوى: ${student.gradeInfo?.gradeLevel || 'غير محدد'}</p>
                </div>

                <div style="margin-top: 60px;">
                    <p><strong>تاريخ الإصدار:</strong> ${new Date().toLocaleDateString('en-GB')}</p>
                </div>

                ${this.generateSignatureSection()}
            </body>
            </html>
        `;
    }

    // إنشاء HTML للنتائج النهائية
    generateFinalResultsHTML(students, grade, section) {
        const institutionInfo = this.getInstitutionInfo();
        
        return `
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>النتائج النهائية</title>
            </head>
            <body>
                ${this.generatePrintHeader('النتائج النهائية', institutionInfo)}
                
                <div class="document-info">
                    <div><strong>الصف:</strong> ${grade}</div>
                    <div><strong>الشعبة:</strong> ${section}</div>
                    <div><strong>العام الدراسي:</strong> ${new Date().getFullYear()}</div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width: 50px;">الترتيب</th>
                            <th>اسم الطالب</th>
                            <th style="width: 80px;">الفصل الأول</th>
                            <th style="width: 80px;">الفصل الثاني</th>
                            <th style="width: 80px;">المجموع الكلي</th>
                            <th style="width: 80px;">النسبة المئوية</th>
                            <th style="width: 100px;">التقدير</th>
                            <th style="width: 60px;">المستوى</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${students.map(student => `
                            <tr>
                                <td style="font-weight: bold;">${student.rank}</td>
                                <td style="text-align: right;">${student.studentName}</td>
                                <td>${student.firstSemesterTotal || 0}</td>
                                <td>${student.secondSemesterTotal || 0}</td>
                                <td style="font-weight: bold;">${student.finalTotal || 0}</td>
                                <td>${student.gradeInfo?.percentage || 0}%</td>
                                <td style="font-weight: bold;">${student.gradeInfo?.gradeName || '-'}</td>
                                <td style="font-weight: bold;">${student.gradeInfo?.gradeLevel || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                ${this.generateSignatureSection()}
                ${this.generatePrintFooter()}
            </body>
            </html>
        `;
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
            excellent: { min: 90, max: 100, name: 'ممتاز', level: 'أ' },
            veryGood: { min: 80, max: 89, name: 'جيد جداً', level: 'ب' },
            good: { min: 70, max: 79, name: 'جيد', level: 'ج' },
            acceptable: { min: 60, max: 69, name: 'مقبول', level: 'د' },
            weak: { min: 50, max: 59, name: 'ضعيف', level: 'هـ' },
            fail: { min: 0, max: 49, name: 'راسب', level: 'و' }
        };

        for (const [key, grade] of Object.entries(gradingSystem)) {
            if (percentage >= grade.min && percentage <= grade.max) {
                return {
                    gradeName: grade.name,
                    gradeLevel: grade.level,
                    percentage: percentage
                };
            }
        }
        
        return { gradeName: 'راسب', gradeLevel: 'F', percentage: percentage };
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

    // الحصول على مكونات الدرجات
    getGradeComponents(grade) {
        const gradeNumber = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        }[grade];

        if (gradeNumber >= 1 && gradeNumber <= 4) {
            return {
                components: {
                    oral1: { name: 'شفوي 1', maxGrade: 10 },
                    oral2: { name: 'شفوي 2', maxGrade: 10 },
                    written1: { name: 'تحريري 1', maxGrade: 15 },
                    written2: { name: 'تحريري 2', maxGrade: 15 }
                },
                total: 50
            };
        } else {
            return {
                components: {
                    oral1: { name: 'شفوي 1', maxGrade: 20 },
                    oral2: { name: 'شفوي 2', maxGrade: 20 },
                    written1: { name: 'تحريري 1', maxGrade: 30 },
                    written2: { name: 'تحريري 2', maxGrade: 30 }
                },
                total: 100
            };
        }
    }

    // الحصول على معلومات المؤسسة
    getInstitutionInfo() {
        return {
            directorate: localStorage.getItem('directorate') || 'مديرية التربية والتعليم',
            schoolName: localStorage.getItem('schoolName') || 'اسم المدرسة',
            subject: localStorage.getItem('subject') || 'تقنية المعلومات',
            academicYear: localStorage.getItem('academicYear') || new Date().getFullYear()
        };
    }

    // إنشاء رأس الطباعة الرسمي المحسن
    generatePrintHeader(title, institutionInfo, documentType = 'report') {
        const currentDate = new Date();
        const documentNumber = this.generateDocumentNumber();

        return `
            <div class="print-header">
                ${this.printSettings.includeLogo ? `
                    <div class="ministry-logo">
                        <span>وزارة<br>التعليم</span>
                    </div>
                ` : ''}

                <div class="ministry-name">سلطنة عُمان</div>
                <div class="ministry-name">${institutionInfo.directorate}</div>
                <div class="school-name">${institutionInfo.schoolName}</div>

                <h1 class="document-title">${title}</h1>

                ${documentType === 'certificate' ? `
                    <div class="document-subtitle">شهادة رسمية معتمدة</div>
                ` : ''}

                <div class="document-info">
                    <div class="info-item">
                        <span class="info-label">المادة:</span>
                        <span class="info-value">${institutionInfo.subject}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">العام الدراسي:</span>
                        <span class="info-value">${institutionInfo.academicYear}</span>
                    </div>
                    ${this.printSettings.includeDate ? `
                        <div class="info-item">
                            <span class="info-label">التاريخ:</span>
                            <span class="info-value">${currentDate.toLocaleDateString('en-GB')}</span>
                        </div>
                    ` : ''}
                    <div class="info-item">
                        <span class="info-label">رقم الوثيقة:</span>
                        <span class="info-value">${documentNumber}</span>
                    </div>
                </div>

                ${documentType === 'official' ? `
                    <div class="official-stamp">
                        ختم<br>رسمي<br>معتمد
                    </div>
                ` : ''}
            </div>
        `;
    }

    // توليد رقم وثيقة
    generateDocumentNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${year}${month}${day}-${random}`;
    }

    // تنسيق التاريخ الميلادي
    formatGregorianDate(date) {
        const months = [
            'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
            'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
        ];
        const month = months[date.getMonth()];
        return `${date.getDate()} ${month} ${date.getFullYear()}م`;
    }

    // إنشاء قسم التوقيعات الرسمي المحسن
    generateSignatureSection(documentType = 'report') {
        const currentDate = new Date().toLocaleDateString('en-GB');

        if (documentType === 'certificate') {
            return `
                <div class="signature-section">
                    <div class="signature-box">
                        <div class="signature-title">مدير المدرسة</div>
                        <div class="signature-line">التوقيع</div>
                        <div class="signature-date">${currentDate}</div>
                    </div>
                    <div class="signature-box">
                        <div class="signature-title">معلم المادة</div>
                        <div class="signature-line">التوقيع</div>
                        <div class="signature-date">${currentDate}</div>
                    </div>
                    <div class="signature-box">
                        <div class="signature-title">ختم المدرسة</div>
                        <div class="signature-line">ختم المدرسة</div>
                        <div class="signature-date">${currentDate}</div>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="signature-section">
                    <div class="signature-box">
                        <div class="signature-title">إعداد</div>
                        <div class="signature-line">معلم المادة</div>
                        <div class="signature-date">${currentDate}</div>
                    </div>
                    
                    <div class="signature-box">
                        <div class="signature-title">اعتماد</div>
                        <div class="signature-line">مدير المدرسة</div>
                        <div class="signature-date">${currentDate}</div>
                    </div>
                </div>
            `;
        }
    }

    // إنشاء تذييل الطباعة
    generatePrintFooter() {
        if (!this.printSettings.includeFooter) return '';
        
        return `
            <div class="print-footer">
                <p>تم إنشاء هذا التقرير بواسطة نظام رصد درجات الطلاب - ${new Date().toLocaleDateString('en-GB')}</p>
            </div>
        `;
    }

    // فتح معاينة الطباعة
    openPrintPreview(content, title) {
        const printWindow = window.open('', '_blank', 'width=800,height=600');
        printWindow.document.write(content);
        printWindow.document.close();
        
        // إضافة أنماط الطباعة
        this.setupPrintStyles();
        
        // إضافة أزرار التحكم
        const controlsHTML = `
            <div class="no-print" style="position: fixed; top: 10px; right: 10px; z-index: 1000; background: white; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
                <button onclick="window.print()" style="margin-left: 5px; padding: 8px 15px; background: #007bff; color: white; border: none; border-radius: 3px; cursor: pointer;">طباعة</button>
                <button onclick="window.close()" style="padding: 8px 15px; background: #6c757d; color: white; border: none; border-radius: 3px; cursor: pointer;">إغلاق</button>
            </div>
        `;
        
        printWindow.document.body.insertAdjacentHTML('afterbegin', controlsHTML);
        
        // التركيز على النافذة الجديدة
        printWindow.focus();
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

// إنشاء مثيل من مدير الطباعة
const printManager = new PrintManager();

// تصدير الكلاس والمثيل للنطاق العام
window.PrintManager = PrintManager;
window.printManager = printManager;

// دوال عامة للاستخدام في HTML
function printStudentsList(grade = '', section = '') {
    printManager.printStudentsList(grade, section);
}

function printGradesList(grade, section, semester) {
    printManager.printGradesList(grade, section, semester);
}

function printFinalResults(grade, section) {
    printManager.printFinalResults(grade, section);
}

function printStatisticalReport(reportData) {
    printManager.printStatisticalReport(reportData);
}

function printStudentCertificate(studentId, grade, section) {
    printManager.printStudentCertificate(studentId, grade, section);
}
