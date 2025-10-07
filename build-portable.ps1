# Portable Build Script - Creates a portable version without installer
# This avoids electron-builder file access issues

Write-Host "Portable Build Starting..." -ForegroundColor Green
Write-Host "Creating a portable version of the application" -ForegroundColor Yellow
Write-Host ""

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found" -ForegroundColor Red
    exit 1
}

Write-Host "Node.js: $(node --version)" -ForegroundColor Green
Write-Host ""

# Kill processes
Get-Process -Name "electron" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# Backup and switch config
if (Test-Path "package.json") { Copy-Item "package.json" "package.json.backup" -Force }
if (Test-Path "package-production.json") { 
    Copy-Item "package-production.json" "package.json" -Force 
} else {
    Write-Host "ERROR: package-production.json not found" -ForegroundColor Red
    exit 1
}

# Clean
if (Test-Path "dist") { Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue }
if (Test-Path "node_modules") { Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue }
if (Test-Path "package-lock.json") { Remove-Item "package-lock.json" -ErrorAction SilentlyContinue }

# Create assets
if (-not (Test-Path "assets")) { New-Item -ItemType Directory -Name "assets" | Out-Null }
if (-not (Test-Path "assets\icon.png")) {
    # Create minimal PNG
    $pngBytes = [System.Convert]::FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==")
    [System.IO.File]::WriteAllBytes("assets\icon.png", $pngBytes)
}

# Install only Electron
Write-Host "Installing Electron only..." -ForegroundColor Yellow
npm install electron --save-dev --no-audit --no-fund
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to install Electron" -ForegroundColor Red
    if (Test-Path "package.json.backup") { Copy-Item "package.json.backup" "package.json" -Force }
    exit 1
}
Write-Host "Electron installed" -ForegroundColor Green

# Create portable directory structure
Write-Host "Creating portable application..." -ForegroundColor Yellow
$portableDir = "dist\portable"
New-Item -ItemType Directory -Path $portableDir -Force | Out-Null

# Copy application files
$appFiles = @(
    "index.html",
    "app.js", 
    "database.js",
    "database-electron.js",
    "students.js",
    "grades.js", 
    "final-results.js",
    "pdf-manager.js",
    "pdf-fallback.js",
    "main-production.js",
    "package.json",
    "assets"
)

foreach ($file in $appFiles) {
    if (Test-Path $file) {
        if (Test-Path $file -PathType Container) {
            Copy-Item $file -Destination $portableDir -Recurse -Force
        } else {
            Copy-Item $file -Destination $portableDir -Force
        }
        Write-Host "  Copied: $file" -ForegroundColor White
    }
}

# Copy Electron binaries
$electronPath = "node_modules\electron\dist"
if (Test-Path $electronPath) {
    Copy-Item "$electronPath\*" -Destination $portableDir -Recurse -Force
    Write-Host "  Copied: Electron binaries" -ForegroundColor White
} else {
    Write-Host "ERROR: Electron binaries not found" -ForegroundColor Red
    exit 1
}

# Rename electron.exe to our app name
$electronExe = "$portableDir\electron.exe"
$appExe = "$portableDir\نظام إدارة درجات الطلاب.exe"
if (Test-Path $electronExe) {
    Move-Item $electronExe $appExe -Force
    Write-Host "  Renamed executable" -ForegroundColor White
}

# Update package.json to point to main-production.js
$packagePath = "$portableDir\package.json"
if (Test-Path $packagePath) {
    $packageContent = Get-Content $packagePath -Raw | ConvertFrom-Json
    $packageContent.main = "main-production.js"
    $packageContent | ConvertTo-Json -Depth 10 | Set-Content $packagePath
    Write-Host "  Updated package.json" -ForegroundColor White
}

# Create launcher script
$launcherScript = @"
@echo off
cd /d "%~dp0"
start "" "نظام إدارة درجات الطلاب.exe" .
"@
$launcherScript | Out-File "$portableDir\تشغيل التطبيق.bat" -Encoding ASCII

# Create README
$readmeContent = @"
نظام إدارة درجات الطلاب - الإصدار المحمول

كيفية التشغيل:
1. انقر نقراً مزدوجاً على "تشغيل التطبيق.bat"
أو
2. انقر نقراً مزدوجاً على "نظام إدارة درجات الطلاب.exe"

ملاحظات:
- هذا إصدار محمول لا يحتاج تثبيت
- يمكن نسخه إلى أي مكان وتشغيله
- البيانات تحفظ في نفس المجلد
- لا يحتاج اتصال إنترنت للعمل

الإصدار: 1.0.0
التاريخ: $(Get-Date -Format 'yyyy-MM-dd')
"@
$readmeContent | Out-File "$portableDir\اقرأني.txt" -Encoding UTF8

# Restore original package.json
if (Test-Path "package.json.backup") {
    Copy-Item "package.json.backup" "package.json" -Force
    Remove-Item "package.json.backup"
}

# Test the portable app
Write-Host ""
Write-Host "Testing portable application..." -ForegroundColor Yellow
if (Test-Path $appExe) {
    $testProcess = Start-Process $appExe -ArgumentList "." -PassThru -WindowStyle Hidden
    Start-Sleep -Seconds 3
    if (-not $testProcess.HasExited) {
        Stop-Process $testProcess -Force -ErrorAction SilentlyContinue
        Write-Host "Portable app test: SUCCESS" -ForegroundColor Green
        $testSuccess = $true
    } else {
        Write-Host "Portable app test: FAILED" -ForegroundColor Red
        $testSuccess = $false
    }
} else {
    Write-Host "Portable app test: EXECUTABLE NOT FOUND" -ForegroundColor Red
    $testSuccess = $false
}

# Results
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Portable Build Results" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($testSuccess) {
    Write-Host "SUCCESS: Portable application created!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Location: $PWD\$portableDir" -ForegroundColor White
    Write-Host ""
    Write-Host "Files created:" -ForegroundColor Cyan
    Get-ChildItem $portableDir | ForEach-Object { 
        Write-Host "  $($_.Name)" -ForegroundColor White 
    }
    Write-Host ""
    Write-Host "To run the application:" -ForegroundColor Yellow
    Write-Host "1. Go to: $portableDir" -ForegroundColor White
    Write-Host "2. Double-click: تشغيل التطبيق.bat" -ForegroundColor White
    Write-Host "   OR" -ForegroundColor White
    Write-Host "3. Double-click: نظام إدارة درجات الطلاب.exe" -ForegroundColor White
    Write-Host ""
    
    $openFolder = Read-Host "Open portable app folder now? (y/n)"
    if ($openFolder -eq "y" -or $openFolder -eq "Y") {
        Start-Process "explorer" -ArgumentList $portableDir
    }
    
} else {
    Write-Host "FAILED: Could not create portable application" -ForegroundColor Red
    Write-Host ""
    Write-Host "Try running as Administrator or check antivirus settings" -ForegroundColor Yellow
}

Write-Host ""
Read-Host "Press Enter to exit"
