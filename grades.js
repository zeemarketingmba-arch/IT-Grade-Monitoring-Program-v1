/*
 * ملف: grades.js
 * الوصف: إدارة درجات الطلاب وأعمال السنة
 * الإصدار: 1.2.1
 * التاريخ: 2025-07-25
 *
 * هذا الملف يحتوي على فئة GradesManager التي تدير
 * جميع عمليات إدخال وحفظ وعرض درجات الطلاب
 */

// إدارة الدرجات - الفئة الرئيسية لإدارة درجات الطلاب
class GradesManager { // تعريف فئة إدارة الدرجات
    constructor() { // دالة البناء للفئة
        this.currentGrade = ''; // الصف الحالي المختار
        this.currentSection = ''; // الشعبة الحالية المختارة
        this.currentSemester = ''; // الفصل الدراسي الحالي
        this.currentAcademicYear = ''; // العام الدراسي الحالي
        this.students = []; // مصفوفة طلاب الصف والشعبة الحالية
        this.gradeComponents = {}; // مكونات الدرجات للطلاب

        // تعريف مكونات التقييم لكل مرحلة - نظام التقييم حسب المرحلة التعليمية
        this.stageComponents = { // كائن يحتوي على مكونات التقييم لكل مرحلة
            'elementary': { // المرحلة الابتدائية - الصفوف 1-4
                name: 'المرحلة الابتدائية (الصفوف 1-4)', // اسم المرحلة
                components: { // مكونات التقييم للمرحلة الابتدائية
                    'oral1': { name: 'شفوي 1', maxGrade: 10 }, // اختبار شفوي أول - 10 درجات
                    'oral2': { name: 'شفوي 2', maxGrade: 10 }, // اختبار شفوي ثاني - 10 درجات
                    'activity1': { name: 'نشاط 1', maxGrade: 10 }, // نشاط أول - 10 درجات
                    'activity2': { name: 'نشاط 2', maxGrade: 10 }, // نشاط ثاني - 10 درجات
                    'project': { name: 'مشروع', maxGrade: 10 } // مشروع - 10 درجات
                },
                total: 50 // إجمالي درجات أعمال السنة للمرحلة الابتدائية
            },
            'intermediate': { // المرحلة المتوسطة والإعدادية - الصفوف 5-10
                name: 'المرحلة المتوسطة والإعدادية (الصفوف 5-10)', // اسم المرحلة
                components: { // مكونات التقييم للمرحلة المتوسطة
                    'oral1': { name: 'شفوي 1', maxGrade: 10 }, // اختبار شفوي أول - 10 درجات
                    'oral2': { name: 'شفوي 2', maxGrade: 10 }, // اختبار شفوي ثاني - 10 درجات
                    'practical1': { name: 'عملي 1', maxGrade: 20 }, // اختبار عملي أول - 20 درجة
                    'practical2': { name: 'عملي 2', maxGrade: 20 }, // اختبار عملي ثاني - 20 درجة
                    'project': { name: 'مشروع', maxGrade: 20 },
                    'quiz': { name: 'اختبار قصير', maxGrade: 20 }
                },
                total: 100
            },
            'secondary': { // الصفوف 11-12
                name: 'المرحلة الثانوية (الصفوف 11-12)',
                components: {
                    'oral1': { name: 'شفوي 1', maxGrade: 5 },
                    'oral2': { name: 'شفوي 2', maxGrade: 5 },
                    'practical1': { name: 'عملي 1', maxGrade: 10 },
                    'practical2': { name: 'عملي 2', maxGrade: 10 },
                    'project': { name: 'مشروع', maxGrade: 20 },
                    'quiz': { name: 'اختبار قصير', maxGrade: 20 },
                    'final': { name: 'اختبار نهائي', maxGrade: 30 }
                },
                total: 100
            }
        };
    }

    // تهيئة إدارة الدرجات
    async init() {
        try {
            console.log('تهيئة مدير الدرجات...');

            // التأكد من تهيئة قاعدة البيانات
            if (typeof database !== 'undefined' && database.db === null) {
                console.log('تهيئة قاعدة البيانات...');
                await database.init();
            }

            // إضافة بيانات تجريبية إذا لم تكن موجودة
            await this.addSampleDataIfNeeded();

            this.setupEventListeners();
            console.log('تم تهيئة مدير الدرجات بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة مدير الدرجات:', error);
            throw error;
        }
    }

