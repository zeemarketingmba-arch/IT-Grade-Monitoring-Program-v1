const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// متغيرات قاعدة البيانات والتخزين
let sqlite3, Store, store, db;
let useSimpleStorage = false;

// محاولة تحميل sqlite3 مع معالجة آمنة للأخطاء
function loadSQLite() {
    try {
        sqlite3 = require('sqlite3').verbose();
        console.log('✅ تم تحميل sqlite3 بنجاح');
        return true;
    } catch (error) {
        console.log('📝 sqlite3 غير متاح، سيتم استخدام IndexedDB في الواجهة الأمامية');
        useSimpleStorage = true;
        return false;
    }
}

// محاولة تحميل electron-store مع معالجة آمنة للأخطاء
function loadElectronStore() {
    try {
        Store = require('electron-store');
        store = new Store();
        console.log('✅ تم تحميل electron-store بنجاح');
        return true;
    } catch (error) {
        console.log('📝 electron-store غير متاح، سيتم استخدام نظام التخزين البديل');
        useSimpleStorage = true;
        return false;
    }
}

// تحميل التبعيات الاختيارية
const hasSQLite = loadSQLite();
const hasElectronStore = loadElectronStore();

// متغيرات عامة
let mainWindow;
const isDev = process.argv.includes('--dev');

// إعداد قاعدة البيانات
function initDatabase() {
    if (!hasSQLite || !sqlite3) {
        console.log('📝 sqlite3 غير متاح، سيتم استخدام IndexedDB في الواجهة الأمامية');
        return;
    }

    try {
        // تحديد مسار قاعدة البيانات
        let dbPath;
        if (isDev) {
            dbPath = path.join(__dirname, 'database', 'students.db');
        } else {
            // في بيئة الإنتاج، استخدم مجلد البيانات المحلي
            const userDataPath = app.getPath('userData');
            dbPath = path.join(userDataPath, 'database', 'students.db');
        }

        // إنشاء مجلد قاعدة البيانات إذا لم يكن موجوداً
        const dbDir = path.dirname(dbPath);
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
        }

        console.log('مسار قاعدة البيانات:', dbPath);

        db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('خطأ في فتح قاعدة البيانات:', err.message);
                console.log('📝 سيتم استخدام IndexedDB في الواجهة الأمامية');
                useSimpleStorage = true;
            } else {
                console.log('تم الاتصال بقاعدة البيانات SQLite بنجاح');
                createTables();
            }
        });
    } catch (error) {
        console.error('خطأ في إعداد قاعدة البيانات:', error.message);
        console.log('📝 سيتم استخدام IndexedDB في الواجهة الأمامية');
        useSimpleStorage = true;
    }
}

// إنشاء الجداول
function createTables() {
    if (!db) {
        console.log('قاعدة البيانات غير متاحة');
        return;
    }

    try {
        // جدول الطلاب
        db.run(`
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                studentName TEXT NOT NULL,
                studentGrade TEXT NOT NULL,
                studentSection TEXT NOT NULL,
                createdAt INTEGER DEFAULT (strftime('%s', 'now') * 1000),
                updatedAt INTEGER DEFAULT (strftime('%s', 'now') * 1000)
            )
        `, (err) => {
            if (err) console.error('خطأ في إنشاء جدول الطلاب:', err.message);
        });

        // جدول الدرجات
        db.run(`
            CREATE TABLE IF NOT EXISTS grades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                studentId INTEGER NOT NULL,
                grade TEXT NOT NULL,
                section TEXT NOT NULL,
                semester TEXT NOT NULL,
                oral1 REAL DEFAULT 0,
                oral2 REAL DEFAULT 0,
                activity1 REAL DEFAULT 0,
                activity2 REAL DEFAULT 0,
                project REAL DEFAULT 0,
                practical1 REAL DEFAULT 0,
                practical2 REAL DEFAULT 0,
                quiz REAL DEFAULT 0,
                finalExam REAL DEFAULT 0,
                createdAt INTEGER DEFAULT (strftime('%s', 'now') * 1000),
                updatedAt INTEGER DEFAULT (strftime('%s', 'now') * 1000),
                FOREIGN KEY (studentId) REFERENCES students (id) ON DELETE CASCADE
            )
        `, (err) => {
            if (err) console.error('خطأ في إنشاء جدول الدرجات:', err.message);
        });

        // جدول الإعدادات
        db.run(`
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                key TEXT UNIQUE NOT NULL,
                value TEXT NOT NULL,
                createdAt INTEGER DEFAULT (strftime('%s', 'now') * 1000),
                updatedAt INTEGER DEFAULT (strftime('%s', 'now') * 1000)
            )
        `, (err) => {
            if (err) console.error('خطأ في إنشاء جدول الإعدادات:', err.message);
        });

        console.log('تم إنشاء جداول قاعدة البيانات بنجاح');
    } catch (error) {
        console.error('خطأ في إنشاء الجداول:', error.message);
    }
}

