// إدارة قاعدة البيانات باستخدام IndexedDB (بديل SQLite في المتصفح)
class Database {
    constructor() {
        this.dbName = 'StudentGradesDB';
        this.version = 1;
        this.db = null;

        // التحقق من دعم IndexedDB
        if (!window.indexedDB) {
            throw new Error('المتصفح لا يدعم IndexedDB');
        }
    }

    // تهيئة قاعدة البيانات
    async init() {
        return new Promise((resolve, reject) => {
            try {
                console.log('محاولة فتح قاعدة البيانات:', this.dbName);

                // التحقق من دعم IndexedDB
                if (!window.indexedDB) {
                    throw new Error('المتصفح لا يدعم IndexedDB');
                }

                const request = indexedDB.open(this.dbName, this.version);

                request.onerror = (event) => {
                    const error = event.target.error;
                    console.error('خطأ في فتح قاعدة البيانات:', error);

                    // محاولة حذف قاعدة البيانات التالفة وإعادة إنشائها
                    if (error && error.name === 'VersionError') {
                        console.log('محاولة حذف قاعدة البيانات التالفة...');
                        this.resetDatabase().then(() => {
                            resolve(this.init());
                        }).catch(resetError => {
                            reject(new Error(`فشل في إعادة تعيين قاعدة البيانات: ${resetError.message}`));
                        });
                    } else {
                        reject(new Error(`فشل في فتح قاعدة البيانات: ${error?.message || 'Internal error'}`));
                    }
                };

                request.onsuccess = (event) => {
                    this.db = event.target.result;
                    console.log('تم فتح قاعدة البيانات بنجاح');

                    // إضافة معالج للأخطاء العامة
                    this.db.onerror = (event) => {
                        console.error('خطأ في قاعدة البيانات:', event.target.error);
                    };

                    // التحقق من وجود الجداول المطلوبة
                    if (!this.db.objectStoreNames.contains('students')) {
                        console.log('الجداول غير موجودة، سيتم إنشاؤها في التحديث التالي');
                        this.db.close();
                        const upgradeRequest = indexedDB.open(this.dbName, this.version + 1);
                        upgradeRequest.onupgradeneeded = (upgradeEvent) => {
                            this.db = upgradeEvent.target.result;
                            this.createTables();
                        };
                        upgradeRequest.onsuccess = () => {
                            this.db = upgradeRequest.result;
                            resolve(this.db);
                        };
                        upgradeRequest.onerror = () => {
                            reject(new Error('فشل في إنشاء الجداول'));
                        };
                    } else {
                        resolve(this.db);
                    }
                };

                request.onupgradeneeded = (event) => {
                    console.log('تحديث قاعدة البيانات...');
                    this.db = event.target.result;

                    try {
                        this.createTables();
                        console.log('تم إنشاء/تحديث الجداول بنجاح');
                    } catch (error) {
                        console.error('خطأ في إنشاء الجداول:', error);
                        reject(new Error(`فشل في إنشاء الجداول: ${error.message}`));
                    }
                };

                request.onblocked = () => {
                    console.warn('قاعدة البيانات محجوبة - يرجى إغلاق التبويبات الأخرى');
                    // محاولة إغلاق الاتصالات المفتوحة
                    setTimeout(() => {
                        reject(new Error('قاعدة البيانات محجوبة - يرجى إغلاق التبويبات الأخرى وإعادة المحاولة'));
                    }, 5000);
                };

            } catch (error) {
                console.error('خطأ في تهيئة قاعدة البيانات:', error);
                reject(new Error(`فشل في تهيئة قاعدة البيانات: ${error.message}`));
            }
        });
    }

    // إعادة تعيين قاعدة البيانات
    async resetDatabase() {
        return new Promise((resolve, reject) => {
            console.log('إعادة تعيين قاعدة البيانات...');

            if (this.db) {
                this.db.close();
                this.db = null;
            }

            const deleteRequest = indexedDB.deleteDatabase(this.dbName);

            deleteRequest.onsuccess = () => {
                console.log('تم حذف قاعدة البيانات بنجاح');
                resolve();
            };

            deleteRequest.onerror = () => {
                console.error('فشل في حذف قاعدة البيانات');
                reject(new Error('فشل في حذف قاعدة البيانات'));
            };

            deleteRequest.onblocked = () => {
                console.warn('حذف قاعدة البيانات محجوب');
                reject(new Error('حذف قاعدة البيانات محجوب'));
            };
        });
    }