    // إضافة بيانات تجريبية إذا لم تكن موجودة
    async addSampleDataIfNeeded() {
        try {
            const existingStudents = await database.getAllStudents();

            if (existingStudents.length === 0) {
                console.log('إضافة بيانات تجريبية...');

                const sampleStudents = [
                    { studentName: 'أحمد محمد علي', studentGrade: 'الثالث', studentSection: 'أ' },
                    { studentName: 'فاطمة أحمد حسن', studentGrade: 'الثالث', studentSection: 'أ' },
                    { studentName: 'محمد عبدالله سالم', studentGrade: 'الثالث', studentSection: 'ب' },
                    { studentName: 'عائشة محمود طه', studentGrade: 'الرابع', studentSection: 'أ' },
                    { studentName: 'يوسف إبراهيم محمد', studentGrade: 'الخامس', studentSection: 'أ' }
                ];

                for (const student of sampleStudents) {
                    await database.addStudent(student);
                }

                console.log('تم إضافة البيانات التجريبية بنجاح');
            }
        } catch (error) {
            console.warn('تعذر إضافة البيانات التجريبية:', error.message);
        }
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // مستمعي أحداث حقول الدرجات
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('grade-input')) {
                this.validateGradeInput(e.target);
                this.calculateStudentTotal(e.target);
                this.updateStatistics();
            }
        });

        // مستمع لتحديث العام الدراسي
        document.addEventListener('academicYearChanged', (event) => {
            this.handleAcademicYearChange(event.detail);
        });

        // مستمع لتحديث الإعدادات
        document.addEventListener('settingsUpdated', (event) => {
            this.handleSettingsUpdate(event.detail);
        });
    }

    // معالجة تغيير العام الدراسي
    handleAcademicYearChange(detail) {
        try {
            const { year } = detail;
            if (year && year !== this.currentAcademicYear) {
                console.log(`تحديث العام الدراسي في مدير الدرجات: ${year}`);
                this.currentAcademicYear = year;

                // إعادة تحميل البيانات إذا كان هناك صف وشعبة محددة
                if (this.currentGrade && this.currentSection && this.currentSemester) {
                    this.loadStudents();
                }
            }
        } catch (error) {
            console.error('خطأ في معالجة تغيير العام الدراسي:', error);
        }
    }

    // معالجة تحديث الإعدادات
    handleSettingsUpdate(detail) {
        try {
            const { settings } = detail;
            if (settings && settings.academicYear && settings.academicYear !== this.currentAcademicYear) {
                this.currentAcademicYear = settings.academicYear;
                console.log(`تحديث العام الدراسي من الإعدادات: ${settings.academicYear}`);

                // إعادة تحميل البيانات إذا كان هناك صف وشعبة محددة
                if (this.currentGrade && this.currentSection && this.currentSemester) {
                    this.loadStudents();
                }
            }
        } catch (error) {
            console.error('خطأ في معالجة تحديث الإعدادات:', error);
        }
    }

    // تحديد المرحلة الدراسية حسب الصف
    getStageByGrade(grade) {
        const gradeNumbers = {
            'الأول': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4,
            'الخامس': 5, 'السادس': 6, 'السابع': 7, 'الثامن': 8,
            'التاسع': 9, 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12
        };
        
        const gradeNumber = gradeNumbers[grade];
        
        if (gradeNumber >= 1 && gradeNumber <= 4) {
            return 'elementary';
        } else if (gradeNumber >= 5 && gradeNumber <= 10) {
            return 'intermediate';
        } else if (gradeNumber >= 11 && gradeNumber <= 12) {
            return 'secondary';
        }
        
        return null;
    }

    // تحميل بيانات الدرجات
    async loadGradesData() {
        const gradeSelect = document.getElementById('grades-grade-filter');
        const sectionSelect = document.getElementById('grades-section-filter');
        const semesterSelect = document.getElementById('grades-semester-filter');

        const grade = gradeSelect.value;
        const section = sectionSelect.value;
        const semester = semesterSelect.value;

        // التحقق من اختيار جميع الحقول
        if (!grade || !section || !semester) {
            this.hideGradesTable();
            this.hideStageInfo();
            return;
        }

        this.currentGrade = grade;
        this.currentSection = section;
        this.currentSemester = semester;

        try {
            console.log(`محاولة تحميل بيانات الدرجات: ${grade} - ${section} - ${semester}`);

            // التحقق من توفر قاعدة البيانات
            if (typeof database === 'undefined') {
                throw new Error('قاعدة البيانات غير متوفرة');
            }

            if (!database.db) {
                console.log('تهيئة قاعدة البيانات...');
                await database.init();
            }

            // تحديد المرحلة الدراسية
            console.log(`تحديد المرحلة الدراسية للصف: ${grade}`);
            const stage = this.getStageByGrade(grade);
            if (!stage) {
                this.showMessage('الصف المحدد غير مدعوم', 'error');
                return;
            }
            console.log(`المرحلة المحددة: ${stage}`);

            this.gradeComponents = this.stageComponents[stage];
            console.log(`مكونات التقييم: ${Object.keys(this.gradeComponents.components).length} مكون`);

            // عرض معلومات المرحلة
            console.log('عرض معلومات المرحلة...');
            this.showStageInfo();

            // تحميل الطلاب
            console.log('تحميل الطلاب...');
            const allStudents = await database.getAllStudents();
            console.log(`إجمالي الطلاب في قاعدة البيانات: ${allStudents.length}`);

            this.students = allStudents.filter(student =>
                student.studentGrade === grade && student.studentSection === section
            );
            console.log(`الطلاب المطابقين للفلاتر: ${this.students.length}`);

            if (this.students.length === 0) {
                console.log('لا توجد طلاب مطابقين للفلاتر');
                this.showNoStudentsMessage();
                return;
            }

            // تحميل الدرجات الموجودة
            console.log('تحميل الدرجات الموجودة...');
            await this.loadExistingGrades();

            // عرض جدول الدرجات
            console.log('عرض جدول الدرجات...');
            this.renderGradesTable();
            this.showGradesTable();

            // تحديث الإحصائيات
            console.log('تحديث الإحصائيات...');
            this.updateStatistics();

            console.log('تم تحميل البيانات بنجاح');

        } catch (error) {
            console.error('خطأ في تحميل بيانات الدرجات:', error);
            console.error('تفاصيل الخطأ:', error.stack);
            this.showMessage(`خطأ في تحميل البيانات: ${error.message}`, 'error');
        }
    }

    // عرض معلومات المرحلة
    showStageInfo() {
        const stageInfo = document.getElementById('grade-stage-info');
        const stageTitle = document.getElementById('stage-title');
        const stageComponents = document.getElementById('stage-components');
        const totalGradeValue = document.getElementById('total-grade-value');

        stageTitle.textContent = this.gradeComponents.name;
        totalGradeValue.textContent = this.gradeComponents.total;

        // عرض مكونات التقييم
        stageComponents.innerHTML = Object.entries(this.gradeComponents.components)
            .map(([key, component]) => 
                `<div class="component-item">${component.name}: ${component.maxGrade} درجة</div>`
            ).join('');

        stageInfo.style.display = 'block';
    }

    // إخفاء معلومات المرحلة
    hideStageInfo() {
        const stageInfo = document.getElementById('grade-stage-info');
        stageInfo.style.display = 'none';
    }

    // تحميل الدرجات الموجودة
    async loadExistingGrades() {
        for (const student of this.students) {
            try {
                const grades = await database.getStudentGrades(
                    student.id, 
                    this.currentGrade, 
                    this.currentSection, 
                    this.currentSemester
                );
                
                student.grades = grades || {};
            } catch (error) {
                console.error(`خطأ في تحميل درجات الطالب ${student.studentName}:`, error);
                student.grades = {};
            }
        }
    }

    // عرض جدول الدرجات
    renderGradesTable() {
        const tableHead = document.getElementById('grades-table-head');
        const tableBody = document.getElementById('grades-table-body');
        const classInfo = document.getElementById('selected-class-info');

        // تحديث معلومات الصف
        classInfo.textContent = `الصف: ${this.currentGrade} | الشعبة: ${this.currentSection} | الفصل: ${this.currentSemester}`;

        // إنشاء رأس الجدول
        const headerRow = `
            <tr>
                <th>اسم الطالب</th>
                ${Object.entries(this.gradeComponents.components)
                    .map(([key, component]) => `<th>${component.name}<br>(${component.maxGrade})</th>`)
                    .join('')}
                <th>المجموع<br>(${this.gradeComponents.total})</th>
                <th>التقدير</th>
                <th>المستوى</th>
            </tr>
        `;
        tableHead.innerHTML = headerRow;

        // إنشاء صفوف الطلاب
        const bodyRows = this.students.map(student => {
            const gradeInputs = Object.entries(this.gradeComponents.components)
                .map(([key, component]) => {
                    const currentGrade = student.grades[key] || '';
                    return `
                        <td>
                            <input type="number" 
                                   class="grade-input" 
                                   data-student-id="${student.id}"
                                   data-component="${key}"
                                   data-max="${component.maxGrade}"
                                   value="${currentGrade}"
                                   min="0" 
                                   max="${component.maxGrade}"
                                   step="0.5">
                        </td>
                    `;
                }).join('');

            const total = this.calculateTotal(student.grades);
            const gradeInfo = this.getGradeInfo(total);

            return `
                <tr>
                    <td>${student.studentName}</td>
                    ${gradeInputs}
                    <td class="total-cell" id="total-${student.id}">${total}</td>
                    <td class="grade-cell ${gradeInfo.gradeClass}" id="grade-${student.id}">${gradeInfo.gradeName}</td>
                    <td class="level-cell" id="level-${student.id}">${gradeInfo.gradeLevel}</td>
                </tr>
            `;
        }).join('');

        tableBody.innerHTML = bodyRows;
    }

    // حساب المجموع الكلي للطالب
    calculateTotal(grades) {
        let total = 0;
        Object.entries(this.gradeComponents.components).forEach(([key, component]) => {
            const grade = parseFloat(grades[key]) || 0;
            total += grade;
        });
        return total;
    }

    // تحديد التقدير والمستوى حسب النسبة المئوية
    getGradeInfo(totalGrade) {
        const maxGrade = this.gradeComponents.total;
        const percentage = maxGrade > 0 ? Math.round((totalGrade / maxGrade) * 100) : 0;

        // نظام التقدير
        const gradingSystem = {
            excellent: { min: 90, max: 100, name: 'ممتاز', level: 'أ' },
            veryGood: { min: 80, max: 89, name: 'جيد جداً', level: 'ب' },
            good: { min: 70, max: 79, name: 'جيد', level: 'ج' },
            acceptable: { min: 60, max: 69, name: 'مقبول', level: 'د' },
            weak: { min: 50, max: 59, name: 'ضعيف', level: 'هـ' },
            fail: { min: 0, max: 49, name: 'راسب', level: 'و' }
        };

        // تحديد التقدير حسب النسبة المئوية
        let gradeInfo = gradingSystem.fail; // القيمة الافتراضية
        for (const [key, grade] of Object.entries(gradingSystem)) {
            if (percentage >= grade.min && percentage <= grade.max) {
                gradeInfo = grade;
                break;
            }
        }

        return {
            gradeName: gradeInfo.name,
            gradeLevel: gradeInfo.level,
            percentage: percentage,
            gradeClass: this.getGradeClass(gradeInfo.name)
        };
    }

    // الحصول على كلاس CSS للتقدير
    getGradeClass(gradeName) {
        const gradeClasses = {
            'ممتاز': 'grade-excellent',
            'جيد جداً': 'grade-very-good',
            'جيد': 'grade-good',
            'مقبول': 'grade-acceptable',
            'ضعيف': 'grade-weak',
            'راسب': 'grade-fail'
        };
        return gradeClasses[gradeName] || '';
    }

    // التحقق من صحة إدخال الدرجة
    validateGradeInput(input) {
        const value = parseFloat(input.value);
        const max = parseFloat(input.dataset.max);

        input.classList.remove('invalid');

        if (input.value === '') {
            return true; // السماح بالقيم الفارغة
        }

        if (isNaN(value) || value < 0 || value > max) {
            input.classList.add('invalid');
            return false;
        }

        return true;
    }

    // حساب مجموع الطالب عند تغيير الدرجة
    calculateStudentTotal(input) {
        const studentId = input.dataset.studentId;
        const totalCell = document.getElementById(`total-${studentId}`);
        const gradeCell = document.getElementById(`grade-${studentId}`);
        const levelCell = document.getElementById(`level-${studentId}`);

        if (!totalCell) return;

        // جمع جميع درجات الطالب
        const studentInputs = document.querySelectorAll(`input[data-student-id="${studentId}"]`);
        let total = 0;

        studentInputs.forEach(inp => {
            const value = parseFloat(inp.value) || 0;
            total += value;
        });

        // تحديث المجموع
        totalCell.textContent = total;

        // تحديث التقدير والمستوى
        if (gradeCell && levelCell) {
            const gradeInfo = this.getGradeInfo(total);

            // إزالة الكلاسات السابقة
            gradeCell.className = 'grade-cell ' + gradeInfo.gradeClass;
            gradeCell.textContent = gradeInfo.gradeName;
            levelCell.textContent = gradeInfo.gradeLevel;
        }
    }

    // تحديث الإحصائيات
    async updateStatistics() {
        try {
            const stats = await database.getGradesStatistics(
                this.currentGrade, 
                this.currentSection, 
                this.currentSemester
            );

            document.getElementById('students-count').textContent = this.students.length;
            document.getElementById('average-grade').textContent = stats.average;
            document.getElementById('highest-grade').textContent = stats.highest;
            document.getElementById('lowest-grade').textContent = stats.lowest;

        } catch (error) {
            console.error('خطأ في تحديث الإحصائيات:', error);
        }
    }

    // حفظ جميع الدرجات
    async saveAllGrades() {
        try {
            const gradesData = [];

            this.students.forEach(student => {
                const studentGrades = {};
                const studentInputs = document.querySelectorAll(`input[data-student-id="${student.id}"]`);
                
                let hasValidGrades = false;
                studentInputs.forEach(input => {
                    if (!this.validateGradeInput(input)) {
                        throw new Error(`درجة غير صحيحة للطالب ${student.studentName}`);
                    }
                    
                    const component = input.dataset.component;
                    const value = input.value.trim();
                    
                    if (value !== '') {
                        studentGrades[component] = parseFloat(value);
                        hasValidGrades = true;
                    }
                });

                if (hasValidGrades) {
                    gradesData.push({
                        studentId: student.id,
                        gradeLevel: this.currentGrade,
                        section: this.currentSection,
                        semester: this.currentSemester,
                        grades: studentGrades
                    });
                }
            });

            if (gradesData.length === 0) {
                this.showMessage('لا توجد درجات للحفظ', 'warning');
                return;
            }

            await database.saveMultipleGrades(gradesData);
            this.showMessage(`تم حفظ درجات ${gradesData.length} طالب بنجاح`, 'success');

            // إطلاق حدث حفظ الدرجات للتنبيهات
            gradesData.forEach(gradeData => {
                const student = this.students.find(s => s.id === gradeData.studentId);
                if (student) {
                    const event = new CustomEvent('gradesSaved', {
                        detail: {
                            student: student,
                            studentGrade: gradeData.gradeLevel,
                            studentSection: gradeData.section,
                            semester: gradeData.semester,
                            grades: gradeData.grades
                        }
                    });
                    document.dispatchEvent(event);
                }
            });

            // تحديث الإحصائيات
            await this.updateStatistics();

            // تحديث إحصائيات التقديرات
            this.updateGradesDistribution();

        } catch (error) {
            console.error('خطأ في حفظ الدرجات:', error);
            this.showMessage('خطأ في حفظ الدرجات: ' + error.message, 'error');
        }
    }

    // تصدير الدرجات
    async exportGrades() {
        // قراءة القيم مباشرة من العناصر
        const grade = document.getElementById('grades-grade-filter')?.value;
        const section = document.getElementById('grades-section-filter')?.value;
        const semester = document.getElementById('grades-semester-filter')?.value;

        if (!grade || !section || !semester) {
            this.showMessage('يرجى اختيار الصف والشعبة والفصل أولاً', 'error');
            return;
        }

        try {
            // الحصول على الطلاب مع درجاتهم
            const students = await this.getStudentsWithGrades(grade, section, semester);

            if (students.length === 0) {
                this.showMessage('لا توجد درجات للتصدير', 'warning');
                return;
            }

            // تحديد المرحلة الدراسية
            const stage = this.getStageByGrade(grade);
            const gradeComponents = this.stageComponents[stage];

            // إنشاء ملف CSV
            let csvContent = 'الرقم,اسم الطالب,الصف,الشعبة,';

            // إضافة رؤوس الأعمدة للدرجات
            gradeComponents.forEach(component => {
                csvContent += `${component.name},`;
            });
            csvContent += 'المجموع,التقدير,المستوى,الحالة\n';

            // إضافة بيانات الطلاب
            students.forEach((student, index) => {
                csvContent += `${index + 1},${student.studentName},${student.studentGrade},${student.studentSection},`;

                gradeComponents.forEach(component => {
                    const gradeValue = student.grades[component.key] || 0;
                    csvContent += `${gradeValue},`;
                });

                const total = student.total || 0;
                const gradeInfo = student.gradeInfo || { gradeName: 'غير محدد', gradeLevel: 'F' };
                const status = total >= (stage === 'elementary' ? 25 : 50) ? 'ناجح' : 'راسب';
                csvContent += `${total},${gradeInfo.gradeName},${gradeInfo.gradeLevel},${status}\n`;
            });

            // تحميل الملف
            const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `كشف_الدرجات_${grade}_${section}_${semester}_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.csv`;
            link.click();

            this.showMessage('تم تصدير الدرجات بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في تصدير الدرجات:', error);
            this.showMessage('خطأ في تصدير الدرجات', 'error');
        }
    }

    // عرض جدول الدرجات
    showGradesTable() {
        document.getElementById('grades-table-container').style.display = 'block';
        document.getElementById('grades-distribution-summary').style.display = 'block';
        document.getElementById('no-students-message').style.display = 'none';

        // تحديث إحصائيات التقديرات
        this.updateGradesDistribution();
    }

    // إخفاء جدول الدرجات
    hideGradesTable() {
        document.getElementById('grades-table-container').style.display = 'none';
        document.getElementById('grades-distribution-summary').style.display = 'none';
        document.getElementById('no-students-message').style.display = 'none';
    }

    // عرض رسالة عدم وجود طلاب
    showNoStudentsMessage() {
        document.getElementById('grades-table-container').style.display = 'none';
        document.getElementById('grades-distribution-summary').style.display = 'none';
        document.getElementById('no-students-message').style.display = 'block';
    }

    // الحصول على الطلاب مع درجاتهم
    async getStudentsWithGrades(grade, section, semester) {
        try {
            // تحميل الطلاب
            const allStudents = await database.getAllStudents();
            const students = allStudents.filter(student =>
                student.studentGrade === grade && student.studentSection === section
            );

            if (students.length === 0) {
                return [];
            }

            // تحديد المرحلة الدراسية
            const stage = this.getStageByGrade(grade);
            if (!stage) {
                throw new Error('الصف المحدد غير مدعوم');
            }

            const gradeComponents = this.stageComponents[stage];

            // تحميل الدرجات لكل طالب
            for (const student of students) {
                try {
                    const grades = await database.getStudentGrades(
                        student.id, grade, section, semester
                    );

                    student.grades = grades || {};

                    // حساب المجموع
                    student.total = this.calculateTotal(student.grades);

                    // تحديد التقدير
                    student.gradeInfo = this.getGradeInfo(student.total);

                } catch (error) {
                    console.error(`خطأ في تحميل درجات الطالب ${student.studentName}:`, error);
                    student.grades = {};
                    student.total = 0;
                    student.gradeInfo = { gradeName: 'غير محدد', gradeLevel: 'F' };
                }
            }

            return students;
        } catch (error) {
            console.error('خطأ في الحصول على الطلاب مع درجاتهم:', error);
            throw error;
        }
    }





    // عرض رسالة
    showMessage(message, type = 'info') {
        // إنشاء عنصر الرسالة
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

        // تحديد لون الرسالة حسب النوع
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

        // إزالة الرسالة بعد 3 ثوان
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 3000);
    }
}