// إنشاء النافذة الرئيسية
function createMainWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        },
        icon: path.join(__dirname, 'assets', 'icon.png'),
        title: 'نظام إدارة درجات الطلاب',
        show: false,
        titleBarStyle: 'default'
    });

    // تحميل الملف الرئيسي
    mainWindow.loadFile('index.html');

    // إظهار النافذة عند اكتمال التحميل
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // فتح أدوات المطور في وضع التطوير
        if (isDev) {
            mainWindow.webContents.openDevTools();
        }
    });

    // التعامل مع إغلاق النافذة
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // منع التنقل خارج التطبيق
    mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
        const parsedUrl = new URL(navigationUrl);
        
        if (parsedUrl.origin !== 'file://') {
            event.preventDefault();
            shell.openExternal(navigationUrl);
        }
    });
}

// إعداد القائمة
function createMenu() {
    const template = [
        {
            label: 'ملف',
            submenu: [
                {
                    label: 'جديد',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'new');
                    }
                },
                {
                    label: 'فتح',
                    accelerator: 'CmdOrCtrl+O',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'open');
                    }
                },
                {
                    label: 'حفظ',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'save');
                    }
                },
                { type: 'separator' },
                {
                    label: 'تصدير',
                    submenu: [
                        {
                            label: 'تصدير PDF',
                            click: () => {
                                mainWindow.webContents.send('menu-action', 'export-pdf');
                            }
                        },
                        {
                            label: 'تصدير Excel',
                            click: () => {
                                mainWindow.webContents.send('menu-action', 'export-excel');
                            }
                        }
                    ]
                },
                { type: 'separator' },
                {
                    label: 'خروج',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'تحرير',
            submenu: [
                {
                    label: 'تراجع',
                    accelerator: 'CmdOrCtrl+Z',
                    role: 'undo'
                },
                {
                    label: 'إعادة',
                    accelerator: 'Shift+CmdOrCtrl+Z',
                    role: 'redo'
                },
                { type: 'separator' },
                {
                    label: 'قص',
                    accelerator: 'CmdOrCtrl+X',
                    role: 'cut'
                },
                {
                    label: 'نسخ',
                    accelerator: 'CmdOrCtrl+C',
                    role: 'copy'
                },
                {
                    label: 'لصق',
                    accelerator: 'CmdOrCtrl+V',
                    role: 'paste'
                }
            ]
        },
        {
            label: 'عرض',
            submenu: [
                {
                    label: 'إعادة تحميل',
                    accelerator: 'CmdOrCtrl+R',
                    click: () => {
                        mainWindow.reload();
                    }
                },
                {
                    label: 'تبديل أدوات المطور',
                    accelerator: process.platform === 'darwin' ? 'Alt+Cmd+I' : 'Ctrl+Shift+I',
                    click: () => {
                        mainWindow.webContents.toggleDevTools();
                    }
                },
                { type: 'separator' },
                {
                    label: 'تكبير',
                    accelerator: 'CmdOrCtrl+Plus',
                    click: () => {
                        const currentZoom = mainWindow.webContents.getZoomLevel();
                        mainWindow.webContents.setZoomLevel(currentZoom + 1);
                    }
                },
                {
                    label: 'تصغير',
                    accelerator: 'CmdOrCtrl+-',
                    click: () => {
                        const currentZoom = mainWindow.webContents.getZoomLevel();
                        mainWindow.webContents.setZoomLevel(currentZoom - 1);
                    }
                },
                {
                    label: 'الحجم الطبيعي',
                    accelerator: 'CmdOrCtrl+0',
                    click: () => {
                        mainWindow.webContents.setZoomLevel(0);
                    }
                },
                { type: 'separator' },
                {
                    label: 'ملء الشاشة',
                    accelerator: process.platform === 'darwin' ? 'Ctrl+Cmd+F' : 'F11',
                    click: () => {
                        mainWindow.setFullScreen(!mainWindow.isFullScreen());
                    }
                }
            ]
        },
        {
            label: 'مساعدة',
            submenu: [
                {
                    label: 'حول البرنامج',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'حول البرنامج',
                            message: 'نظام إدارة درجات الطلاب',
                            detail: 'الإصدار 1.0.0\n\nنظام شامل لإدارة درجات الطلاب مع إمكانيات التصدير والتقارير.\n\nتم تطويره باستخدام الاستاذ / محمد بكري - معلم تقنية المعلومات و SQLite.',
                            buttons: ['موافق']
                        });
                    }
                },
                {
                    label: 'دليل المستخدم',
                    click: () => {
                        mainWindow.webContents.send('menu-action', 'help');
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// أحداث التطبيق
app.whenReady().then(() => {
    initDatabase();
    createMainWindow();
    createMenu();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createMainWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        if (db) {
            db.close((err) => {
                if (err) {
                    console.error('خطأ في إغلاق قاعدة البيانات:', err.message);
                } else {
                    console.log('تم إغلاق قاعدة البيانات بنجاح');
                }
            });
        }
        app.quit();
    }
});

// معالجات IPC (التواصل بين العمليات)
ipcMain.handle('db-query', async (_, sql, params = []) => {
    if (!db) {
        throw new Error('قاعدة البيانات غير متاحة');
    }
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
});

ipcMain.handle('db-run', async (_, sql, params = []) => {
    if (!db) {
        throw new Error('قاعدة البيانات غير متاحة');
    }
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) {
                reject(err);
            } else {
                resolve({
                    lastID: this.lastID,
                    changes: this.changes
                });
            }
        });
    });
});

