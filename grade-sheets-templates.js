// مدير قوالب كشوف الدرجات
class GradeSheetsTemplatesManager {
    constructor() {
        this.templates = {};
        this.isInitialized = false;
        this.currentTemplate = null;
        this.gradeData = null;
    }

    // تهيئة مدير قوالب كشوف الدرجات
    async init() {
        try {
            console.log('بدء تهيئة مدير قوالب كشوف الدرجات...');
            this.setupTemplates();
            this.setupEventListeners();
            this.isInitialized = true;
            console.log('تم تهيئة مدير قوالب كشوف الدرجات بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير قوالب كشوف الدرجات:', error);
            throw error;
        }
    }

    // إعداد القوالب
    setupTemplates() {
        this.templates = {
            elementary: {
                name: 'كشف درجات المرحلة الابتدائية',
                description: 'كشف مخصص للصفوف الابتدائية (1-6) مع تقييم مبسط',
                grades: ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'],
                style: 'elementary',
                maxGrade: 50,
                subjects: [
                    { key: 'homework', name: 'الواجبات', max: 10 },
                    { key: 'participation', name: 'المشاركة', max: 10 },
                    { key: 'quiz', name: 'الاختبارات', max: 15 },
                    { key: 'final', name: 'النهائي', max: 15 }
                ],
                colors: {
                    primary: '#4CAF50',
                    secondary: '#81C784',
                    accent: '#FFC107'
                }
            },
            intermediate: {
                name: 'كشف درجات المرحلة المتوسطة',
                description: 'كشف مخصص للصفوف المتوسطة (7-9) مع تقييم متوسط',
                grades: ['السابع', 'الثامن', 'التاسع'],
                style: 'intermediate',
                maxGrade: 100,
                subjects: [
                    { key: 'homework', name: 'الواجبات', max: 20 },
                    { key: 'participation', name: 'المشاركة', max: 10 },
                    { key: 'quiz', name: 'الاختبارات', max: 20 },
                    { key: 'midterm', name: 'منتصف الفصل', max: 25 },
                    { key: 'final', name: 'النهائي', max: 25 }
                ],
                colors: {
                    primary: '#2196F3',
                    secondary: '#64B5F6',
                    accent: '#FF9800'
                }
            },
            secondary: {
                name: 'كشف درجات المرحلة الثانوية',
                description: 'كشف مخصص للصفوف الثانوية (10-12) مع تقييم شامل',
                grades: ['العاشر', 'الحادي عشر', 'الثاني عشر'],
                style: 'secondary',
                maxGrade: 100,
                subjects: [
                    { key: 'homework', name: 'الواجبات', max: 20 },
                    { key: 'participation', name: 'المشاركة', max: 10 },
                    { key: 'quiz', name: 'الاختبارات', max: 20 },
                    { key: 'midterm', name: 'منتصف الفصل', max: 25 },
                    { key: 'final', name: 'النهائي', max: 25 }
                ],
                colors: {
                    primary: '#9C27B0',
                    secondary: '#BA68C8',
                    accent: '#E91E63'
                }
            },
            detailed: {
                name: 'كشف الدرجات المفصل',
                description: 'كشف شامل مع جميع التفاصيل لجميع المراحل',
                grades: 'all',
                style: 'detailed',
                maxGrade: 100,
                subjects: [
                    { key: 'homework', name: 'الواجبات المنزلية', max: 20 },
                    { key: 'participation', name: 'المشاركة الصفية', max: 10 },
                    { key: 'quiz', name: 'الاختبارات القصيرة', max: 20 },
                    { key: 'midterm', name: 'اختبار منتصف الفصل', max: 25 },
                    { key: 'final', name: 'الاختبار النهائي', max: 25 }
                ],
                colors: {
                    primary: '#607D8B',
                    secondary: '#90A4AE',
                    accent: '#00BCD4'
                }
            },
            summary: {
                name: 'كشف الدرجات المختصر',
                description: 'كشف مبسط يركز على النتائج النهائية',
                grades: 'all',
                style: 'summary',
                maxGrade: 100,
                subjects: [
                    { key: 'firstSemester', name: 'الفصل الأول', max: 50 },
                    { key: 'secondSemester', name: 'الفصل الثاني', max: 50 }
                ],
                colors: {
                    primary: '#795548',
                    secondary: '#A1887F',
                    accent: '#FF5722'
                }
            },
            comparative: {
                name: 'كشف المقارنة بين الفصول',
                description: 'كشف يقارن أداء الطلاب بين الفصلين',
                grades: 'all',
                style: 'comparative',
                maxGrade: 100,
                subjects: [
                    { key: 'firstTotal', name: 'مجموع الفصل الأول', max: 100 },
                    { key: 'secondTotal', name: 'مجموع الفصل الثاني', max: 100 },
                    { key: 'improvement', name: 'التحسن', max: null }
                ],
                colors: {
                    primary: '#3F51B5',
                    secondary: '#7986CB',
                    accent: '#FFD700'
                }
            }
        };
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // أزرار اختيار القوالب
        const templateButtons = document.querySelectorAll('.grade-sheet-template-selector');
        templateButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const templateId = e.target.dataset.template;
                this.selectTemplate(templateId);
            });
        });

        // أزرار إنشاء كشوف الدرجات
        const generateBtn = document.getElementById('generate-grade-sheet-btn');
        const previewBtn = document.getElementById('preview-grade-sheet-btn');
        const exportBtn = document.getElementById('export-grade-sheet-btn');

        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateGradeSheet());
        }

        if (previewBtn) {
            previewBtn.addEventListener('click', () => this.previewGradeSheet());
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportGradeSheet());
        }
    }

    // اختيار قالب
    selectTemplate(templateId) {
        if (this.templates[templateId]) {
            this.currentTemplate = templateId;
            this.updateTemplatePreview();
            this.showMessage(`تم اختيار قالب: ${this.templates[templateId].name}`, 'success');
        }
    }

    // تحديث معاينة القالب
    updateTemplatePreview() {
        const previewContainer = document.getElementById('grade-sheet-template-preview');
        if (previewContainer && this.currentTemplate) {
            const template = this.templates[this.currentTemplate];
            previewContainer.innerHTML = this.generateTemplatePreviewHTML(template);
            previewContainer.style.display = 'block';
        }
    }

    // إنشاء معاينة القالب
    generateTemplatePreviewHTML(template) {
        return `
            <div class="grade-sheet-template-preview ${template.style}">
                <div class="template-header">
                    <h3>${template.name}</h3>
                    <p>${template.description}</p>
                </div>
                <div class="template-info">
                    <div class="info-item">
                        <strong>المراحل المدعومة:</strong>
                        ${Array.isArray(template.grades) ? template.grades.join(', ') : 'جميع المراحل'}
                    </div>
                    <div class="info-item">
                        <strong>الدرجة الكاملة:</strong>
                        ${template.maxGrade} درجة
                    </div>
                    <div class="info-item">
                        <strong>مكونات التقييم:</strong>
                        <ul>
                            ${template.subjects.map(subject => `
                                <li>${subject.name}: ${subject.max || 'متغير'} درجة</li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
                <div class="template-colors">
                    <strong>ألوان القالب:</strong>
                    <div class="color-palette">
                        <div class="color-item" style="background: ${template.colors.primary}"></div>
                        <div class="color-item" style="background: ${template.colors.secondary}"></div>
                        <div class="color-item" style="background: ${template.colors.accent}"></div>
                    </div>
                </div>
            </div>
        `;
    }

    // إنشاء كشف درجات
    async generateGradeSheet() {
        if (!this.currentTemplate) {
            this.showMessage('يرجى اختيار قالب أولاً', 'warning');
            return;
        }

        try {
            // جمع بيانات كشف الدرجات
            await this.collectGradeSheetData();
            
            // إنشاء كشف الدرجات
            const template = this.templates[this.currentTemplate];
            const sheetHTML = this.generateGradeSheetHTML(template, this.gradeData);
            
            // عرض كشف الدرجات
            this.displayGradeSheet(sheetHTML, template);

        } catch (error) {
            console.error('خطأ في إنشاء كشف الدرجات:', error);
            this.showMessage('خطأ في إنشاء كشف الدرجات', 'error');
        }
    }

    // جمع بيانات كشف الدرجات
    async collectGradeSheetData() {
        // الحصول على الفلاتر المحددة
        const gradeFilter = document.getElementById('grade-sheet-grade')?.value || '';
        const sectionFilter = document.getElementById('grade-sheet-section')?.value || '';
        const semesterFilter = document.getElementById('grade-sheet-semester')?.value || '';
        
        if (!gradeFilter || !sectionFilter) {
            throw new Error('يرجى تحديد الصف والشعبة');
        }

        // تحميل بيانات الطلاب
        const students = await database.getAllStudents();
        const filteredStudents = students.filter(s => 
            s.studentGrade === gradeFilter && s.studentSection === sectionFilter
        );

        if (filteredStudents.length === 0) {
            throw new Error('لا توجد طلاب في الصف والشعبة المحددين');
        }

        // معالجة بيانات الطلاب
        this.gradeData = {
            classInfo: {
                grade: gradeFilter,
                section: sectionFilter,
                semester: semesterFilter,
                academicYear: this.getCurrentAcademicYear(),
                totalStudents: filteredStudents.length
            },
            students: [],
            statistics: {
                average: 0,
                highest: 0,
                lowest: 100,
                passCount: 0,
                failCount: 0
            }
        };

        // معالجة كل طالب
        for (const student of filteredStudents) {
            const studentData = await this.processStudentGrades(student, semesterFilter);
            this.gradeData.students.push(studentData);
        }

        // حساب الإحصائيات
        this.calculateStatistics();
    }

    // معالجة درجات الطالب
    async processStudentGrades(student, semester) {
        const template = this.templates[this.currentTemplate];
        const studentData = {
            ...student,
            grades: {},
            total: 0,
            percentage: 0,
            gradeInfo: null,
            status: 'راسب'
        };

        if (semester === 'الأول' || semester === 'الثاني') {
            // فصل واحد
            const grades = await database.getStudentGrades(
                student.id, student.studentGrade, student.studentSection, semester
            ) || {};

            template.subjects.forEach(subject => {
                const grade = parseFloat(grades[subject.key]) || 0;
                studentData.grades[subject.key] = grade;
                studentData.total += grade;
            });
        } else {
            // كلا الفصلين
            const firstGrades = await database.getStudentGrades(
                student.id, student.studentGrade, student.studentSection, 'الأول'
            ) || {};
            
            const secondGrades = await database.getStudentGrades(
                student.id, student.studentGrade, student.studentSection, 'الثاني'
            ) || {};

            if (template.style === 'summary') {
                // ملخص الفصلين
                const firstTotal = this.calculateTotal(firstGrades);
                const secondTotal = this.calculateTotal(secondGrades);
                
                studentData.grades.firstSemester = firstTotal;
                studentData.grades.secondSemester = secondTotal;
                studentData.total = firstTotal + secondTotal;
            } else if (template.style === 'comparative') {
                // مقارنة الفصلين
                const firstTotal = this.calculateTotal(firstGrades);
                const secondTotal = this.calculateTotal(secondGrades);
                
                studentData.grades.firstTotal = firstTotal;
                studentData.grades.secondTotal = secondTotal;
                studentData.grades.improvement = secondTotal - firstTotal;
                studentData.total = firstTotal + secondTotal;
            } else {
                // تفصيل كامل
                template.subjects.forEach(subject => {
                    const firstGrade = parseFloat(firstGrades[subject.key]) || 0;
                    const secondGrade = parseFloat(secondGrades[subject.key]) || 0;
                    studentData.grades[`${subject.key}_first`] = firstGrade;
                    studentData.grades[`${subject.key}_second`] = secondGrade;
                    studentData.grades[subject.key] = firstGrade + secondGrade;
                    studentData.total += firstGrade + secondGrade;
                });
            }
        }

        // حساب النسبة والتقدير
        const maxGrade = template.maxGrade * (semester === 'كلاهما' ? 2 : 1);
        studentData.percentage = maxGrade > 0 ? Math.round((studentData.total / maxGrade) * 100) : 0;
        studentData.gradeInfo = this.getGradeInfo(studentData.total, student.studentGrade, semester === 'كلاهما');
        studentData.status = studentData.total >= (maxGrade * 0.5) ? 'ناجح' : 'راسب';

        return studentData;
    }

    // حساب الإحصائيات
    calculateStatistics() {
        const totals = this.gradeData.students.map(s => s.total);
        
        this.gradeData.statistics.average = Math.round(
            totals.reduce((sum, total) => sum + total, 0) / totals.length
        );
        this.gradeData.statistics.highest = Math.max(...totals);
        this.gradeData.statistics.lowest = Math.min(...totals);
        this.gradeData.statistics.passCount = this.gradeData.students.filter(s => s.status === 'ناجح').length;
        this.gradeData.statistics.failCount = this.gradeData.students.filter(s => s.status === 'راسب').length;
    }

    // إنشاء HTML كشف الدرجات
    generateGradeSheetHTML(template, data) {
        return `
            <div class="grade-sheet ${template.style}">
                ${this.generateSheetHeader(template, data)}
                ${this.generateSheetTable(template, data)}
                ${this.generateSheetFooter(template, data)}
            </div>
        `;
    }

    // إنشاء رأس كشف الدرجات
    generateSheetHeader(template, data) {
        return `
            <div class="sheet-header">
                <div class="header-content">
                    <h1 class="sheet-title">${template.name}</h1>
                    <div class="class-info">
                        <div class="info-row">
                            <span class="label">الصف:</span>
                            <span class="value">${data.classInfo.grade}</span>
                            <span class="label">الشعبة:</span>
                            <span class="value">${data.classInfo.section}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">الفصل الدراسي:</span>
                            <span class="value">${data.classInfo.semester || 'كلاهما'}</span>
                            <span class="label">العام الدراسي:</span>
                            <span class="value">${data.classInfo.academicYear}</span>
                        </div>
                        <div class="info-row">
                            <span class="label">عدد الطلاب:</span>
                            <span class="value">${data.classInfo.totalStudents}</span>
                            <span class="label">تاريخ الإنشاء:</span>
                            <span class="value">${new Date().toLocaleDateString('ar-SA')}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // إنشاء جدول كشف الدرجات
    generateSheetTable(template, data) {
        return `
            <div class="sheet-table-container">
                <table class="grade-sheet-table">
                    <thead>
                        <tr>
                            <th rowspan="2">م</th>
                            <th rowspan="2">اسم الطالب</th>
                            <th rowspan="2">رقم الطالب</th>
                            ${this.generateTableHeaders(template)}
                            <th rowspan="2">المجموع</th>
                            <th rowspan="2">النسبة</th>
                            <th rowspan="2">التقدير</th>
                            <th rowspan="2">الحالة</th>
                        </tr>
                        ${this.generateSubHeaders(template)}
                    </thead>
                    <tbody>
                        ${data.students.map((student, index) => `
                            <tr class="student-row ${student.status === 'ناجح' ? 'passed' : 'failed'}">
                                <td class="serial-number">${index + 1}</td>
                                <td class="student-name">${student.studentName}</td>
                                <td class="student-number">${student.studentNumber || student.id}</td>
                                ${this.generateStudentGrades(template, student)}
                                <td class="total-grade">${student.total}</td>
                                <td class="percentage">${student.percentage}%</td>
                                <td class="grade-level">${student.gradeInfo.gradeName}</td>
                                <td class="status ${student.status === 'ناجح' ? 'passed' : 'failed'}">${student.status}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr class="statistics-row">
                            <td colspan="3"><strong>الإحصائيات</strong></td>
                            <td colspan="${template.subjects.length}">
                                متوسط: ${data.statistics.average} | 
                                أعلى: ${data.statistics.highest} | 
                                أقل: ${data.statistics.lowest}
                            </td>
                            <td><strong>${Math.round((data.statistics.average / (template.maxGrade * (data.classInfo.semester === 'كلاهما' ? 2 : 1))) * 100)}%</strong></td>
                            <td colspan="2">
                                ناجح: ${data.statistics.passCount} | 
                                راسب: ${data.statistics.failCount}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
    }

    // إنشاء رؤوس الجدول
    generateTableHeaders(template) {
        if (template.style === 'detailed') {
            return template.subjects.map(subject => `
                <th colspan="3">${subject.name}</th>
            `).join('');
        } else {
            return template.subjects.map(subject => `
                <th>${subject.name}</th>
            `).join('');
        }
    }

    // إنشاء الرؤوس الفرعية
    generateSubHeaders(template) {
        if (template.style === 'detailed') {
            return `
                <tr class="sub-headers">
                    ${template.subjects.map(() => `
                        <th class="sub-header">الأول</th>
                        <th class="sub-header">الثاني</th>
                        <th class="sub-header">المجموع</th>
                    `).join('')}
                </tr>
            `;
        }
        return '';
    }

    // إنشاء درجات الطالب
    generateStudentGrades(template, student) {
        if (template.style === 'detailed') {
            return template.subjects.map(subject => `
                <td class="grade-cell">${student.grades[`${subject.key}_first`] || 0}</td>
                <td class="grade-cell">${student.grades[`${subject.key}_second`] || 0}</td>
                <td class="grade-cell total">${student.grades[subject.key] || 0}</td>
            `).join('');
        } else {
            return template.subjects.map(subject => `
                <td class="grade-cell">${student.grades[subject.key] || 0}</td>
            `).join('');
        }
    }

    // إنشاء تذييل كشف الدرجات
    generateSheetFooter(template, data) {
        return `
            <div class="sheet-footer">
                <div class="footer-content">
                    <div class="signatures">
                        <div class="signature">
                            <div class="signature-line"></div>
                            <p>معلم المادة</p>
                        </div>
                        <div class="signature">
                            <div class="signature-line"></div>
                            <p>المرشد الأكاديمي</p>
                        </div>
                        <div class="signature">
                            <div class="signature-line"></div>
                            <p>مدير المدرسة</p>
                        </div>
                    </div>
                    <div class="footer-info">
                        <p>تم إنشاء هذا الكشف بواسطة نظام إدارة درجات الطلاب</p>
                        <p>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA')} - ${new Date().toLocaleTimeString('ar-SA')}</p>
                    </div>
                </div>
            </div>
        `;
    }

    // عرض كشف الدرجات
    displayGradeSheet(sheetHTML, template) {
        const container = document.getElementById('grade-sheet-display');
        if (container) {
            container.innerHTML = sheetHTML;
            container.style.display = 'block';
            
            // تطبيق أنماط القالب
            this.applySheetStyles(template);
            
            // إظهار أزرار التحكم
            const controls = document.getElementById('grade-sheet-controls');
            if (controls) {
                controls.style.display = 'block';
            }
        }
    }

    // تطبيق أنماط كشف الدرجات
    applySheetStyles(template) {
        const styleId = 'grade-sheet-dynamic-styles';
        
        // إزالة الأنماط السابقة
        const existingStyle = document.getElementById(styleId);
        if (existingStyle) {
            existingStyle.remove();
        }

        // إضافة الأنماط الجديدة
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = this.generateSheetCSS(template);
        document.head.appendChild(style);
    }

    // إنشاء CSS لكشف الدرجات
    generateSheetCSS(template) {
        return `
            .grade-sheet.${template.style} {
                background: white;
                border-radius: 10px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                overflow: hidden;
                font-family: 'Cairo', sans-serif;
                direction: rtl;
            }

            .grade-sheet.${template.style} .sheet-header {
                background: linear-gradient(135deg, ${template.colors.primary}, ${template.colors.secondary});
                color: white;
                padding: 25px;
                text-align: center;
            }

            .grade-sheet.${template.style} .sheet-title {
                font-size: 2em;
                margin-bottom: 20px;
                font-weight: bold;
            }

            .grade-sheet.${template.style} .grade-sheet-table th {
                background: ${template.colors.primary};
                color: white;
            }

            .grade-sheet.${template.style} .grade-sheet-table .sub-header {
                background: ${template.colors.secondary};
            }

            .grade-sheet.${template.style} .student-row.passed {
                background: ${template.colors.primary}10;
            }

            .grade-sheet.${template.style} .student-row.failed {
                background: #dc354515;
            }

            .grade-sheet.${template.style} .signature-line {
                background: ${template.colors.primary};
            }
        `;
    }

    // دوال مساعدة
    calculateTotal(grades) {
        if (!grades || Object.keys(grades).length === 0) return 0;
        return Object.values(grades).reduce((sum, grade) => sum + (parseFloat(grade) || 0), 0);
    }

    getCurrentAcademicYear() {
        const currentYear = new Date().getFullYear();
        return `${currentYear}-${currentYear + 1}`;
    }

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

        for (const grade of Object.values(gradingSystem)) {
            if (percentage >= grade.min && percentage <= grade.max) {
                return {
                    gradeName: grade.name,
                    gradeLevel: grade.level,
                    percentage: percentage
                };
            }
        }
        
        return { gradeName: 'راسب', gradeLevel: 'و', percentage: percentage };
    }

    getMaxGradeForLevel(grade) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };
        const gradeNumber = gradeNumbers[grade];
        return (gradeNumber >= 1 && gradeNumber <= 6) ? 50 : 100;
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

// إنشاء مثيل مدير قوالب كشوف الدرجات
const gradeSheetsTemplatesManager = new GradeSheetsTemplatesManager();

// دوال عامة للاستخدام
function initGradeSheetsTemplates() {
    return gradeSheetsTemplatesManager.init();
}

// تصدير المدير للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GradeSheetsTemplatesManager;
}
