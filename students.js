// إدارة الطلاب - ملف JavaScript لإدارة بيانات الطلاب
class StudentsManager { // تعريف فئة إدارة الطلاب
    constructor() { // دالة البناء للفئة
        this.currentEditingId = null; // معرف الطالب الذي يتم تعديله حالياً
        this.students = []; // مصفوفة لحفظ بيانات جميع الطلاب
    }

    // تهيئة إدارة الطلاب - دالة لبدء تشغيل النظام
    async init() { // دالة غير متزامنة للتهيئة
        await this.loadStudents(); // تحميل بيانات الطلاب من قاعدة البيانات
        this.setupEventListeners(); // إعداد مستمعي الأحداث للتفاعل مع المستخدم
    }

    // إعداد مستمعي الأحداث - ربط الأحداث بالعناصر في الصفحة
    setupEventListeners() { // دالة لإعداد التفاعل مع المستخدم
        // نموذج إضافة طالب - البحث عن نموذج إدخال بيانات الطالب
        const studentForm = document.getElementById('student-form'); // الحصول على نموذج الطالب من HTML
        if (studentForm) { // التحقق من وجود النموذج
            studentForm.addEventListener('submit', (e) => this.handleStudentSubmit(e)); // ربط حدث الإرسال بدالة المعالجة
        }

        // البحث في الطلاب - إعداد خاصية البحث
        const searchInput = document.getElementById('search-students'); // الحصول على حقل البحث من HTML
        if (searchInput) { // التحقق من وجود حقل البحث
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value)); // ربط حدث الكتابة بدالة البحث
        }
    }

    // تحميل الطلاب من قاعدة البيانات - استرجاع البيانات المحفوظة
    async loadStudents() { // دالة غير متزامنة لتحميل البيانات
        try { // محاولة تنفيذ العملية
            this.students = await database.getAllStudents(); // استرجاع جميع الطلاب من قاعدة البيانات
            this.renderStudentsTable(); // عرض الطلاب في الجدول
        } catch (error) { // في حالة حدوث خطأ
            console.error('خطأ في تحميل الطلاب:', error); // طباعة الخطأ في وحدة التحكم
            this.showMessage('خطأ في تحميل بيانات الطلاب', 'error'); // عرض رسالة خطأ للمستخدم
        }
    }

    // عرض جدول الطلاب - إظهار البيانات في جدول HTML
    renderStudentsTable(studentsToShow = null) { // دالة لعرض الطلاب مع إمكانية تمرير قائمة مخصصة
        const tbody = document.getElementById('students-tbody'); // الحصول على جسم الجدول من HTML
        const countElement = document.getElementById('students-count-text'); // الحصول على عنصر عداد الطلاب
        if (!tbody) return; // إذا لم يوجد الجدول، اخرج من الدالة

        const students = studentsToShow || this.students; // استخدام القائمة المرسلة أو القائمة الافتراضية

        // تحديث عداد الطلاب - إظهار العدد الإجمالي
        if (countElement) { // التحقق من وجود عنصر العداد
            countElement.textContent = `إجمالي الطلاب: ${students.length}`; // تحديث النص ليظهر عدد الطلاب
        }

        if (students.length === 0) { // إذا لم يكن هناك طلاب
            tbody.innerHTML = ` // إدراج HTML لعرض رسالة عدم وجود بيانات
                <tr> // صف في الجدول
                    <td colspan="6" style="text-align: center; padding: 40px; color: #666;"> // خلية تمتد عبر 6 أعمدة
                        لا توجد بيانات طلاب // رسالة للمستخدم
                    </td>
                </tr>
            `;
            return; // الخروج من الدالة
        }

        // إنشاء صفوف الجدول لكل طالب - تحويل بيانات الطلاب إلى HTML
        tbody.innerHTML = students.map((student, index) => {
            // إنشاء صف HTML لكل طالب
            return `
            <tr>
                <td>${index + 1}</td>
                <td>${student.studentName}</td>
                <td>${student.studentGrade}</td>
                <td>${student.studentSection}</td>
                <td>${new Date(student.createdAt).toLocaleDateString('en-GB')}</td>
                <td>
                    <button class="btn btn-warning" onclick="studentsManager.editStudent(${student.id})"
                            style="margin-left: 5px; padding: 6px 12px; font-size: 12px;">
                        تعديل
                    </button>
                    <button class="btn btn-danger" onclick="studentsManager.deleteStudent(${student.id})"
                            style="padding: 6px 12px; font-size: 12px;">
                        حذف
                    </button>
                </td>
            </tr>
            `;
        }).join(''); // ربط جميع الصفوف معاً لتكوين الجدول الكامل
    }

    // معالجة إرسال نموذج الطالب - دالة لمعالجة إضافة أو تعديل طالب
    async handleStudentSubmit(e) { // دالة غير متزامنة لمعالجة الإرسال
        e.preventDefault(); // منع الإرسال الافتراضي للنموذج

        const formData = new FormData(e.target); // استخراج البيانات من النموذج
        const studentData = { // إنشاء كائن بيانات الطالب
            studentName: formData.get('studentName').trim(), // اسم الطالب مع إزالة المسافات الزائدة
            studentGrade: formData.get('studentGrade'), // صف الطالب
            studentSection: formData.get('studentSection') // شعبة الطالب
        };

        // التحقق من صحة البيانات - فحص البيانات المدخلة
        if (!this.validateStudentData(studentData)) { // إذا كانت البيانات غير صحيحة
            return; // الخروج من الدالة
        }

        try {
            if (this.currentEditingId) {
                // تحديث طالب موجود
                await database.updateStudent(this.currentEditingId, studentData);
                this.showMessage('تم تحديث بيانات الطالب بنجاح', 'success');
                this.currentEditingId = null;
            } else {
                // إضافة طالب جديد
                // التحقق من عدم تكرار الطالب (نفس الاسم والصف والشعبة)
                const existingStudent = this.students.find(s =>
                    s.studentName === studentData.studentName &&
                    s.studentGrade === studentData.studentGrade &&
                    s.studentSection === studentData.studentSection
                );

                if (existingStudent) {
                    this.showMessage('الطالب موجود مسبقاً في نفس الصف والشعبة', 'error');
                    return;
                }

                await database.addStudent(studentData);
                this.showMessage('تم إضافة الطالب بنجاح', 'success');
            }

            // إعادة تحميل البيانات وإخفاء النموذج
            await this.loadStudents();
            this.hideAddStudentForm();
            e.target.reset();

        } catch (error) {
            console.error('خطأ في حفظ بيانات الطالب:', error);
            this.showMessage('خطأ في حفظ بيانات الطالب', 'error');
        }
    }

    // التحقق من صحة بيانات الطالب
    validateStudentData(data) {
        if (!data.studentName || data.studentName.length < 2) {
            this.showMessage('اسم الطالب مطلوب ويجب أن يكون أكثر من حرفين', 'error');
            return false;
        }

        if (!data.studentGrade) {
            this.showMessage('الصف مطلوب', 'error');
            return false;
        }

        if (!data.studentSection) {
            this.showMessage('الشعبة مطلوبة', 'error');
            return false;
        }

        return true;
    }

    // تعديل طالب
    async editStudent(id) {
        const student = this.students.find(s => s.id === id);
        if (!student) {
            this.showMessage('الطالب غير موجود', 'error');
            return;
        }

        // ملء النموذج ببيانات الطالب
        document.getElementById('student-name').value = student.studentName;
        document.getElementById('student-grade').value = student.studentGrade;
        document.getElementById('student-section').value = student.studentSection;

        // تغيير عنوان النموذج
        const formTitle = document.querySelector('#add-student-form h4');
        if (formTitle) {
            formTitle.textContent = 'تعديل بيانات الطالب';
        }

        // تغيير نص زر الحفظ
        const submitButton = document.querySelector('#student-form button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = 'تحديث';
        }

        this.currentEditingId = id;
        this.showAddStudentForm();
    }

    // حذف طالب
    async deleteStudent(id) {
        const student = this.students.find(s => s.id === id);
        if (!student) {
            this.showMessage('الطالب غير موجود', 'error');
            return;
        }

        const confirmed = await this.showConfirmation(
            `هل أنت متأكد من حذف الطالب "${student.studentName}"؟\nسيتم حذف جميع درجاته أيضاً.`
        );

        if (confirmed) {
            try {
                await database.deleteStudent(id);
                this.showMessage('تم حذف الطالب بنجاح', 'success');
                await this.loadStudents();
            } catch (error) {
                console.error('خطأ في حذف الطالب:', error);
                this.showMessage('خطأ في حذف الطالب', 'error');
            }
        }
    }

    // البحث في الطلاب
    async handleSearch(searchTerm) {
        if (!searchTerm.trim()) {
            this.applyFilters();
            return;
        }

        try {
            const searchResults = await database.searchStudents(searchTerm);
            this.renderStudentsTable(searchResults);
        } catch (error) {
            console.error('خطأ في البحث:', error);
            this.showMessage('خطأ في البحث', 'error');
        }
    }

    // تطبيق الفلاتر
    async applyFilters() {
        const gradeFilter = document.getElementById('filter-grade')?.value || '';
        const sectionFilter = document.getElementById('filter-section')?.value || '';
        const searchTerm = document.getElementById('search-students')?.value || '';

        try {
            let filteredStudents = this.students;

            // تطبيق فلتر الصف والشعبة
            if (gradeFilter || sectionFilter) {
                filteredStudents = await database.filterStudents(gradeFilter, sectionFilter);
            }

            // تطبيق البحث النصي
            if (searchTerm.trim()) {
                filteredStudents = filteredStudents.filter(student =>
                    student.studentName.includes(searchTerm) ||
                    student.studentGrade.includes(searchTerm) ||
                    student.studentSection.includes(searchTerm)
                );
            }

            this.renderStudentsTable(filteredStudents);
        } catch (error) {
            console.error('خطأ في تطبيق الفلاتر:', error);
            this.showMessage('خطأ في تطبيق الفلاتر', 'error');
        }
    }

    // الحصول على الطلاب المفلترين
    async getFilteredStudents() {
        const gradeFilter = document.getElementById('filter-grade')?.value || '';
        const sectionFilter = document.getElementById('filter-section')?.value || '';
        const searchTerm = document.getElementById('search-students')?.value || '';

        try {
            let filteredStudents = this.students;

            // تطبيق فلتر الصف والشعبة
            if (gradeFilter || sectionFilter) {
                filteredStudents = await database.filterStudents(gradeFilter, sectionFilter);
            }

            // تطبيق البحث النصي
            if (searchTerm.trim()) {
                filteredStudents = filteredStudents.filter(student =>
                    student.studentName.includes(searchTerm) ||
                    student.studentGrade.includes(searchTerm) ||
                    student.studentSection.includes(searchTerm)
                );
            }

            return filteredStudents;
        } catch (error) {
            console.error('خطأ في الحصول على الطلاب المفلترين:', error);
            return [];
        }
    }

    // استيراد الطلاب من ملف
    async handleFileImport(file) {
        if (!file) return;

        try {
            let studentsData = [];

            if (file.name.endsWith('.csv')) {
                const text = await file.text();
                studentsData = this.parseCSV(text);
            } else if (file.name.endsWith('.json')) {
                const text = await file.text();
                const jsonData = JSON.parse(text);
                studentsData = jsonData.students || jsonData;
            } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                // معالجة ملفات Excel
                if (typeof XLSX === 'undefined') {
                    this.showMessage('مكتبة Excel غير متاحة. يرجى استخدام ملف CSV', 'error');
                    return;
                }

                studentsData = await this.parseExcel(file);
            } else {
                this.showMessage('نوع الملف غير مدعوم. يرجى استخدام Excel (.xlsx) أو CSV أو JSON', 'error');
                return;
            }

            await this.importStudentsData(studentsData);

        } catch (error) {
            console.error('خطأ في استيراد الملف:', error);
            this.showMessage('خطأ في قراءة الملف: ' + error.message, 'error');
        }
    }

    // تحليل ملف Excel
    async parseExcel(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });

                    // البحث عن ورقة البيانات
                    let sheetName = 'بيانات الطلاب';
                    if (!workbook.SheetNames.includes(sheetName)) {
                        // استخدام أول ورقة متاحة
                        sheetName = workbook.SheetNames[0];
                    }

                    const worksheet = workbook.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                    const students = [];
                    let headerFound = false;
                    let nameCol = -1, gradeCol = -1, sectionCol = -1;

                    for (let i = 0; i < jsonData.length; i++) {
                        const row = jsonData[i];

                        // تخطي الصفوف الفارغة والتعليقات
                        if (!row || row.length === 0 || (row[0] && row[0].toString().startsWith('#'))) {
                            continue;
                        }

                        // البحث عن رأس الجدول
                        if (!headerFound) {
                            for (let j = 0; j < row.length; j++) {
                                const cell = row[j] ? row[j].toString().trim() : '';
                                if (cell.includes('اسم الطالب') || cell.includes('الاسم')) {
                                    nameCol = j;
                                }
                                if (cell.includes('الصف')) {
                                    gradeCol = j;
                                }
                                if (cell.includes('الشعبة')) {
                                    sectionCol = j;
                                }
                            }

                            if (nameCol >= 0 && gradeCol >= 0 && sectionCol >= 0) {
                                headerFound = true;
                            }
                            continue;
                        }

                        // استخراج بيانات الطالب
                        if (headerFound && row.length > Math.max(nameCol, gradeCol, sectionCol)) {
                            const studentName = row[nameCol] ? row[nameCol].toString().trim() : '';
                            const studentGrade = row[gradeCol] ? row[gradeCol].toString().trim() : '';
                            const studentSection = row[sectionCol] ? row[sectionCol].toString().trim() : '';

                            if (studentName && studentGrade && studentSection) {
                                students.push({
                                    studentName: studentName,
                                    studentGrade: studentGrade,
                                    studentSection: studentSection
                                });
                            }
                        }
                    }

                    if (students.length === 0) {
                        reject(new Error('لم يتم العثور على بيانات صحيحة في الملف. تأكد من وجود الأعمدة: اسم الطالب، الصف، الشعبة'));
                    } else {
                        resolve(students);
                    }

                } catch (error) {
                    reject(new Error('خطأ في قراءة ملف Excel: ' + error.message));
                }
            };

            reader.onerror = () => {
                reject(new Error('خطأ في قراءة الملف'));
            };

            reader.readAsArrayBuffer(file);
        });
    }

    // تحليل ملف CSV
    parseCSV(text) {
        const lines = text.split('\n').filter(line => line.trim());
        const students = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const parts = line.split(',').map(part => part.trim());

            if (parts.length >= 3) {
                students.push({
                    studentName: parts[0],
                    studentGrade: parts[1],
                    studentSection: parts[2]
                });
            }
        }

        return students;
    }

    // معالجة الاستيراد اليدوي
    async processManualImport() {
        const textarea = document.getElementById('manual-import');
        if (!textarea || !textarea.value.trim()) {
            this.showMessage('يرجى إدخال بيانات الطلاب', 'error');
            return;
        }

        try {
            const lines = textarea.value.split('\n').filter(line => line.trim());
            const studentsData = [];

            for (const line of lines) {
                const parts = line.split('،').map(part => part.trim());

                if (parts.length >= 3) {
                    studentsData.push({
                        studentName: parts[0],
                        studentGrade: parts[1],
                        studentSection: parts[2]
                    });
                }
            }

            if (studentsData.length === 0) {
                this.showMessage('لم يتم العثور على بيانات صحيحة', 'error');
                return;
            }

            await this.importStudentsData(studentsData);
            textarea.value = '';

        } catch (error) {
            console.error('خطأ في معالجة البيانات:', error);
            this.showMessage('خطأ في معالجة البيانات', 'error');
        }
    }

    // استيراد بيانات الطلاب
    async importStudentsData(studentsData) {
        if (!studentsData || studentsData.length === 0) {
            this.showMessage('لا توجد بيانات للاستيراد', 'error');
            return;
        }

        try {
            const result = await database.addMultipleStudents(studentsData);

            let message = `تم استيراد ${result.success} طالب من أصل ${result.total}`;

            if (result.errors.length > 0) {
                message += `\nتم تخطي ${result.errors.length} طالب (مكرر أو خطأ في البيانات)`;
            }

            this.showMessage(message, result.errors.length === 0 ? 'success' : 'warning');

            // إعادة تحميل البيانات
            await this.loadStudents();
            this.hideImportStudentsForm();

        } catch (error) {
            console.error('خطأ في استيراد البيانات:', error);
            this.showMessage('خطأ في استيراد البيانات', 'error');
        }
    }

    // تصدير الطلاب
    async exportStudents() {
        try {
            const students = await database.getAllStudents();

            if (students.length === 0) {
                this.showMessage('لا توجد بيانات للتصدير', 'error');
                return;
            }

            // إنشاء ملف CSV
            let csvContent = 'اسم الطالب,الصف,الشعبة,تاريخ الإضافة\n';

            students.forEach(student => {
                csvContent += `${student.studentName},${student.studentGrade},${student.studentSection},${new Date(student.createdAt).toLocaleDateString('ar-SA')}\n`;
            });

            // تحميل الملف
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
            link.click();

            this.showMessage('تم تصدير البيانات بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في تصدير البيانات:', error);
            this.showMessage('خطأ في تصدير البيانات', 'error');
        }
    }

    // تحميل نموذج Excel فارغ
    downloadTemplate() {
        try {
            // إنشاء نموذج CSV فارغ مع رؤوس الأعمدة وصفوف فارغة
            let templateContent = 'اسم الطالب,الصف,الشعبة\n';

            // إضافة 20 صف فارغ كنموذج
            for (let i = 0; i < 20; i++) {
                templateContent += ',,\n';
            }

            // تحميل الملف
            const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'نموذج_بيانات_الطلاب.csv';
            link.click();

            this.showMessage('تم تحميل النموذج الفارغ بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في تحميل النموذج:', error);
            this.showMessage('خطأ في تحميل النموذج', 'error');
        }
    }

    // إنشاء نموذج Excel متقدم مع تعليمات
    downloadAdvancedTemplate() {
        try {
            let templateContent = 'اسم الطالب,الصف,الشعبة\n';

            // إضافة تعليقات توضيحية
            templateContent += '# تعليمات الاستخدام:\n';
            templateContent += '# 1. احذف هذه الأسطر التوضيحية قبل رفع الملف\n';
            templateContent += '# 2. اكتب اسم الطالب كاملاً في العمود الأول\n';
            templateContent += '# 3. اختر الصف من: الأول، الثاني، الثالث، الرابع، الخامس، السادس، السابع، الثامن، التاسع، العاشر، الحادي عشر، الثاني عشر\n';
            templateContent += '# 4. اختر الشعبة من: أ، ب، ج، د، هـ، و، ز، س، ح، ط، ي، ك، ل، م، ن\n';
            templateContent += '# 5. لا تترك خلايا فارغة في الأعمدة المطلوبة\n';
            templateContent += '#\n';
            templateContent += '# مثال:\n';
            templateContent += 'أحمد محمد علي,الأول,أ\n';
            templateContent += 'فاطمة أحمد حسن,الثاني,ب\n';
            templateContent += '#\n';
            templateContent += '# ابدأ إدخال البيانات من السطر التالي:\n';

            // إضافة صفوف فارغة للإدخال
            for (let i = 0; i < 30; i++) {
                templateContent += ',,\n';
            }

            // تحميل الملف
            const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = 'نموذج_بيانات_الطلاب_مع_التعليمات.csv';
            link.click();

            this.showMessage('تم تحميل النموذج المتقدم بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في تحميل النموذج المتقدم:', error);
            this.showMessage('خطأ في تحميل النموذج المتقدم', 'error');
        }
    }

    // تحميل نموذج Excel (.xlsx) بسيط
    downloadExcelTemplate() {
        try {
            // التحقق من وجود مكتبة XLSX
            if (typeof XLSX === 'undefined') {
                this.showMessage('مكتبة Excel غير متاحة. سيتم تحميل ملف CSV بدلاً من ذلك.', 'warning');
                this.downloadTemplate();
                return;
            }

            // إنشاء workbook جديد
            const wb = XLSX.utils.book_new();

            // إنشاء البيانات
            const data = [
                ['اسم الطالب', 'الصف', 'الشعبة']
            ];

            // إضافة 25 صف فارغ
            for (let i = 0; i < 25; i++) {
                data.push(['', '', '']);
            }

            // إنشاء worksheet
            const ws = XLSX.utils.aoa_to_sheet(data);

            // تحديد عرض الأعمدة
            ws['!cols'] = [
                { wch: 25 }, // عرض عمود اسم الطالب
                { wch: 15 }, // عرض عمود الصف
                { wch: 10 }  // عرض عمود الشعبة
            ];

            // تنسيق رأس الجدول
            const headerStyle = {
                font: { bold: true, color: { rgb: "FFFFFF" } },
                fill: { fgColor: { rgb: "4472C4" } },
                alignment: { horizontal: "center", vertical: "center" }
            };

            // تطبيق التنسيق على رأس الجدول
            ws['A1'].s = headerStyle;
            ws['B1'].s = headerStyle;
            ws['C1'].s = headerStyle;

            // إضافة الـ worksheet إلى الـ workbook
            XLSX.utils.book_append_sheet(wb, ws, 'بيانات الطلاب');

            // تحميل الملف
            XLSX.writeFile(wb, 'نموذج_بيانات_الطلاب.xlsx');

            this.showMessage('تم تحميل نموذج Excel بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في إنشاء ملف Excel:', error);
            this.showMessage('خطأ في إنشاء ملف Excel. سيتم تحميل ملف CSV بدلاً من ذلك.', 'warning');
            this.downloadTemplate();
        }
    }

    // تحميل نموذج Excel مع التعليمات والأمثلة
    downloadExcelTemplateWithInstructions() {
        try {
            // التحقق من وجود مكتبة XLSX
            if (typeof XLSX === 'undefined') {
                this.showMessage('مكتبة Excel غير متاحة. سيتم تحميل ملف CSV بدلاً من ذلك.', 'warning');
                this.downloadAdvancedTemplate();
                return;
            }

            // إنشاء workbook جديد
            const wb = XLSX.utils.book_new();

            // إنشاء ورقة التعليمات
            const instructionsData = [
                ['تعليمات استخدام النموذج'],
                [''],
                ['1. اكتب اسم الطالب كاملاً في العمود الأول'],
                ['2. اختر الصف من القائمة التالية:'],
                ['   الأول، الثاني، الثالث، الرابع، الخامس، السادس، السابع، الثامن، التاسع، العاشر، الحادي عشر، الثاني عشر'],
                ['3. اختر الشعبة من القائمة التالية:'],
                ['   أ، ب، ج، د، هـ، و، ز، س، ح، ط، ي، ك، ل، م، ن'],
                ['4. لا تترك خلايا فارغة في الأعمدة المطلوبة'],
                ['5. تأكد من كتابة الصف والشعبة بالضبط كما هو موضح'],
                [''],
                ['أمثلة صحيحة:'],
                ['اسم الطالب', 'الصف', 'الشعبة'],
                ['أحمد محمد علي', 'الأول', 'أ'],
                ['فاطمة أحمد حسن', 'الثاني', 'ب'],
                ['محمد علي سالم', 'الثالث', 'ج'],
                [''],
                ['ملاحظة: بعد ملء البيانات، انتقل إلى ورقة "بيانات الطلاب"'],
                ['واحفظ الملف بصيغة Excel (.xlsx) أو CSV']
            ];

            const instructionsWs = XLSX.utils.aoa_to_sheet(instructionsData);

            // تنسيق ورقة التعليمات
            instructionsWs['!cols'] = [{ wch: 50 }, { wch: 15 }, { wch: 10 }];

            // تنسيق العنوان الرئيسي
            if (instructionsWs['A1']) {
                instructionsWs['A1'].s = {
                    font: { bold: true, size: 16, color: { rgb: "FFFFFF" } },
                    fill: { fgColor: { rgb: "D70040" } },
                    alignment: { horizontal: "center", vertical: "center" }
                };
            }

            // إنشاء ورقة البيانات
            const dataSheet = [
                ['اسم الطالب', 'الصف', 'الشعبة']
            ];

            // إضافة 30 صف فارغ
            for (let i = 0; i < 30; i++) {
                dataSheet.push(['', '', '']);
            }

            const dataWs = XLSX.utils.aoa_to_sheet(dataSheet);

            // تحديد عرض الأعمدة
            dataWs['!cols'] = [
                { wch: 25 }, // عرض عمود اسم الطالب
                { wch: 15 }, // عرض عمود الصف
                { wch: 10 }  // عرض عمود الشعبة
            ];

            // تنسيق رأس الجدول
            const headerStyle = {
                font: { bold: true, color: { rgb: "FFFFFF" } },
                fill: { fgColor: { rgb: "4472C4" } },
                alignment: { horizontal: "center", vertical: "center" }
            };

            // تطبيق التنسيق على رأس الجدول
            dataWs['A1'].s = headerStyle;
            dataWs['B1'].s = headerStyle;
            dataWs['C1'].s = headerStyle;

            // إضافة قائمة منسدلة للصفوف (إذا كان مدعوماً)
            const gradeValidation = {
                type: 'list',
                allowBlank: false,
                formula1: '"الأول,الثاني,الثالث,الرابع,الخامس,السادس"'
            };

            const sectionValidation = {
                type: 'list',
                allowBlank: false,
                formula1: '"أ,ب,ج,د,هـ,و,ز,س,ح,ط,ي,ك,ل,م,ن"'
            };

            // إضافة الأوراق إلى الـ workbook
            XLSX.utils.book_append_sheet(wb, instructionsWs, 'التعليمات');
            XLSX.utils.book_append_sheet(wb, dataWs, 'بيانات الطلاب');

            // تحميل الملف
            XLSX.writeFile(wb, 'نموذج_بيانات_الطلاب_مع_التعليمات.xlsx');

            this.showMessage('تم تحميل نموذج Excel المتقدم بنجاح', 'success');

        } catch (error) {
            console.error('خطأ في إنشاء ملف Excel المتقدم:', error);
            this.showMessage('خطأ في إنشاء ملف Excel. سيتم تحميل ملف CSV بدلاً من ذلك.', 'warning');
            this.downloadAdvancedTemplate();
        }
    }

    // عرض نموذج إضافة طالب
    showAddStudentForm() {
        const form = document.getElementById('add-student-form');
        if (form) {
            form.style.display = 'block';
            form.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // إخفاء نموذج إضافة طالب
    hideAddStudentForm() {
        const form = document.getElementById('add-student-form');
        if (form) {
            form.style.display = 'none';
        }

        // إعادة تعيين النموذج
        const studentForm = document.getElementById('student-form');
        if (studentForm) {
            studentForm.reset();
        }

        // إعادة تعيين العنوان والزر
        const formTitle = document.querySelector('#add-student-form h4');
        if (formTitle) {
            formTitle.textContent = 'إضافة طالب جديد';
        }

        const submitButton = document.querySelector('#student-form button[type="submit"]');
        if (submitButton) {
            submitButton.textContent = 'حفظ';
        }

        this.currentEditingId = null;
    }

    // عرض نموذج استيراد الطلاب
    showImportStudentsForm() {
        const form = document.getElementById('import-students-form');
        if (form) {
            form.style.display = 'block';
            form.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // إخفاء نموذج استيراد الطلاب
    hideImportStudentsForm() {
        const form = document.getElementById('import-students-form');
        if (form) {
            form.style.display = 'none';
        }

        // إعادة تعيين النماذج
        const fileInput = document.getElementById('students-file');
        if (fileInput) {
            fileInput.value = '';
        }

        const textarea = document.getElementById('manual-import');
        if (textarea) {
            textarea.value = '';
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

    // عرض نافذة التأكيد
    showConfirmation(message) {
        return new Promise((resolve) => {
            const modal = document.getElementById('confirmation-modal');
            const messageElement = document.getElementById('confirmation-message');
            const yesButton = document.getElementById('confirm-yes');
            const noButton = document.getElementById('confirm-no');

            messageElement.textContent = message;
            modal.style.display = 'flex';

            const handleYes = () => {
                modal.style.display = 'none';
                yesButton.removeEventListener('click', handleYes);
                noButton.removeEventListener('click', handleNo);
                resolve(true);
            };

            const handleNo = () => {
                modal.style.display = 'none';
                yesButton.removeEventListener('click', handleYes);
                noButton.removeEventListener('click', handleNo);
                resolve(false);
            };

            yesButton.addEventListener('click', handleYes);
            noButton.addEventListener('click', handleNo);
        });
    }
}

// إنشاء مثيل من مدير الطلاب
const studentsManager = new StudentsManager();

// تصدير الكلاس والمثيل للنطاق العام
window.StudentsManager = StudentsManager;
window.studentsManager = studentsManager;

// دوال عامة للاستخدام في HTML
function showAddStudentForm() {
    studentsManager.showAddStudentForm();
}

function hideAddStudentForm() {
    studentsManager.hideAddStudentForm();
}

function showImportStudentsForm() {
    studentsManager.showImportStudentsForm();
}

function hideImportStudentsForm() {
    studentsManager.hideImportStudentsForm();
}

function searchStudents() {
    const searchInput = document.getElementById('search-students');
    if (searchInput) {
        studentsManager.handleSearch(searchInput.value);
    }
}

function filterStudents() {
    studentsManager.applyFilters();
}

function handleFileImport(event) {
    const file = event.target.files[0];
    if (file) {
        studentsManager.handleFileImport(file);
    }
}

function processManualImport() {
    studentsManager.processManualImport();
}

function exportStudents() {
    studentsManager.exportStudents();
}

function downloadTemplate() {
    studentsManager.downloadTemplate();
}

function downloadAdvancedTemplate() {
    studentsManager.downloadAdvancedTemplate();
}

function downloadExcelTemplate() {
    studentsManager.downloadExcelTemplate();
}

function downloadExcelTemplateWithInstructions() {
    studentsManager.downloadExcelTemplateWithInstructions();
}

function printCurrentStudentsList() {
    const gradeFilter = document.getElementById('filter-grade').value;
    const sectionFilter = document.getElementById('filter-section').value;
    printStudentsList(gradeFilter, sectionFilter);
}
