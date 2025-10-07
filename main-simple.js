const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// متغيرات عامة
let mainWindow;
const isDev = process.argv.includes('--dev');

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

    // تحميل الشاشة الافتتاحية أولاً
    mainWindow.loadFile('splash-screen.html');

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
                            detail: 'الإصدار 1.0.0\n\nنظام شامل لإدارة درجات الطلاب مع إمكانيات التصدير والتقارير.\n\nتم تطويره باستخدام أ/ محمد بكري - معلم تقنية المعلومات .',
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

// معالجات IPC البسيطة (بدون قاعدة بيانات خارجية)
ipcMain.handle('save-setting', async (_, key, value) => {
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
});

ipcMain.handle('get-setting', async (_, key, defaultValue = null) => {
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
});

// حوارات النظام
ipcMain.handle('show-open-dialog', async (_, options) => {
    const result = await dialog.showOpenDialog(mainWindow, options);
    return result;
});

ipcMain.handle('show-save-dialog', async (_, options) => {
    const result = await dialog.showSaveDialog(mainWindow, options);
    return result;
});

ipcMain.handle('show-message-box', async (_, options) => {
    const result = await dialog.showMessageBox(mainWindow, options);
    return result;
});

ipcMain.handle('show-item-in-folder', async (_, fullPath) => {
    shell.showItemInFolder(fullPath);
});

ipcMain.handle('open-external', async (_, url) => {
    shell.openExternal(url);
});

// معالج تحميل الصفحة الرئيسية من الشاشة الافتتاحية
ipcMain.on('load-main-page', () => {
    if (mainWindow) {
        mainWindow.loadFile('index.html');
    }
});

// أحداث التطبيق
app.whenReady().then(() => {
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
        app.quit();
    }
});

console.log('تم تشغيل تطبيق نظام إدارة درجات الطلاب بنجاح (الإصدار المبسط)');
