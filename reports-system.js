// نظام التقارير المبسط

// دوال مساعدة للحصول على البيانات
async function getStudents() {
    console.log('جاري تحميل بيانات الطلاب...');

    // محاولة الحصول على البيانات من قاعدة البيانات أولاً
    if (typeof database !== 'undefined') {
        try {
            const students = await database.getAllStudents();
            console.log(`تم تحميل ${students.length} طالب من قاعدة البيانات`);
            if (students && students.length > 0) {
                return students;
            }
        } catch (error) {
            console.error('خطأ في قراءة البيانات من قاعدة البيانات:', error);
        }
    }

    // محاولة الحصول على البيانات من studentsManager
    if (typeof studentsManager !== 'undefined' && studentsManager.students) {
        console.log(`تم تحميل ${studentsManager.students.length} طالب من studentsManager`);
        return studentsManager.students;
    }

    // محاولة الحصول على البيانات من localStorage كبديل
    const studentsData = localStorage.getItem('students');
    if (studentsData) {
        try {
            const students = JSON.parse(studentsData);
            console.log(`تم تحميل ${students.length} طالب من localStorage`);
            return students;
        } catch (error) {
            console.error('خطأ في قراءة بيانات الطلاب:', error);
        }
    }

    console.log('لا توجد بيانات طلاب');
    return [];
}

async function getGrades() {
    console.log('جاري تحميل بيانات الدرجات...');

    // محاولة الحصول على البيانات من قاعدة البيانات أولاً
    if (typeof database !== 'undefined') {
        try {
            const grades = await database.getAllGrades();
            console.log(`تم تحميل ${grades.length} سجل درجات من قاعدة البيانات`);
            if (grades && grades.length > 0) {
                return grades;
            }
        } catch (error) {
            console.error('خطأ في قراءة الدرجات من قاعدة البيانات:', error);
        }
    }

    // محاولة الحصول على البيانات من gradesManager
    if (typeof gradesManager !== 'undefined' && gradesManager.grades) {
        console.log(`تم تحميل ${gradesManager.grades.length} سجل درجات من gradesManager`);
        return gradesManager.grades;
    }

    // محاولة الحصول على البيانات من localStorage كبديل
    const gradesData = localStorage.getItem('grades');
    if (gradesData) {
        try {
            const grades = JSON.parse(gradesData);
            console.log(`تم تحميل ${grades.length} سجل درجات من localStorage`);
            return grades;
        } catch (error) {
            console.error('خطأ في قراءة بيانات الدرجات:', error);
        }
    }

    console.log('لا توجد بيانات درجات');
    return [];
}

// تحميل الشعب عند اختيار الصف
async function loadReportSections() {
    const gradeSelect = document.getElementById('report-grade-select');
    const sectionSelect = document.getElementById('report-section-select');
    const selectedGrade = gradeSelect.value;

    // مسح الشعب السابقة
    sectionSelect.innerHTML = '<option value="">اختر الشعبة</option>';

    if (!selectedGrade) {
        updateReportButton();
        return;
    }

    try {
        let sections = [];

        // محاولة الحصول على الشعب من قاعدة البيانات أولاً
        if (typeof database !== 'undefined') {
            try {
                sections = await database.getSections(selectedGrade);
            } catch (error) {
                console.error('خطأ في قراءة الشعب من قاعدة البيانات:', error);
            }
        }

        // إذا لم نحصل على شعب من قاعدة البيانات، نحاول من البيانات المحلية
        if (sections.length === 0) {
            const students = await getStudents();
            sections = [...new Set(students
                .filter(student => student.studentGrade === selectedGrade || student.grade === selectedGrade)
                .map(student => student.studentSection || student.section)
            )].sort();
        }

        // إضافة الشعب للقائمة
        sections.forEach(section => {
            if (section) { // تأكد من أن الشعبة ليست فارغة
                const option = document.createElement('option');
                option.value = section;
                option.textContent = section;
                sectionSelect.appendChild(option);
            }
        });
    } catch (error) {
        console.error('خطأ في تحميل الشعب:', error);
    }

    updateReportButton();
}

// تحديث حالة زر إنشاء التقرير
function updateReportButton() {
    const gradeSelect = document.getElementById('report-grade-select');
    const sectionSelect = document.getElementById('report-section-select');
    const typeSelect = document.getElementById('report-type-select');
    const generateButton = document.getElementById('generate-report-button');
    
    const canGenerate = gradeSelect.value && sectionSelect.value && typeSelect.value;
    generateButton.disabled = !canGenerate;
}

