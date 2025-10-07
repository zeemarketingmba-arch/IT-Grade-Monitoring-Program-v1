# Build Student Grades Management System - PowerShell
# Run: .\build.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Building Desktop Application" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "Node.js is available" -ForegroundColor Green
    Write-Host "   Node.js: $nodeVersion" -ForegroundColor White
    Write-Host "   npm: $npmVersion" -ForegroundColor White
} catch {
    Write-Host "Node.js is not installed" -ForegroundColor Red
    Write-Host "Please download and install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Create backup of current package.json
if (Test-Path "package.json") {
    Write-Host "Creating backup of package.json..." -ForegroundColor Yellow
    Copy-Item "package.json" "package.json.backup" -Force
    Write-Host "Backup created successfully" -ForegroundColor Green
}

# Switch to production version
Write-Host "Switching to production version..." -ForegroundColor Yellow
if (Test-Path "package-production.json") {
    Copy-Item "package-production.json" "package.json" -Force
    Write-Host "Switched to package-production.json" -ForegroundColor Green
} else {
    Write-Host "package-production.json file not found" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Clean previous build
Write-Host "Cleaning previous build..." -ForegroundColor Yellow
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue
    Write-Host "Previous dist folder deleted" -ForegroundColor Green
}
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    Write-Host "Previous node_modules deleted" -ForegroundColor Green
}
if (Test-Path "package-lock.json") {
    Remove-Item "package-lock.json" -ErrorAction SilentlyContinue
    Write-Host "package-lock.json deleted" -ForegroundColor Green
}

Write-Host ""

# Install build dependencies
Write-Host "Installing build dependencies..." -ForegroundColor Yellow
try {
    npm install
    Write-Host "Dependencies installed successfully" -ForegroundColor Green
} catch {
    Write-Host "Failed to install dependencies" -ForegroundColor Red
    # Restore backup
    if (Test-Path "package.json.backup") {
        Copy-Item "package.json.backup" "package.json" -Force
        Remove-Item "package.json.backup"
        Write-Host "Original package.json restored" -ForegroundColor Yellow
    }
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Create default icon if not exists
if (!(Test-Path "assets")) {
    New-Item -ItemType Directory -Name "assets" | Out-Null
}
if (!(Test-Path "assets\icon.png")) {
    Write-Host "Creating default icon..." -ForegroundColor Yellow
    "" | Out-File "assets\icon.png"
    Write-Host "Empty icon created - you can replace it with a real icon" -ForegroundColor Yellow
}

Write-Host ""

# Build application
Write-Host "Building application..." -ForegroundColor Green
Write-Host "This may take several minutes..." -ForegroundColor Cyan
Write-Host ""

try {
    npm run build-win
    Write-Host ""
    Write-Host "Application built successfully!" -ForegroundColor Green
    $buildSuccess = $true
} catch {
    Write-Host ""
    Write-Host "Failed to build application" -ForegroundColor Red
    $buildSuccess = $false
}

# Display built files information
Write-Host ""
Write-Host "Built files:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if (Test-Path "dist") {
    Get-ChildItem "dist" | ForEach-Object { Write-Host $_.Name -ForegroundColor White }
    Write-Host ""
    Write-Host "Files path: $PWD\dist" -ForegroundColor White
    Write-Host ""

    # Search for executable file
    $exeFiles = Get-ChildItem -Path "dist" -Recurse -Filter "*.exe"
    foreach ($exe in $exeFiles) {
        Write-Host "Executable file: $($exe.FullName)" -ForegroundColor Yellow
    }
} else {
    Write-Host "dist folder not found" -ForegroundColor Red
}

Write-Host ""

# Restore original package.json
Write-Host "Restoring original package.json..." -ForegroundColor Yellow
if (Test-Path "package.json.backup") {
    Copy-Item "package.json.backup" "package.json" -Force
    Remove-Item "package.json.backup"
    Write-Host "Original package.json restored" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Build Complete" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($buildSuccess -and (Test-Path "dist")) {
    Write-Host "Application built successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Instructions:" -ForegroundColor Cyan
    Write-Host "1. Go to dist folder" -ForegroundColor White
    Write-Host "2. Find the .exe file" -ForegroundColor White
    Write-Host "3. Run the file to test the application" -ForegroundColor White
    Write-Host "4. Distribute the file or folder as needed" -ForegroundColor White
    Write-Host ""

    # Open dist folder
    $choice = Read-Host "Do you want to open the built files folder? (y/n)"
    if ($choice -eq "y" -or $choice -eq "Y") {
        Start-Process "explorer" -ArgumentList "dist"
    }
} else {
    Write-Host "Build failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting tips:" -ForegroundColor Yellow
    Write-Host "1. Check internet connection" -ForegroundColor White
    Write-Host "2. Run PowerShell as administrator" -ForegroundColor White
    Write-Host "3. Ensure sufficient disk space" -ForegroundColor White
    Write-Host "4. Try deleting node_modules and run npm install again" -ForegroundColor White
    Write-Host "5. Run: .\fix-errors.ps1" -ForegroundColor White
}

Write-Host ""
Read-Host "Press Enter to continue"
