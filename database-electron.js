// إدارة قاعدة البيانات - يدعم IndexedDB و SQLite (Electron)
class DatabaseManager {
    constructor() {
        this.dbName = 'StudentGradesDB';
        this.version = 1;
        this.db = null;
        this.isElectron = typeof window !== 'undefined' && window.require;
        this.ipc = this.isElectron ? window.require('electron').ipcRenderer : null;
    }

    // تهيئة قاعدة البيانات
    async init() {
        try {
            if (this.isElectron) {
                console.log('تهيئة قاعدة البيانات SQLite في Electron...');
                // في Electron، قاعدة البيانات تتم إدارتها في العملية الرئيسية
                this.db = 'sqlite'; // مؤشر لاستخدام SQLite
                console.log('تم الاتصال بقاعدة البيانات SQLite بنجاح');
            } else {
                console.log('تهيئة قاعدة البيانات IndexedDB في المتصفح...');
                await this.initIndexedDB();
            }
        } catch (error) {
            console.error('خطأ في تهيئة قاعدة البيانات:', error);
            throw error;
        }
    }

    // تهيئة IndexedDB للمتصفح
    async initIndexedDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                reject(new Error('فشل في فتح قاعدة البيانات'));
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('تم الاتصال بقاعدة البيانات IndexedDB بنجاح');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // إنشاء جدول الطلاب
                if (!db.objectStoreNames.contains('students')) {
                    const studentsStore = db.createObjectStore('students', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    studentsStore.createIndex('grade_section', ['studentGrade', 'studentSection'], { unique: false });
                    studentsStore.createIndex('name', 'studentName', { unique: false });
                }

                // إنشاء جدول الدرجات
                if (!db.objectStoreNames.contains('grades')) {
                    const gradesStore = db.createObjectStore('grades', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    gradesStore.createIndex('student_semester', ['studentId', 'semester'], { unique: false });
                    gradesStore.createIndex('grade_section_semester', ['grade', 'section', 'semester'], { unique: false });
                }

                // إنشاء جدول الإعدادات
                if (!db.objectStoreNames.contains('settings')) {
                    const settingsStore = db.createObjectStore('settings', { 
                        keyPath: 'key' 
                    });
                }
            };
        });
    }

    // إضافة طالب جديد
    async addStudent(studentData) {
        try {
            if (this.isElectron) {
                const result = await this.ipc.invoke('db-run', 
                    'INSERT INTO students (studentName, studentGrade, studentSection) VALUES (?, ?, ?)',
                    [studentData.studentName, studentData.studentGrade, studentData.studentSection]
                );
                return { id: result.lastID, ...studentData };
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['students'], 'readwrite');
                    const store = transaction.objectStore('students');
                    
                    const studentWithTimestamp = {
                        ...studentData,
                        createdAt: Date.now(),
                        updatedAt: Date.now()
                    };
                    
                    const request = store.add(studentWithTimestamp);
                    
                    request.onsuccess = () => {
                        resolve({ id: request.result, ...studentWithTimestamp });
                    };
                    
                    request.onerror = () => {
                        reject(new Error('فشل في إضافة الطالب'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في إضافة الطالب:', error);
            throw error;
        }
    }

    // الحصول على جميع الطلاب
    async getAllStudents() {
        try {
            if (this.isElectron) {
                const students = await this.ipc.invoke('db-query', 
                    'SELECT * FROM students ORDER BY studentName'
                );
                return students;
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['students'], 'readonly');
                    const store = transaction.objectStore('students');
                    const request = store.getAll();
                    
                    request.onsuccess = () => {
                        resolve(request.result);
                    };
                    
                    request.onerror = () => {
                        reject(new Error('فشل في جلب الطلاب'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في جلب الطلاب:', error);
            throw error;
        }
    }

    // تحديث بيانات طالب
    async updateStudent(id, studentData) {
        try {
            if (this.isElectron) {
                await this.ipc.invoke('db-run',
                    'UPDATE students SET studentName = ?, studentGrade = ?, studentSection = ?, updatedAt = ? WHERE id = ?',
                    [studentData.studentName, studentData.studentGrade, studentData.studentSection, Date.now(), id]
                );
                return { id, ...studentData };
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['students'], 'readwrite');
                    const store = transaction.objectStore('students');
                    
                    const updatedStudent = {
                        id,
                        ...studentData,
                        updatedAt: Date.now()
                    };
                    
                    const request = store.put(updatedStudent);
                    
                    request.onsuccess = () => {
                        resolve(updatedStudent);
                    };
                    
                    request.onerror = () => {
                        reject(new Error('فشل في تحديث الطالب'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في تحديث الطالب:', error);
            throw error;
        }
    }

    // حذف طالب
    async deleteStudent(id) {
        try {
            if (this.isElectron) {
                // حذف الطالب ودرجاته
                await this.ipc.invoke('db-run', 'DELETE FROM grades WHERE studentId = ?', [id]);
                await this.ipc.invoke('db-run', 'DELETE FROM students WHERE id = ?', [id]);
                return true;
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['students', 'grades'], 'readwrite');
                    
                    // حذف الطالب
                    const studentsStore = transaction.objectStore('students');
                    const deleteStudentRequest = studentsStore.delete(id);
                    
                    // حذف درجات الطالب
                    const gradesStore = transaction.objectStore('grades');
                    const gradesIndex = gradesStore.index('student_semester');
                    const gradesRequest = gradesIndex.openCursor(IDBKeyRange.bound([id, ''], [id, '\uffff']));
                    
                    gradesRequest.onsuccess = (event) => {
                        const cursor = event.target.result;
                        if (cursor) {
                            cursor.delete();
                            cursor.continue();
                        }
                    };
                    
                    transaction.oncomplete = () => {
                        resolve(true);
                    };
                    
                    transaction.onerror = () => {
                        reject(new Error('فشل في حذف الطالب'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في حذف الطالب:', error);
            throw error;
        }
    }

    // فلترة الطلاب
    async filterStudents(grade = '', section = '') {
        try {
            if (this.isElectron) {
                let sql = 'SELECT * FROM students WHERE 1=1';
                const params = [];

                if (grade) {
                    sql += ' AND studentGrade = ?';
                    params.push(grade);
                }

                if (section) {
                    sql += ' AND studentSection = ?';
                    params.push(section);
                }

                sql += ' ORDER BY studentName';

                const students = await this.ipc.invoke('db-query', sql, params);
                return students;
            } else {
                const allStudents = await this.getAllStudents();
                return allStudents.filter(student => {
                    const gradeMatch = !grade || student.studentGrade === grade;
                    const sectionMatch = !section || student.studentSection === section;
                    return gradeMatch && sectionMatch;
                });
            }
        } catch (error) {
            console.error('خطأ في فلترة الطلاب:', error);
            throw error;
        }
    }

    // الحصول على الشعب المتاحة لصف معين
    async getSections(grade = '') {
        try {
            if (this.isElectron) {
                let sql = 'SELECT DISTINCT studentSection FROM students WHERE studentSection IS NOT NULL AND studentSection != ""';
                const params = [];

                if (grade) {
                    sql += ' AND studentGrade = ?';
                    params.push(grade);
                }

                sql += ' ORDER BY studentSection';

                const result = await this.ipc.invoke('db-query', sql, params);
                return result.map(row => row.studentSection);
            } else {
                const allStudents = await this.getAllStudents();
                let filteredStudents = allStudents;

                if (grade) {
                    filteredStudents = allStudents.filter(student => student.studentGrade === grade);
                }

                const sections = [...new Set(filteredStudents.map(student => student.studentSection))];
                return sections.filter(section => section).sort();
            }
        } catch (error) {
            console.error('خطأ في الحصول على الشعب:', error);
            return [];
        }
    }

    // الحصول على الصفوف المتاحة
    async getGrades() {
        try {
            if (this.isElectron) {
                const sql = 'SELECT DISTINCT studentGrade FROM students WHERE studentGrade IS NOT NULL AND studentGrade != "" ORDER BY studentGrade';
                const result = await this.ipc.invoke('db-query', sql);
                return result.map(row => row.studentGrade);
            } else {
                const allStudents = await this.getAllStudents();
                const grades = [...new Set(allStudents.map(student => student.studentGrade))];
                return grades.filter(grade => grade).sort();
            }
        } catch (error) {
            console.error('خطأ في الحصول على الصفوف:', error);
            return [];
        }
    }

    // الحصول على جميع الدرجات
    async getAllGrades() {
        try {
            if (this.isElectron) {
                const sql = 'SELECT * FROM grades ORDER BY studentId, gradeLevel, section, semester';
                const result = await this.ipc.invoke('db-query', sql);
                return result;
            } else {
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
        } catch (error) {
            console.error('خطأ في الحصول على جميع الدرجات:', error);
            return [];
        }
    }

    // حفظ درجات طالب
    async saveStudentGrades(studentId, grade, section, semester, grades) {
        try {
            if (this.isElectron) {
                // التحقق من وجود درجات سابقة
                const existing = await this.ipc.invoke('db-get',
                    'SELECT id FROM grades WHERE studentId = ? AND grade = ? AND section = ? AND semester = ?',
                    [studentId, grade, section, semester]
                );
                
                if (existing) {
                    // تحديث الدرجات الموجودة
                    await this.ipc.invoke('db-run',
                        `UPDATE grades SET 
                         oral1 = ?, oral2 = ?, activity1 = ?, activity2 = ?, project = ?,
                         practical1 = ?, practical2 = ?, quiz = ?, finalExam = ?, updatedAt = ?
                         WHERE id = ?`,
                        [
                            grades.oral1 || 0, grades.oral2 || 0, grades.activity1 || 0,
                            grades.activity2 || 0, grades.project || 0, grades.practical1 || 0,
                            grades.practical2 || 0, grades.quiz || 0, grades.finalExam || 0,
                            Date.now(), existing.id
                        ]
                    );
                } else {
                    // إضافة درجات جديدة
                    await this.ipc.invoke('db-run',
                        `INSERT INTO grades 
                         (studentId, grade, section, semester, oral1, oral2, activity1, activity2, 
                          project, practical1, practical2, quiz, finalExam) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            studentId, grade, section, semester,
                            grades.oral1 || 0, grades.oral2 || 0, grades.activity1 || 0,
                            grades.activity2 || 0, grades.project || 0, grades.practical1 || 0,
                            grades.practical2 || 0, grades.quiz || 0, grades.finalExam || 0
                        ]
                    );
                }
                return true;
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['grades'], 'readwrite');
                    const store = transaction.objectStore('grades');
                    
                    const gradeData = {
                        studentId,
                        grade,
                        section,
                        semester,
                        ...grades,
                        createdAt: Date.now(),
                        updatedAt: Date.now()
                    };
                    
                    const request = store.put(gradeData);
                    
                    request.onsuccess = () => {
                        resolve(true);
                    };
                    
                    request.onerror = () => {
                        reject(new Error('فشل في حفظ الدرجات'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في حفظ الدرجات:', error);
            throw error;
        }
    }

    // الحصول على درجات طالب
    async getStudentGrades(studentId, grade, section, semester) {
        try {
            if (this.isElectron) {
                const result = await this.ipc.invoke('db-get',
                    'SELECT * FROM grades WHERE studentId = ? AND grade = ? AND section = ? AND semester = ?',
                    [studentId, grade, section, semester]
                );
                return result || {};
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['grades'], 'readonly');
                    const store = transaction.objectStore('grades');
                    const index = store.index('student_semester');
                    const request = index.get([studentId, semester]);
                    
                    request.onsuccess = () => {
                        resolve(request.result || {});
                    };
                    
                    request.onerror = () => {
                        reject(new Error('فشل في جلب الدرجات'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في جلب الدرجات:', error);
            return {};
        }
    }

    // مسح جميع البيانات
    async clearAllData() {
        try {
            if (this.isElectron) {
                await this.ipc.invoke('db-run', 'DELETE FROM grades');
                await this.ipc.invoke('db-run', 'DELETE FROM students');
                await this.ipc.invoke('db-run', 'DELETE FROM settings');
                return true;
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['students', 'grades', 'settings'], 'readwrite');
                    
                    transaction.objectStore('students').clear();
                    transaction.objectStore('grades').clear();
                    transaction.objectStore('settings').clear();
                    
                    transaction.oncomplete = () => {
                        resolve(true);
                    };
                    
                    transaction.onerror = () => {
                        reject(new Error('فشل في مسح البيانات'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في مسح البيانات:', error);
            throw error;
        }
    }

    // حفظ إعداد
    async saveSetting(key, value) {
        try {
            if (this.isElectron) {
                await this.ipc.invoke('save-setting', key, value);
                return true;
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['settings'], 'readwrite');
                    const store = transaction.objectStore('settings');
                    
                    const request = store.put({ key, value, updatedAt: Date.now() });
                    
                    request.onsuccess = () => {
                        resolve(true);
                    };
                    
                    request.onerror = () => {
                        reject(new Error('فشل في حفظ الإعداد'));
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في حفظ الإعداد:', error);
            throw error;
        }
    }

    // جلب إعداد
    async getSetting(key, defaultValue = null) {
        try {
            if (this.isElectron) {
                return await this.ipc.invoke('get-setting', key, defaultValue);
            } else {
                return new Promise((resolve, reject) => {
                    const transaction = this.db.transaction(['settings'], 'readonly');
                    const store = transaction.objectStore('settings');
                    const request = store.get(key);
                    
                    request.onsuccess = () => {
                        const result = request.result;
                        resolve(result ? result.value : defaultValue);
                    };
                    
                    request.onerror = () => {
                        resolve(defaultValue);
                    };
                });
            }
        } catch (error) {
            console.error('خطأ في جلب الإعداد:', error);
            return defaultValue;
        }
    }
}

// إنشاء مثيل عام من قاعدة البيانات
const database = new DatabaseManager();