// إنشاء التقرير
async function generateReport() {
    const grade = document.getElementById('report-grade-select').value;
    const section = document.getElementById('report-section-select').value;
    const reportType = document.getElementById('report-type-select').value;
    const semester = document.getElementById('report-semester-select').value;

    if (!grade || !section || !reportType) {
        alert('يرجى اختيار جميع الحقول المطلوبة');
        return;
    }

    try {
        // الحصول على البيانات
        const students = await getStudents();
        const grades = await getGrades();

        // فلترة الطلاب حسب الصف والشعبة
        const classStudents = students.filter(student =>
            (student.studentGrade === grade || student.grade === grade) &&
            (student.studentSection === section || student.section === section)
        );

        if (classStudents.length === 0) {
            showNoDataMessage();
            return;
        }
    
    // إنشاء التقرير حسب النوع
    let reportContent = '';
    let reportTitle = '';
    
    switch (reportType) {
        case 'class-summary':
            reportContent = await generateClassSummaryReport(classStudents, grades, semester);
            reportTitle = `ملخص الصف ${grade} - شعبة ${section}`;
            break;
        case 'student-grades':
            reportContent = await generateStudentGradesReport(classStudents, grades, semester);
            reportTitle = `درجات طلاب الصف ${grade} - شعبة ${section}`;
            break;
        case 'grade-distribution':
            reportContent = await generateGradeDistributionReport(classStudents, grades, semester);
            reportTitle = `توزيع الدرجات - الصف ${grade} شعبة ${section}`;
            break;
        case 'performance-analysis':
            reportContent = await generatePerformanceAnalysisReport(classStudents, grades, semester);
            reportTitle = `تحليل الأداء - الصف ${grade} شعبة ${section}`;
            break;
        case 'top-students':
            reportContent = await generateTopStudentsReport(classStudents, grades, semester);
            reportTitle = `الطلاب المتفوقين - الصف ${grade} شعبة ${section}`;
            break;
        case 'weak-students':
            reportContent = await generateWeakStudentsReport(classStudents, grades, semester);
            reportTitle = `الطلاب المحتاجين للدعم - الصف ${grade} شعبة ${section}`;
            break;
        case 'semester-comparison':
            reportContent = await generateSemesterComparisonReport(classStudents, grades);
            reportTitle = `مقارنة الفصول - الصف ${grade} شعبة ${section}`;
            break;
        case 'detailed-report':
            reportContent = await generateDetailedReport(classStudents, grades, semester);
            reportTitle = `التقرير المفصل - الصف ${grade} شعبة ${section}`;
            break;
        default:
            alert('نوع التقرير غير مدعوم');
            return;
    }

        // عرض التقرير
        displayReport(reportTitle, reportContent, grade, section, semester);
    } catch (error) {
        console.error('خطأ في إنشاء التقرير:', error);
        alert('حدث خطأ أثناء إنشاء التقرير. يرجى المحاولة مرة أخرى.');
    }
}

// عرض التقرير
function displayReport(title, content, grade, section, semester) {
    const displayContainer = document.getElementById('report-display-container');
    const titleElement = document.getElementById('report-title-display');
    const dateElement = document.getElementById('report-date-display');
    const infoElement = document.getElementById('report-info-display');
    const contentElement = document.getElementById('report-content-display');
    const noDataElement = document.getElementById('no-report-data');
    
    // إخفاء رسالة عدم وجود بيانات
    noDataElement.style.display = 'none';
    
    // تحديث محتوى التقرير
    titleElement.textContent = title;
    dateElement.textContent = `تاريخ الإنشاء: ${new Date().toLocaleDateString('en-GB')}`;
    
    let semesterText = '';
    switch (semester) {
        case 'first': semesterText = 'الفصل الأول'; break;
        case 'second': semesterText = 'الفصل الثاني'; break;
        case 'both': semesterText = 'كلا الفصلين'; break;
    }
    infoElement.textContent = `الصف: ${grade} | الشعبة: ${section} | ${semesterText}`;
    
    contentElement.innerHTML = content;
    
    // إظهار التقرير وأزرار التحكم
    displayContainer.style.display = 'block';
    document.getElementById('export-pdf-button').style.display = 'inline-flex';
    document.getElementById('print-report-button').style.display = 'inline-flex';
    document.getElementById('export-pdf-button').disabled = false;
    document.getElementById('print-report-button').disabled = false;
    
    // التمرير إلى التقرير
    displayContainer.scrollIntoView({ behavior: 'smooth' });
}