    // إنشاء الجداول
    createTables() {
        try {
            console.log('بدء إنشاء الجداول...');

            // جدول الطلاب
            if (!this.db.objectStoreNames.contains('students')) {
                console.log('إنشاء جدول الطلاب...');
                const studentsStore = this.db.createObjectStore('students', {
                    keyPath: 'id',
                    autoIncrement: true
                });

                // إنشاء الفهارس بشكل آمن
                try {
                    studentsStore.createIndex('studentName', 'studentName', { unique: false });
                    studentsStore.createIndex('studentGrade', 'studentGrade', { unique: false });
                    studentsStore.createIndex('studentSection', 'studentSection', { unique: false });
                    console.log('تم إنشاء جدول الطلاب بنجاح');
                } catch (indexError) {
                    console.warn('تحذير في إنشاء فهارس جدول الطلاب:', indexError);
                }
            }

            // جدول الدرجات
            if (!this.db.objectStoreNames.contains('grades')) {
                console.log('إنشاء جدول الدرجات...');
                const gradesStore = this.db.createObjectStore('grades', {
                    keyPath: 'id',
                    autoIncrement: true
                });

                try {
                    gradesStore.createIndex('studentId', 'studentId', { unique: false });
                    gradesStore.createIndex('gradeLevel', 'gradeLevel', { unique: false });
                    gradesStore.createIndex('section', 'section', { unique: false });
                    gradesStore.createIndex('semester', 'semester', { unique: false });
                    console.log('تم إنشاء جدول الدرجات بنجاح');
                } catch (indexError) {
                    console.warn('تحذير في إنشاء فهارس جدول الدرجات:', indexError);
                }
            }

            // جدول المواد
            if (!this.db.objectStoreNames.contains('subjects')) {
                console.log('إنشاء جدول المواد...');
                const subjectsStore = this.db.createObjectStore('subjects', {
                    keyPath: 'id',
                    autoIncrement: true
                });

                try {
                    subjectsStore.createIndex('subjectName', 'subjectName', { unique: false });
                    console.log('تم إنشاء جدول المواد بنجاح');
                } catch (indexError) {
                    console.warn('تحذير في إنشاء فهارس جدول المواد:', indexError);
                }
            }

            // جدول أنواع الامتحانات
            if (!this.db.objectStoreNames.contains('examTypes')) {
                console.log('إنشاء جدول أنواع الامتحانات...');
                const examTypesStore = this.db.createObjectStore('examTypes', {
                    keyPath: 'id',
                    autoIncrement: true
                });

                try {
                    examTypesStore.createIndex('typeName', 'typeName', { unique: false });
                    console.log('تم إنشاء جدول أنواع الامتحانات بنجاح');
                } catch (indexError) {
                    console.warn('تحذير في إنشاء فهارس جدول أنواع الامتحانات:', indexError);
                }
            }

            // جدول الإعدادات
            if (!this.db.objectStoreNames.contains('settings')) {
                console.log('إنشاء جدول الإعدادات...');
                const settingsStore = this.db.createObjectStore('settings', {
                    keyPath: 'key'
                });
                console.log('تم إنشاء جدول الإعدادات بنجاح');
            }

            console.log('تم إنشاء جميع الجداول بنجاح');

            // إدراج البيانات الافتراضية
            setTimeout(() => {
                this.insertDefaultData();
            }, 100);

        } catch (error) {
            console.error('خطأ في إنشاء الجداول:', error);
            throw error;
        }
    }