ipcMain.handle('db-get', async (_, sql, params = []) => {
    if (!db) {
        throw new Error('قاعدة البيانات غير متاحة');
    }
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
});

// حفظ الإعدادات
ipcMain.handle('save-setting', async (_, key, value) => {
    if (store) {
        store.set(key, value);
        return true;
    } else {
        // نظام بديل باستخدام ملف JSON
        try {
            const settingsPath = path.join(__dirname, 'settings.json');
            let settings = {};

            if (fs.existsSync(settingsPath)) {
                const data = fs.readFileSync(settingsPath, 'utf8');
                settings = JSON.parse(data);
            }

            settings[key] = value;
            fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
            return true;
        } catch (error) {
            console.error('خطأ في حفظ الإعداد:', error);
            return false;
        }
    }
});

// قراءة الإعدادات
ipcMain.handle('get-setting', async (_, key, defaultValue = null) => {
    if (store) {
        return store.get(key, defaultValue);
    } else {
        // نظام بديل باستخدام ملف JSON
        try {
            const settingsPath = path.join(__dirname, 'settings.json');

            if (!fs.existsSync(settingsPath)) {
                return defaultValue;
            }

            const data = fs.readFileSync(settingsPath, 'utf8');
            const settings = JSON.parse(data);
            return settings[key] !== undefined ? settings[key] : defaultValue;
        } catch (error) {
            console.error('خطأ في قراءة الإعداد:', error);
            return defaultValue;
        }
    }
});

// حوار اختيار الملف
ipcMain.handle('show-open-dialog', async (_, options) => {
    const result = await dialog.showOpenDialog(mainWindow, options);
    return result;
});

// حوار حفظ الملف
ipcMain.handle('show-save-dialog', async (_, options) => {
    const result = await dialog.showSaveDialog(mainWindow, options);
    return result;
});

// إظهار رسالة
ipcMain.handle('show-message-box', async (_, options) => {
    const result = await dialog.showMessageBox(mainWindow, options);
    return result;
});

// فتح مجلد في مستكشف الملفات
ipcMain.handle('show-item-in-folder', async (_, fullPath) => {
    shell.showItemInFolder(fullPath);
});

// فتح رابط خارجي
ipcMain.handle('open-external', async (_, url) => {
    shell.openExternal(url);
});

console.log('تم تشغيل تطبيق نظام إدارة درجات الطلاب بنجاح');