// عرض رسالة عدم وجود بيانات
function showNoDataMessage() {
    const displayContainer = document.getElementById('report-display-container');
    const noDataElement = document.getElementById('no-report-data');
    
    displayContainer.style.display = 'none';
    noDataElement.style.display = 'block';
    
    // إخفاء أزرار التحكم
    document.getElementById('export-pdf-button').style.display = 'none';
    document.getElementById('print-report-button').style.display = 'none';
}

// تحديد مكونات التقييم حسب المرحلة
function getGradeComponents(studentGrade) {
    // تحديد المرحلة حسب الصف
    const gradeNumber = parseInt(studentGrade.replace(/[^\d]/g, '')) || 1;

    if (gradeNumber <= 4) {
        // المرحلة الابتدائية (الصفوف 1-4)
        return {
            components: {
                'oral1': { name: 'شفوي 1', maxGrade: 10 },
                'oral2': { name: 'شفوي 2', maxGrade: 10 },
                'activity1': { name: 'نشاط 1', maxGrade: 10 },
                'activity2': { name: 'نشاط 2', maxGrade: 10 },
                'project': { name: 'مشروع', maxGrade: 10 }
            },
            total: 50
        };
    } else if (gradeNumber <= 6) {
        // المرحلة الابتدائية العليا (الصفوف 5-6)
        return {
            components: {
                'oral1': { name: 'شفوي 1', maxGrade: 10 },
                'oral2': { name: 'شفوي 2', maxGrade: 10 },
                'activity1': { name: 'نشاط 1', maxGrade: 10 },
                'activity2': { name: 'نشاط 2', maxGrade: 10 },
                'project': { name: 'مشروع', maxGrade: 10 },
                'practical1': { name: 'عملي 1', maxGrade: 15 },
                'practical2': { name: 'عملي 2', maxGrade: 15 },
                'quiz': { name: 'اختبار قصير', maxGrade: 20 }
            },
            total: 100
        };
    } else {
        // المرحلة المتوسطة والثانوية (الصفوف 7+)
        return {
            components: {
                'oral1': { name: 'شفوي 1', maxGrade: 5 },
                'oral2': { name: 'شفوي 2', maxGrade: 5 },
                'activity1': { name: 'نشاط 1', maxGrade: 10 },
                'activity2': { name: 'نشاط 2', maxGrade: 10 },
                'project': { name: 'مشروع', maxGrade: 10 },
                'practical1': { name: 'عملي 1', maxGrade: 15 },
                'practical2': { name: 'عملي 2', maxGrade: 15 },
                'quiz': { name: 'اختبار قصير', maxGrade: 15 },
                'finalExam': { name: 'الامتحان النهائي', maxGrade: 15 }
            },
            total: 100
        };
    }
}