// إنشاء مثيل من مدير الدرجات
const gradesManager = new GradesManager();

// تصدير الكلاس والمثيل للنطاق العام
window.GradesManager = GradesManager;
window.gradesManager = gradesManager;

// دوال عامة للاستخدام في HTML
function loadGradesData() {
    gradesManager.loadGradesData();
}

function saveAllGrades() {
    gradesManager.saveAllGrades();
}

function exportGrades() {
    gradesManager.exportGrades();
}

function printCurrentGrades() {
    // قراءة القيم مباشرة من العناصر
    const grade = document.getElementById('grades-grade-filter')?.value;
    const section = document.getElementById('grades-section-filter')?.value;
    const semester = document.getElementById('grades-semester-filter')?.value;

    if (!grade || !section || !semester) {
        gradesManager.showMessage('يرجى تحديد الصف والشعبة والفصل أولاً', 'error');
        return;
    }

    printGradesList(grade, section, semester);
}

// إضافة دالة تحديث إحصائيات التقديرات إلى كلاس GradesManager
GradesManager.prototype.updateGradesDistribution = function() {
    // حساب توزيع التقديرات
    const distribution = {
        excellent: 0,
        veryGood: 0,
        good: 0,
        acceptable: 0,
        weak: 0,
        fail: 0
    };

    // حساب التقديرات لكل طالب
    this.students.forEach(student => {
        const total = this.calculateTotal(student.grades || {});
        const gradeInfo = this.getGradeInfo(total);

        // تحديد نوع التقدير
        if (gradeInfo.gradeName === 'ممتاز') {
            distribution.excellent++;
        } else if (gradeInfo.gradeName === 'جيد جداً') {
            distribution.veryGood++;
        } else if (gradeInfo.gradeName === 'جيد') {
            distribution.good++;
        } else if (gradeInfo.gradeName === 'مقبول') {
            distribution.acceptable++;
        } else if (gradeInfo.gradeName === 'ضعيف') {
            distribution.weak++;
        } else {
            distribution.fail++;
        }
    });

    const totalStudents = this.students.length;

    // تحديث العناصر في الواجهة
    document.getElementById('excellent-count-grades').textContent = distribution.excellent;
    document.getElementById('very-good-count-grades').textContent = distribution.veryGood;
    document.getElementById('good-count-grades').textContent = distribution.good;
    document.getElementById('acceptable-count-grades').textContent = distribution.acceptable;
    document.getElementById('weak-count-grades').textContent = distribution.weak;
    document.getElementById('fail-count-grades').textContent = distribution.fail;

    // حساب النسب المئوية
    if (totalStudents > 0) {
        document.getElementById('excellent-percentage-grades').textContent =
            Math.round((distribution.excellent / totalStudents) * 100) + '%';
        document.getElementById('very-good-percentage-grades').textContent =
            Math.round((distribution.veryGood / totalStudents) * 100) + '%';
        document.getElementById('good-percentage-grades').textContent =
            Math.round((distribution.good / totalStudents) * 100) + '%';
        document.getElementById('acceptable-percentage-grades').textContent =
            Math.round((distribution.acceptable / totalStudents) * 100) + '%';
        document.getElementById('weak-percentage-grades').textContent =
            Math.round((distribution.weak / totalStudents) * 100) + '%';
        document.getElementById('fail-percentage-grades').textContent =
            Math.round((distribution.fail / totalStudents) * 100) + '%';
    } else {
        // إذا لم يكن هناك طلاب، اجعل جميع النسب 0%
        document.getElementById('excellent-percentage-grades').textContent = '0%';
        document.getElementById('very-good-percentage-grades').textContent = '0%';
        document.getElementById('good-percentage-grades').textContent = '0%';
        document.getElementById('acceptable-percentage-grades').textContent = '0%';
        document.getElementById('weak-percentage-grades').textContent = '0%';
        document.getElementById('fail-percentage-grades').textContent = '0%';
    }
};
