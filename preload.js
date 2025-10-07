const { contextBridge, ipcRenderer } = require('electron');

// تعريض APIs آمنة للواجهة الأمامية
contextBridge.exposeInMainWorld('electronAPI', {
    // قاعدة البيانات
    dbQuery: (sql, params) => ipcRenderer.invoke('db-query', sql, params),
    dbRun: (sql, params) => ipcRenderer.invoke('db-run', sql, params),
    dbGet: (sql, params) => ipcRenderer.invoke('db-get', sql, params),
    
    // الإعدادات
    saveSetting: (key, value) => ipcRenderer.invoke('save-setting', key, value),
    getSetting: (key, defaultValue) => ipcRenderer.invoke('get-setting', key, defaultValue),
    
    // الحوارات
    showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
    showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
    showMessageBox: (options) => ipcRenderer.invoke('show-message-box', options),
    
    // النظام
    showItemInFolder: (path) => ipcRenderer.invoke('show-item-in-folder', path),
    openExternal: (url) => ipcRenderer.invoke('open-external', url),
    
    // الأحداث
    onMenuAction: (callback) => ipcRenderer.on('menu-action', callback),
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
    
    // معلومات النظام
    platform: process.platform,
    isElectron: true
});