// حساب الدرجة النهائية للطالب من البيانات الفعلية
async function calculateStudentFinalGrade(studentId, grades, semester, studentGrade, studentSection) {
    try {
        console.log(`حساب درجة الطالب ${studentId} - الصف: ${studentGrade} - الشعبة: ${studentSection} - الفصل: ${semester}`);

        // محاولة الحصول على الدرجات من قاعدة البيانات مباشرة
        if (typeof database !== 'undefined') {
            let totalGrade = 0;
            let semesterCount = 0;
            let hasGrades = false;

            // الحصول على درجات الفصل الأول
            if (semester === 'first' || semester === 'both') {
                const firstSemesterGrades = await database.getStudentGrades(studentId, studentGrade, studentSection, 'الأول');
                console.log(`درجات الفصل الأول:`, firstSemesterGrades);

                if (firstSemesterGrades && Object.keys(firstSemesterGrades).length > 0) {
                    let semesterTotal = 0;

                    // حساب مجموع جميع مكونات الدرجة
                    Object.values(firstSemesterGrades).forEach(grade => {
                        if (grade !== null && grade !== undefined && !isNaN(grade)) {
                            semesterTotal += parseFloat(grade);
                            hasGrades = true;
                        }
                    });

                    if (semesterTotal > 0) {
                        totalGrade += semesterTotal;
                        semesterCount++;
                        console.log(`مجموع الفصل الأول: ${semesterTotal}`);
                    }
                }
            }

            // الحصول على درجات الفصل الثاني
            if (semester === 'second' || semester === 'both') {
                const secondSemesterGrades = await database.getStudentGrades(studentId, studentGrade, studentSection, 'الثاني');
                console.log(`درجات الفصل الثاني:`, secondSemesterGrades);

                if (secondSemesterGrades && Object.keys(secondSemesterGrades).length > 0) {
                    let semesterTotal = 0;

                    // حساب مجموع جميع مكونات الدرجة
                    Object.values(secondSemesterGrades).forEach(grade => {
                        if (grade !== null && grade !== undefined && !isNaN(grade)) {
                            semesterTotal += parseFloat(grade);
                            hasGrades = true;
                        }
                    });

                    if (semesterTotal > 0) {
                        totalGrade += semesterTotal;
                        semesterCount++;
                        console.log(`مجموع الفصل الثاني: ${semesterTotal}`);
                    }
                }
            }

            if (hasGrades && totalGrade > 0) {
                // حساب النسبة المئوية بناءً على الحد الأقصى للمرحلة
                const gradeComponents = getGradeComponents(studentGrade);
                const maxTotal = gradeComponents.total * semesterCount;
                const percentage = (totalGrade / maxTotal) * 100;

                console.log(`المجموع الكلي: ${totalGrade} من ${maxTotal} = ${percentage.toFixed(2)}%`);
                return percentage.toFixed(2);
            }
        }

        // البحث في البيانات المحلية كبديل (للتوافق مع النظم القديمة)
        if (grades && grades.length > 0) {
            const studentGrades = grades.filter(grade => grade.studentId === studentId);
            console.log(`درجات محلية للطالب:`, studentGrades);

            if (studentGrades.length > 0) {
                let total = 0;
                let count = 0;

                studentGrades.forEach(grade => {
                    if (semester === 'first' || semester === 'both') {
                        if (grade.firstSemester !== null && grade.firstSemester !== undefined) {
                            total += parseFloat(grade.firstSemester);
                            count++;
                        }
                    }
                    if (semester === 'second' || semester === 'both') {
                        if (grade.secondSemester !== null && grade.secondSemester !== undefined) {
                            total += parseFloat(grade.secondSemester);
                            count++;
                        }
                    }
                });

                if (count > 0) {
                    const maxTotal = 100 * count;
                    const percentage = (total / maxTotal) * 100;
                    console.log(`حساب محلي: ${total} من ${maxTotal} = ${percentage.toFixed(2)}%`);
                    return percentage.toFixed(2);
                }
            }
        }

        console.log(`لا توجد درجات للطالب ${studentId}`);
        return null;

    } catch (error) {
        console.error('خطأ في حساب الدرجة النهائية:', error);
        return null;
    }
}

// تحديد التقدير من النسبة المئوية
function getGradeFromScore(percentage) {
    const score = parseFloat(percentage);

    if (score >= 90) return { grade: 'أ', name: 'ممتاز', class: 'excellent' };
    if (score >= 80) return { grade: 'ب', name: 'جيد جداً', class: 'very-good' };
    if (score >= 70) return { grade: 'ج', name: 'جيد', class: 'good' };
    if (score >= 60) return { grade: 'د', name: 'مقبول', class: 'acceptable' };
    if (score >= 50) return { grade: 'هـ', name: 'ضعيف', class: 'weak' };
    return { grade: 'و', name: 'راسب', class: 'fail' };
}