    // إدراج البيانات الافتراضية
    insertDefaultData() {
        try {
            // التحقق من وجود الجداول قبل إدراج البيانات
            if (!this.db.objectStoreNames.contains('subjects') ||
                !this.db.objectStoreNames.contains('examTypes')) {
                console.log('تم تخطي إدراج البيانات الافتراضية - الجداول غير موجودة');
                return;
            }

            // إضافة المواد الافتراضية
            const subjects = [
                { subjectName: 'تقنية المعلومات', maxGrade: 100 },
                { subjectName: 'البرمجة', maxGrade: 100 },
                { subjectName: 'قواعد البيانات', maxGrade: 100 },
                { subjectName: 'الشبكات', maxGrade: 100 }
            ];

            // إضافة أنواع الامتحانات الافتراضية
            const examTypes = [
                { typeName: 'امتحان شهري أول', weight: 15 },
                { typeName: 'امتحان شهري ثاني', weight: 15 },
                { typeName: 'امتحان نصف الفصل', weight: 20 },
                { typeName: 'امتحان نهاية الفصل', weight: 40 },
                { typeName: 'أنشطة وواجبات', weight: 10 }
            ];

            const transaction = this.db.transaction(['subjects', 'examTypes'], 'readwrite');

            transaction.oncomplete = () => {
                console.log('تم إدراج البيانات الافتراضية بنجاح');
            };

            transaction.onerror = (event) => {
                console.log('خطأ في إدراج البيانات الافتراضية:', event.target.error);
            };

            subjects.forEach(subject => {
                try {
                    transaction.objectStore('subjects').add(subject);
                } catch (error) {
                    console.log('تم تخطي إضافة مادة مكررة:', subject.subjectName);
                }
            });

            examTypes.forEach(examType => {
                try {
                    transaction.objectStore('examTypes').add(examType);
                } catch (error) {
                    console.log('تم تخطي إضافة نوع امتحان مكرر:', examType.typeName);
                }
            });
        } catch (error) {
            console.error('خطأ في إدراج البيانات الافتراضية:', error);
        }
    }