// طباعة التقرير
function printReport() {
    const reportContent = document.getElementById('report-display-container').innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <title>طباعة التقرير</title>
            <style>
                body { font-family: 'Cairo', Arial, sans-serif; direction: rtl; text-align: right; }
                .report-display { background: white; padding: 20px; }
                table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                th, td { padding: 8px; border: 1px solid #ddd; text-align: center; }
                th { background: #f5f5f5; }
                .summary-card { display: inline-block; margin: 10px; padding: 15px; border: 1px solid #ddd; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            ${reportContent}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// تصدير التقرير كـ PDF
function exportReportToPDF() {
    // استخدام window.print() كبديل بسيط
    printReport();
}

// إنشاء تقرير ملخص الصف
async function generateClassSummaryReport(students, grades, semester) {
    const totalStudents = students.length;
    let passedStudents = 0;
    let totalScore = 0;
    let studentsWithGrades = 0;

    const gradeDistribution = {
        excellent: 0, veryGood: 0, good: 0,
        acceptable: 0, weak: 0, fail: 0
    };

    for (const student of students) {
        const finalGrade = await calculateStudentFinalGrade(
            student.id,
            grades,
            semester,
            student.studentGrade || student.grade,
            student.studentSection || student.section
        );
        if (finalGrade !== null) {
            studentsWithGrades++;
            const gradeValue = parseFloat(finalGrade);
            totalScore += gradeValue;

            const gradeInfo = getGradeFromScore(finalGrade);
            if (gradeValue >= 50) passedStudents++;

            switch (gradeInfo.class) {
                case 'excellent': gradeDistribution.excellent++; break;
                case 'very-good': gradeDistribution.veryGood++; break;
                case 'good': gradeDistribution.good++; break;
                case 'acceptable': gradeDistribution.acceptable++; break;
                case 'weak': gradeDistribution.weak++; break;
                case 'fail': gradeDistribution.fail++; break;
            }
        }
    }

    const average = studentsWithGrades > 0 ? (totalScore / studentsWithGrades).toFixed(2) : 0;
    const successRate = totalStudents > 0 ? ((passedStudents / totalStudents) * 100).toFixed(1) : 0;

    return `
        <div class="report-summary-grid">
            <div class="summary-card">
                <h6>إجمالي الطلاب</h6>
                <div class="value">${totalStudents}</div>
            </div>
            <div class="summary-card">
                <h6>الطلاب الناجحون</h6>
                <div class="value">${passedStudents}</div>
            </div>
            <div class="summary-card">
                <h6>المتوسط العام</h6>
                <div class="value">${average}</div>
            </div>
            <div class="summary-card">
                <h6>معدل النجاح</h6>
                <div class="value">${successRate}%</div>
            </div>
        </div>

        <h5>توزيع التقديرات</h5>
        <div class="grade-distribution">
            <div class="grade-item excellent">
                <div class="grade-name">ممتاز (أ)</div>
                <div class="grade-count">${gradeDistribution.excellent}</div>
                <div class="grade-percentage">${totalStudents > 0 ? ((gradeDistribution.excellent / totalStudents) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item very-good">
                <div class="grade-name">جيد جداً (ب)</div>
                <div class="grade-count">${gradeDistribution.veryGood}</div>
                <div class="grade-percentage">${totalStudents > 0 ? ((gradeDistribution.veryGood / totalStudents) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item good">
                <div class="grade-name">جيد (ج)</div>
                <div class="grade-count">${gradeDistribution.good}</div>
                <div class="grade-percentage">${totalStudents > 0 ? ((gradeDistribution.good / totalStudents) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item acceptable">
                <div class="grade-name">مقبول (د)</div>
                <div class="grade-count">${gradeDistribution.acceptable}</div>
                <div class="grade-percentage">${totalStudents > 0 ? ((gradeDistribution.acceptable / totalStudents) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item weak">
                <div class="grade-name">ضعيف (هـ)</div>
                <div class="grade-count">${gradeDistribution.weak}</div>
                <div class="grade-percentage">${totalStudents > 0 ? ((gradeDistribution.weak / totalStudents) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item fail">
                <div class="grade-name">راسب (F)</div>
                <div class="grade-count">${gradeDistribution.fail}</div>
                <div class="grade-percentage">${totalStudents > 0 ? ((gradeDistribution.fail / totalStudents) * 100).toFixed(1) : 0}%</div>
            </div>
        </div>
    `;
}

// إنشاء تقرير درجات الطلاب
async function generateStudentGradesReport(students, grades, semester) {
    let tableRows = '';

    for (const student of students) {
        const finalGrade = await calculateStudentFinalGrade(
            student.id,
            grades,
            semester,
            student.studentGrade || student.grade,
            student.studentSection || student.section
        );
        const gradeInfo = finalGrade !== null ? getGradeFromScore(finalGrade) : { grade: '-', name: 'غير محدد' };
        const gradeValue = finalGrade !== null ? parseFloat(finalGrade) : 0;
        const status = finalGrade !== null && gradeValue >= 50 ? 'ناجح' : 'راسب';

        tableRows += `
            <tr>
                <td>${student.studentName || student.name || 'غير محدد'}</td>
                <td>${finalGrade !== null ? finalGrade + '%' : '-'}</td>
                <td>${gradeInfo.grade}</td>
                <td>${gradeInfo.name}</td>
                <td>${status}</td>
            </tr>
        `;
    }

    return `
        <h5>جدول درجات الطلاب</h5>
        <table>
            <thead>
                <tr>
                    <th>اسم الطالب</th>
                    <th>النسبة المئوية</th>
                    <th>التقدير</th>
                    <th>التقدير بالحروف</th>
                    <th>الحالة</th>
                </tr>
            </thead>
            <tbody>
                ${tableRows}
            </tbody>
        </table>
    `;
}

// إنشاء تقرير توزيع الدرجات
async function generateGradeDistributionReport(students, grades, semester) {
    const classSummary = await generateClassSummaryReport(students, grades, semester);
    const studentGrades = await generateStudentGradesReport(students, grades, semester);

    return `
        ${classSummary}
        <hr style="margin: 30px 0;">
        ${studentGrades}
    `;
}

// إنشاء تقرير تحليل الأداء
async function generatePerformanceAnalysisReport(students, grades, semester) {
    const classSummary = await generateClassSummaryReport(students, grades, semester);

    // تحليل الأداء
    let highPerformers = 0;
    let lowPerformers = 0;
    let averagePerformers = 0;

    for (const student of students) {
        const finalGrade = await calculateStudentFinalGrade(
            student.id,
            grades,
            semester,
            student.studentGrade || student.grade,
            student.studentSection || student.section
        );
        if (finalGrade !== null) {
            const gradeValue = parseFloat(finalGrade);
            if (gradeValue >= 80) highPerformers++;
            else if (gradeValue >= 60) averagePerformers++;
            else lowPerformers++;
        }
    }

    return `
        ${classSummary}
        <h5>تحليل مستويات الأداء</h5>
        <div class="grade-distribution">
            <div class="grade-item excellent">
                <div class="grade-name">أداء عالي (80+)</div>
                <div class="grade-count">${highPerformers}</div>
                <div class="grade-percentage">${students.length > 0 ? ((highPerformers / students.length) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item good">
                <div class="grade-name">أداء متوسط (60-79)</div>
                <div class="grade-count">${averagePerformers}</div>
                <div class="grade-percentage">${students.length > 0 ? ((averagePerformers / students.length) * 100).toFixed(1) : 0}%</div>
            </div>
            <div class="grade-item weak">
                <div class="grade-name">أداء منخفض (أقل من 60)</div>
                <div class="grade-count">${lowPerformers}</div>
                <div class="grade-percentage">${students.length > 0 ? ((lowPerformers / students.length) * 100).toFixed(1) : 0}%</div>
            </div>
        </div>
    `;
}

// إنشاء تقرير الطلاب المتفوقين
async function generateTopStudentsReport(students, grades, semester) {
    const topStudents = [];

    for (const student of students) {
        const finalGrade = await calculateStudentFinalGrade(
            student.id,
            grades,
            semester,
            student.studentGrade || student.grade,
            student.studentSection || student.section
        );
        const gradeValue = finalGrade !== null ? parseFloat(finalGrade) : 0;
        if (finalGrade !== null && gradeValue >= 80) {
            topStudents.push({
                name: student.studentName || student.name || 'غير محدد',
                grade: finalGrade,
                gradeInfo: getGradeFromScore(finalGrade)
            });
        }
    }

    // ترتيب الطلاب حسب الدرجة
    topStudents.sort((a, b) => b.grade - a.grade);

    let tableRows = '';
    topStudents.forEach((student, index) => {
        tableRows += `
            <tr>
                <td>${index + 1}</td>
                <td>${student.name}</td>
                <td>${student.grade}%</td>
                <td>${student.gradeInfo.grade}</td>
                <td>${student.gradeInfo.name}</td>
            </tr>
        `;
    });

    return `
        <h5>الطلاب المتفوقين (80 درجة فأكثر)</h5>
        <p>عدد الطلاب المتفوقين: ${topStudents.length} من أصل ${students.length}</p>
        ${topStudents.length > 0 ? `
            <table>
                <thead>
                    <tr>
                        <th>الترتيب</th>
                        <th>اسم الطالب</th>
                        <th>الدرجة</th>
                        <th>التقدير</th>
                        <th>التقدير بالحروف</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        ` : '<p>لا يوجد طلاب متفوقين في هذا الصف.</p>'}
    `;
}

// إنشاء تقرير الطلاب المحتاجين للدعم
async function generateWeakStudentsReport(students, grades, semester) {
    const weakStudents = [];

    for (const student of students) {
        const finalGrade = await calculateStudentFinalGrade(
            student.id,
            grades,
            semester,
            student.studentGrade || student.grade,
            student.studentSection || student.section
        );
        const gradeValue = finalGrade !== null ? parseFloat(finalGrade) : 0;
        if (finalGrade !== null && gradeValue < 60) {
            weakStudents.push({
                name: student.studentName || student.name || 'غير محدد',
                grade: finalGrade,
                gradeInfo: getGradeFromScore(finalGrade)
            });
        }
    }

    // ترتيب الطلاب حسب الدرجة (الأقل أولاً)
    weakStudents.sort((a, b) => a.grade - b.grade);

    let tableRows = '';
    weakStudents.forEach(student => {
        tableRows += `
            <tr>
                <td>${student.name}</td>
                <td>${student.grade}%</td>
                <td>${student.gradeInfo.grade}</td>
                <td>${student.gradeInfo.name}</td>
                <td>${parseFloat(student.grade) < 50 ? 'راسب' : 'يحتاج دعم'}</td>
            </tr>
        `;
    });

    return `
        <h5>الطلاب المحتاجين للدعم (أقل من 60 درجة)</h5>
        <p>عدد الطلاب المحتاجين للدعم: ${weakStudents.length} من أصل ${students.length}</p>
        ${weakStudents.length > 0 ? `
            <table>
                <thead>
                    <tr>
                        <th>اسم الطالب</th>
                        <th>الدرجة</th>
                        <th>التقدير</th>
                        <th>التقدير بالحروف</th>
                        <th>الحالة</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        ` : '<p>جميع الطلاب يحققون أداءً جيداً.</p>'}
    `;
}

// إنشاء تقرير مقارنة الفصول
async function generateSemesterComparisonReport(students, grades) {
    let firstSemesterTotal = 0, firstSemesterCount = 0;
    let secondSemesterTotal = 0, secondSemesterCount = 0;
    let firstSemesterPassed = 0, secondSemesterPassed = 0;

    // معالجة كل طالب بشكل متسلسل لتجنب مشاكل async
    for (const student of students) {
        try {
            const firstGrade = await calculateStudentFinalGrade(
                student.id,
                grades,
                'first',
                student.studentGrade || student.grade,
                student.studentSection || student.section
            );

            const secondGrade = await calculateStudentFinalGrade(
                student.id,
                grades,
                'second',
                student.studentGrade || student.grade,
                student.studentSection || student.section
            );

            if (firstGrade !== null && !isNaN(parseFloat(firstGrade))) {
                const gradeValue = parseFloat(firstGrade);
                firstSemesterTotal += gradeValue;
                firstSemesterCount++;
                if (gradeValue >= 50) firstSemesterPassed++;
            }

            if (secondGrade !== null && !isNaN(parseFloat(secondGrade))) {
                const gradeValue = parseFloat(secondGrade);
                secondSemesterTotal += gradeValue;
                secondSemesterCount++;
                if (gradeValue >= 50) secondSemesterPassed++;
            }
        } catch (error) {
            console.error(`خطأ في حساب درجات الطالب ${student.studentName}:`, error);
        }
    }

    const firstAverage = firstSemesterCount > 0 ? (firstSemesterTotal / firstSemesterCount).toFixed(2) : '0.00';
    const secondAverage = secondSemesterCount > 0 ? (secondSemesterTotal / secondSemesterCount).toFixed(2) : '0.00';
    const improvement = firstSemesterCount > 0 && secondSemesterCount > 0 ?
        (parseFloat(secondAverage) - parseFloat(firstAverage)).toFixed(2) : '0.00';

    const firstSuccessRate = firstSemesterCount > 0 ? ((firstSemesterPassed / firstSemesterCount) * 100).toFixed(1) : '0.0';
    const secondSuccessRate = secondSemesterCount > 0 ? ((secondSemesterPassed / secondSemesterCount) * 100).toFixed(1) : '0.0';

    // تحديد حالة التحسن
    let analysisText = 'لا توجد بيانات كافية للمقارنة';
    let improvementClass = 'neutral';

    if (firstSemesterCount > 0 && secondSemesterCount > 0) {
        const improvementValue = parseFloat(improvement);
        if (improvementValue > 2) {
            analysisText = `تحسن ملحوظ في الأداء بمقدار ${improvement} نقطة`;
            improvementClass = 'positive';
        } else if (improvementValue < -2) {
            analysisText = `انخفاض في الأداء بمقدار ${Math.abs(improvement)} نقطة`;
            improvementClass = 'negative';
        } else {
            analysisText = 'أداء مستقر مع تغيير طفيف';
            improvementClass = 'neutral';
        }
    }

    return `
        <h5>📊 مقارنة أداء الفصلين الدراسيين</h5>

        <div class="report-summary-grid">
            <div class="summary-card">
                <h6>📈 متوسط الفصل الأول</h6>
                <div class="value">${firstAverage}%</div>
                <small>${firstSemesterCount} طالب</small>
            </div>
            <div class="summary-card">
                <h6>📈 متوسط الفصل الثاني</h6>
                <div class="value">${secondAverage}%</div>
                <small>${secondSemesterCount} طالب</small>
            </div>
            <div class="summary-card ${improvementClass}">
                <h6>📊 مقدار التحسن</h6>
                <div class="value">${parseFloat(improvement) > 0 ? '+' : ''}${improvement}%</div>
                <small>${improvementClass === 'positive' ? 'تحسن' : improvementClass === 'negative' ? 'انخفاض' : 'مستقر'}</small>
            </div>
        </div>

        <div class="comparison-details">
            <h6>📋 تفاصيل المقارنة:</h6>
            <div class="details-grid">
                <div class="detail-item">
                    <strong>معدل النجاح - الفصل الأول:</strong> ${firstSuccessRate}% (${firstSemesterPassed} من ${firstSemesterCount})
                </div>
                <div class="detail-item">
                    <strong>معدل النجاح - الفصل الثاني:</strong> ${secondSuccessRate}% (${secondSemesterPassed} من ${secondSemesterCount})
                </div>
                <div class="detail-item analysis-text ${improvementClass}">
                    <strong>التحليل:</strong> ${analysisText}
                </div>
            </div>
        </div>

        <style>
            .summary-card.positive .value { color: #28a745; }
            .summary-card.negative .value { color: #dc3545; }
            .summary-card.neutral .value { color: #6c757d; }
            .comparison-details { margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px; }
            .details-grid { display: grid; gap: 10px; margin-top: 10px; }
            .detail-item { padding: 8px; background: white; border-radius: 5px; border-left: 4px solid #dee2e6; }
            .detail-item.positive { border-left-color: #28a745; }
            .detail-item.negative { border-left-color: #dc3545; }
            .detail-item.neutral { border-left-color: #6c757d; }
        </style>
    `;
}

// إنشاء التقرير المفصل
async function generateDetailedReport(students, grades, semester) {
    const classSummary = await generateClassSummaryReport(students, grades, semester);
    const studentGrades = await generateStudentGradesReport(students, grades, semester);
    const topStudents = await generateTopStudentsReport(students, grades, semester);
    const weakStudents = await generateWeakStudentsReport(students, grades, semester);

    return `
        ${classSummary}
        <hr style="margin: 30px 0;">
        ${studentGrades}
        <hr style="margin: 30px 0;">
        ${topStudents}
        <hr style="margin: 30px 0;">
        ${weakStudents}
    `;
}

// إضافة بيانات تجريبية إذا لم تكن موجودة
function initializeTestData() {
    const students = getStudents();
    const grades = getGrades();

    // إذا لم توجد بيانات، أضف بيانات تجريبية
    if (students.length === 0) {
        const testStudents = [
            { id: 1, name: 'أحمد محمد', grade: 'الأول', section: 'أ' },
            { id: 2, name: 'فاطمة علي', grade: 'الأول', section: 'أ' },
            { id: 3, name: 'محمد أحمد', grade: 'الأول', section: 'ب' },
            { id: 4, name: 'عائشة سالم', grade: 'الثاني', section: 'أ' },
            { id: 5, name: 'عبدالله خالد', grade: 'الثاني', section: 'أ' }
        ];

        const testGrades = [
            { studentId: 1, subject: 'الرياضيات', firstSemester: 85, secondSemester: 90 },
            { studentId: 1, subject: 'العلوم', firstSemester: 78, secondSemester: 82 },
            { studentId: 2, subject: 'الرياضيات', firstSemester: 92, secondSemester: 95 },
            { studentId: 2, subject: 'العلوم', firstSemester: 88, secondSemester: 91 },
            { studentId: 3, subject: 'الرياضيات', firstSemester: 65, secondSemester: 70 },
            { studentId: 3, subject: 'العلوم', firstSemester: 72, secondSemester: 75 },
            { studentId: 4, subject: 'الرياضيات', firstSemester: 95, secondSemester: 98 },
            { studentId: 4, subject: 'العلوم', firstSemester: 93, secondSemester: 96 },
            { studentId: 5, subject: 'الرياضيات', firstSemester: 45, secondSemester: 55 },
            { studentId: 5, subject: 'العلوم', firstSemester: 50, secondSemester: 60 }
        ];

        // حفظ البيانات التجريبية
        localStorage.setItem('students', JSON.stringify(testStudents));
        localStorage.setItem('grades', JSON.stringify(testGrades));

        console.log('تم إضافة بيانات تجريبية للتقارير');
    }
}

// تهيئة نظام التقارير عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // إضافة بيانات تجريبية إذا لزم الأمر
    setTimeout(() => {
        initializeTestData();
    }, 1000);

    // تحديث حالة الأزرار عند تغيير القيم
    const selects = ['report-grade-select', 'report-section-select', 'report-type-select'];
    selects.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', updateReportButton);
        }
    });
});