    // إضافة طالب جديد
    async addStudent(studentData) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['students'], 'readwrite');
            const store = transaction.objectStore('students');

            const request = store.add({
                studentName: studentData.studentName,
                studentGrade: studentData.studentGrade,
                studentSection: studentData.studentSection,
                createdAt: new Date().toISOString()
            });

            request.onsuccess = () => {
                console.log('تم إضافة الطالب بنجاح');
                resolve(request.result);
            };

            request.onerror = () => {
                console.error('خطأ في إضافة الطالب:', request.error);
                reject(request.error);
            };
        });
    }

    // الحصول على جميع الطلاب
    async getAllStudents() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['students'], 'readonly');
            const store = transaction.objectStore('students');
            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // البحث عن طالب برقم الطالب
    async getStudentByStudentId(studentId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['students'], 'readonly');
            const store = transaction.objectStore('students');
            const index = store.index('studentId');
            const request = index.get(studentId);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // الحصول على طالب بواسطة المعرف الداخلي (ID)
    async getStudentById(id) {
        return new Promise((resolve, reject) => {
            if (!id) {
                resolve(null);
                return;
            }

            const transaction = this.db.transaction(['students'], 'readonly');
            const store = transaction.objectStore('students');
            const request = store.get(parseInt(id));

            request.onsuccess = () => {
                resolve(request.result || null);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // تحديث بيانات طالب
    async updateStudent(id, studentData) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['students'], 'readwrite');
            const store = transaction.objectStore('students');
            
            // الحصول على البيانات الحالية أولاً
            const getRequest = store.get(id);
            
            getRequest.onsuccess = () => {
                const existingData = getRequest.result;
                if (existingData) {
                    // تحديث البيانات
                    const updatedData = {
                        ...existingData,
                        ...studentData,
                        updatedAt: new Date().toISOString()
                    };
                    
                    const updateRequest = store.put(updatedData);
                    
                    updateRequest.onsuccess = () => {
                        resolve(updateRequest.result);
                    };
                    
                    updateRequest.onerror = () => {
                        reject(updateRequest.error);
                    };
                } else {
                    reject(new Error('الطالب غير موجود'));
                }
            };
            
            getRequest.onerror = () => {
                reject(getRequest.error);
            };
        });
    }

    // حذف طالب
    async deleteStudent(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['students'], 'readwrite');
            const store = transaction.objectStore('students');
            const request = store.delete(id);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // البحث في الطلاب
    async searchStudents(searchTerm) {
        const allStudents = await this.getAllStudents();
        return allStudents.filter(student =>
            student.studentName.includes(searchTerm) ||
            student.studentGrade.includes(searchTerm) ||
            student.studentSection.includes(searchTerm)
        );
    }

    // فلترة الطلاب حسب الصف والشعبة
    async filterStudents(grade = '', section = '') {
        const allStudents = await this.getAllStudents();
        return allStudents.filter(student => {
            const gradeMatch = !grade || student.studentGrade === grade;
            const sectionMatch = !section || student.studentSection === section;
            return gradeMatch && sectionMatch;
        });
    }

    // الحصول على الشعب المتاحة لصف معين
    async getSections(grade = '') {
        try {
            const allStudents = await this.getAllStudents();
            let filteredStudents = allStudents;

            if (grade) {
                filteredStudents = allStudents.filter(student => student.studentGrade === grade);
            }

            const sections = [...new Set(filteredStudents.map(student => student.studentSection))];
            return sections.filter(section => section).sort();
        } catch (error) {
            console.error('خطأ في الحصول على الشعب:', error);
            return [];
        }
    }

    // الحصول على الصفوف المتاحة
    async getGrades() {
        try {
            const allStudents = await this.getAllStudents();
            const grades = [...new Set(allStudents.map(student => student.studentGrade))];
            return grades.filter(grade => grade).sort();
        } catch (error) {
            console.error('خطأ في الحصول على الصفوف:', error);
            return [];
        }
    }

    // الحصول على جميع الدرجات
    async getAllGrades() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['grades'], 'readonly');
            const store = transaction.objectStore('grades');
            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                console.error('خطأ في الحصول على الدرجات:', request.error);
                resolve([]);
            };
        });
    }

    // إضافة طلاب متعددين (للاستيراد)
    async addMultipleStudents(studentsArray) {
        const results = [];
        const errors = [];

        for (const studentData of studentsArray) {
            try {
                const result = await this.addStudent(studentData);
                results.push(result);
            } catch (error) {
                errors.push({
                    student: studentData,
                    error: error.message
                });
            }
        }

        return {
            success: results.length,
            errors: errors,
            total: studentsArray.length
        };
    }

    // حفظ إعداد
    async saveSetting(key, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readwrite');
            const store = transaction.objectStore('settings');

            const request = store.put({
                key: key,
                value: value,
                updatedAt: new Date().toISOString()
            });

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // الحصول على إعداد
    async getSetting(key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readonly');
            const store = transaction.objectStore('settings');
            const request = store.get(key);

            request.onsuccess = () => {
                resolve(request.result ? request.result.value : null);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // الحصول على جميع الإعدادات
    async getAllSettings() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readonly');
            const store = transaction.objectStore('settings');
            const request = store.getAll();

            request.onsuccess = () => {
                const settings = {};
                request.result.forEach(item => {
                    settings[item.key] = item.value;
                });
                resolve(settings);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    // الحصول على الإعدادات (نفس getAllSettings للتوافق)
    async getSettings() {
        return this.getAllSettings();
    }

    // حفظ الإعدادات (نفس saveMultipleSettings للتوافق)
    async saveSettings(settingsObject) {
        return this.saveMultipleSettings(settingsObject);
    }

    // الحصول على قائمة السنوات الدراسية
    async getAcademicYears() {
        try {
            const academicYears = await this.getSetting('academicYears');
            return academicYears || [];
        } catch (error) {
            console.error('خطأ في تحميل السنوات الدراسية:', error);
            return [];
        }
    }

    // حفظ سنة دراسية جديدة
    async saveAcademicYear(year) {
        try {
            const academicYears = await this.getAcademicYears();
            if (!academicYears.includes(year)) {
                academicYears.push(year);
                await this.saveSetting('academicYears', academicYears);
                console.log(`تم حفظ السنة الدراسية: ${year}`);
            }
            return true;
        } catch (error) {
            console.error('خطأ في حفظ السنة الدراسية:', error);
            throw error;
        }
    }

    // حفظ إعدادات متعددة
    async saveMultipleSettings(settingsObject) {
        const transaction = this.db.transaction(['settings'], 'readwrite');
        const store = transaction.objectStore('settings');

        const promises = Object.entries(settingsObject).map(([key, value]) => {
            return new Promise((resolve, reject) => {
                const request = store.put({
                    key: key,
                    value: value,
                    updatedAt: new Date().toISOString()
                });

                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        });

        return Promise.all(promises);
    }

    // إنشاء نسخة احتياطية
    async createBackup() {
        try {
            const students = await this.getAllStudents();
            const settings = await this.getAllSettings();

            const backup = {
                version: '1.0.0',
                timestamp: new Date().toISOString(),
                data: {
                    students: students,
                    settings: settings
                }
            };

            return backup;
        } catch (error) {
            throw new Error('خطأ في إنشاء النسخة الاحتياطية: ' + error.message);
        }
    }

    // استعادة من نسخة احتياطية
    async restoreFromBackup(backupData) {
        try {
            // مسح البيانات الحالية
            await this.clearAllData();

            // استعادة الطلاب
            if (backupData.data.students && backupData.data.students.length > 0) {
                await this.addMultipleStudents(backupData.data.students);
            }

            // استعادة الإعدادات
            if (backupData.data.settings) {
                await this.saveMultipleSettings(backupData.data.settings);
            }

            return true;
        } catch (error) {
            throw new Error('خطأ في استعادة النسخة الاحتياطية: ' + error.message);
        }
    }

    // مسح جميع البيانات
    async clearAllData() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['students', 'grades', 'settings'], 'readwrite');

            const studentsStore = transaction.objectStore('students');
            const gradesStore = transaction.objectStore('grades');
            const settingsStore = transaction.objectStore('settings');

            const clearStudents = studentsStore.clear();
            const clearGrades = gradesStore.clear();
            // لا نمسح الإعدادات الأساسية

            transaction.oncomplete = () => {
                resolve(true);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };
        });
    }

    // حساب حجم البيانات
    async getDataSize() {
        try {
            const students = await this.getAllStudents();
            const settings = await this.getAllSettings();

            const dataString = JSON.stringify({ students, settings });
            const sizeInBytes = new Blob([dataString]).size;

            if (sizeInBytes < 1024) {
                return sizeInBytes + ' بايت';
            } else if (sizeInBytes < 1024 * 1024) {
                return Math.round(sizeInBytes / 1024) + ' كيلوبايت';
            } else {
                return Math.round(sizeInBytes / (1024 * 1024)) + ' ميجابايت';
            }
        } catch (error) {
            return 'غير محدد';
        }
    }

    // حفظ درجات طالب
    async saveStudentGrades(studentId, gradeLevel, section, semester, grades) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['grades'], 'readwrite');
            const store = transaction.objectStore('grades');

            // البحث عن سجل موجود
            const index = store.index('studentId');
            const request = index.getAll(studentId);

            request.onsuccess = () => {
                const existingGrades = request.result.find(g =>
                    g.gradeLevel === gradeLevel &&
                    g.section === section &&
                    g.semester === semester
                );

                const gradeData = {
                    studentId: studentId,
                    gradeLevel: gradeLevel,
                    section: section,
                    semester: semester,
                    grades: grades,
                    updatedAt: new Date().toISOString()
                };

                if (existingGrades) {
                    // تحديث السجل الموجود
                    gradeData.id = existingGrades.id;
                    gradeData.createdAt = existingGrades.createdAt;
                    const updateRequest = store.put(gradeData);

                    updateRequest.onsuccess = () => resolve(updateRequest.result);
                    updateRequest.onerror = () => reject(updateRequest.error);
                } else {
                    // إنشاء سجل جديد
                    gradeData.createdAt = new Date().toISOString();
                    const addRequest = store.add(gradeData);

                    addRequest.onsuccess = () => resolve(addRequest.result);
                    addRequest.onerror = () => reject(addRequest.error);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    // الحصول على درجات طالب
    async getStudentGrades(studentId, gradeLevel, section, semester) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['grades'], 'readonly');
            const store = transaction.objectStore('grades');
            const index = store.index('studentId');
            const request = index.getAll(studentId);

            request.onsuccess = () => {
                const gradeRecord = request.result.find(g =>
                    g.gradeLevel === gradeLevel &&
                    g.section === section &&
                    g.semester === semester
                );

                resolve(gradeRecord ? gradeRecord.grades : null);
            };

            request.onerror = () => reject(request.error);
        });
    }

    // الحصول على درجات جميع طلاب صف وشعبة
    async getClassGrades(gradeLevel, section, semester) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['grades'], 'readonly');
            const store = transaction.objectStore('grades');
            const request = store.getAll();

            request.onsuccess = () => {
                const classGrades = request.result.filter(g =>
                    g.gradeLevel === gradeLevel &&
                    g.section === section &&
                    g.semester === semester
                );

                resolve(classGrades);
            };

            request.onerror = () => reject(request.error);
        });
    }

    // حفظ درجات متعددة
    async saveMultipleGrades(gradesArray) {
        const transaction = this.db.transaction(['grades'], 'readwrite');
        const store = transaction.objectStore('grades');

        const promises = gradesArray.map(gradeData => {
            return new Promise((resolve, reject) => {
                // البحث عن سجل موجود أولاً
                const index = store.index('studentId');
                const searchRequest = index.getAll(gradeData.studentId);

                searchRequest.onsuccess = () => {
                    const existingGrade = searchRequest.result.find(g =>
                        g.gradeLevel === gradeData.gradeLevel &&
                        g.section === gradeData.section &&
                        g.semester === gradeData.semester
                    );

                    if (existingGrade) {
                        // تحديث السجل الموجود
                        const updatedData = {
                            ...existingGrade,
                            grades: gradeData.grades,
                            updatedAt: new Date().toISOString()
                        };

                        const updateRequest = store.put(updatedData);
                        updateRequest.onsuccess = () => resolve(true);
                        updateRequest.onerror = () => reject(updateRequest.error);
                    } else {
                        // إنشاء سجل جديد
                        const newData = {
                            ...gradeData,
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString()
                        };

                        const addRequest = store.add(newData);
                        addRequest.onsuccess = () => resolve(true);
                        addRequest.onerror = () => reject(addRequest.error);
                    }
                };

                searchRequest.onerror = () => reject(searchRequest.error);
            });
        });

        return Promise.all(promises);
    }

    // حذف درجات طالب
    async deleteStudentGrades(studentId, gradeLevel, section, semester) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['grades'], 'readwrite');
            const store = transaction.objectStore('grades');
            const index = store.index('studentId');
            const request = index.getAll(studentId);

            request.onsuccess = () => {
                const gradeRecord = request.result.find(g =>
                    g.gradeLevel === gradeLevel &&
                    g.section === section &&
                    g.semester === semester
                );

                if (gradeRecord) {
                    const deleteRequest = store.delete(gradeRecord.id);
                    deleteRequest.onsuccess = () => resolve(true);
                    deleteRequest.onerror = () => reject(deleteRequest.error);
                } else {
                    resolve(false);
                }
            };

            request.onerror = () => reject(request.error);
        });
    }

    // الحصول على إحصائيات الدرجات
    async getGradesStatistics(gradeLevel, section, semester) {
        try {
            const classGrades = await this.getClassGrades(gradeLevel, section, semester);

            if (classGrades.length === 0) {
                return {
                    count: 0,
                    average: 0,
                    highest: 0,
                    lowest: 0
                };
            }

            const totals = classGrades.map(record => {
                const grades = record.grades;
                return Object.values(grades).reduce((sum, grade) => sum + (parseFloat(grade) || 0), 0);
            });

            const average = totals.reduce((sum, total) => sum + total, 0) / totals.length;
            const highest = Math.max(...totals);
            const lowest = Math.min(...totals);

            return {
                count: classGrades.length,
                average: Math.round(average * 100) / 100,
                highest: highest,
                lowest: lowest
            };
        } catch (error) {
            console.error('خطأ في حساب الإحصائيات:', error);
            return {
                count: 0,
                average: 0,
                highest: 0,
                lowest: 0
            };
        }
    }

    // دوال مساعدة للتنبيهات

    // الحصول على سجل إدخال الدرجات للطالب
    async getGradeEntries(studentId) {
        try {
            const transaction = this.db.transaction(['grades'], 'readonly');
            const store = transaction.objectStore('grades');
            const index = store.index('studentId');

            return new Promise((resolve, reject) => {
                const request = index.getAll(studentId);

                request.onsuccess = () => {
                    const entries = request.result.map(record => ({
                        studentId: record.studentId,
                        grade: record.gradeLevel,
                        section: record.section,
                        semester: record.semester,
                        grades: record.grades,
                        timestamp: new Date(record.updatedAt || record.createdAt)
                    }));
                    resolve(entries);
                };

                request.onerror = () => {
                    console.error('خطأ في الحصول على سجل الدرجات:', request.error);
                    resolve([]);
                };
            });
        } catch (error) {
            console.error('خطأ في الحصول على سجل الدرجات:', error);
            return [];
        }
    }

    // الحصول على تاريخ آخر تعديل للدرجات
    async getLastGradeModification(studentId) {
        try {
            const entries = await this.getGradeEntries(studentId);
            if (entries.length === 0) return null;

            const timestamps = entries.map(entry => entry.timestamp).filter(t => t);
            if (timestamps.length === 0) return null;

            return new Date(Math.max(...timestamps));
        } catch (error) {
            return null;
        }
    }

    // الحصول على تاريخ الدرجات للطالب
    async getGradeHistory(studentId, subject) {
        try {
            const historyKey = `gradeHistory_${studentId}_${subject}`;
            const history = localStorage.getItem(historyKey);
            return history ? JSON.parse(history) : [];
        } catch (error) {
            return [];
        }
    }

    // حفظ تاريخ الدرجة
    async saveGradeHistory(studentId, subject, grade, reason = '') {
        try {
            const historyKey = `gradeHistory_${studentId}_${subject}`;
            let history = [];

            try {
                const existingHistory = localStorage.getItem(historyKey);
                if (existingHistory) {
                    history = JSON.parse(existingHistory);
                }
            } catch (e) {
                history = [];
            }

            history.push({
                grade: grade,
                timestamp: new Date().toISOString(),
                reason: reason
            });

            // الاحتفاظ بآخر 10 تعديلات فقط
            if (history.length > 10) {
                history = history.slice(-10);
            }

            localStorage.setItem(historyKey, JSON.stringify(history));
        } catch (error) {
            console.error('خطأ في حفظ تاريخ الدرجة:', error);
        }
    }

    // الحصول على الطلاب حسب الصف والشعبة
    async getStudentsByClass(grade, section) {
        try {
            const allStudents = await this.getAllStudents();
            return allStudents.filter(student =>
                student.studentGrade === grade && student.studentSection === section
            );
        } catch (error) {
            console.error('خطأ في الحصول على طلاب الصف:', error);
            return [];
        }
    }

    // تحديث درجة طالب مع حفظ التاريخ
    async updateStudentGrade(studentId, grade, section, subject, newGrade, reason = '') {
        try {
            // الحصول على الدرجات الحالية
            const currentGrades = await this.getStudentGrades(studentId, grade, section, 'الأول') || {};

            // حفظ الدرجة القديمة في التاريخ
            const oldGrade = currentGrades[subject];
            if (oldGrade !== undefined) {
                await this.saveGradeHistory(studentId, subject, oldGrade, 'قيمة سابقة');
            }

            // تحديث الدرجة الجديدة
            currentGrades[subject] = newGrade;

            // حفظ الدرجات المحدثة
            await this.saveStudentGrades(studentId, grade, section, 'الأول', currentGrades);

            // حفظ الدرجة الجديدة في التاريخ
            await this.saveGradeHistory(studentId, subject, newGrade, reason);

            return true;
        } catch (error) {
            console.error('خطأ في تحديث درجة الطالب:', error);
            throw error;
        }
    }

    // تسجيل تغيير الدرجة
    async logGradeChange(changeData) {
        try {
            const logKey = 'gradeChangesLog';
            let log = [];

            try {
                const existingLog = localStorage.getItem(logKey);
                if (existingLog) {
                    log = JSON.parse(existingLog);
                }
            } catch (e) {
                log = [];
            }

            log.push({
                ...changeData,
                timestamp: new Date().toISOString()
            });

            // الاحتفاظ بآخر 100 تغيير فقط
            if (log.length > 100) {
                log = log.slice(-100);
            }

            localStorage.setItem(logKey, JSON.stringify(log));
        } catch (error) {
            console.error('خطأ في تسجيل تغيير الدرجة:', error);
        }
    }
}

// إنشاء مثيل من قاعدة البيانات
const database = new Database();

// تصدير الكلاس والمثيل للنطاق العام
window.Database = Database;
window.database = database;
