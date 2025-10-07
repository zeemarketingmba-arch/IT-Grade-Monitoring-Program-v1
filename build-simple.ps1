# Simple Build Script for Student Grades Management System
# Run: .\build-simple.ps1

Write-Host ""
Write-Host "========================================"
Write-Host "    Building Desktop Application"
Write-Host "========================================"
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..."
$nodeCheck = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCheck) {
    Write-Host "ERROR: Node.js is not installed" -ForegroundColor Red
    Write-Host "Please download and install Node.js from: https://nodejs.org/"
    Read-Host "Press Enter to exit"
    exit 1
}

$nodeVersion = node --version
$npmVersion = npm --version
Write-Host "Node.js: $nodeVersion" -ForegroundColor Green
Write-Host "npm: $npmVersion" -ForegroundColor Green
Write-Host ""

# Create backup
Write-Host "Creating backup..."
if (Test-Path "package.json") {
    Copy-Item "package.json" "package.json.backup" -Force
    Write-Host "Backup created" -ForegroundColor Green
}

# Switch to production
Write-Host "Switching to production version..."
if (Test-Path "package-production.json") {
    Copy-Item "package-production.json" "package.json" -Force
    Write-Host "Switched to production config" -ForegroundColor Green
} else {
    Write-Host "ERROR: package-production.json not found" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Clean previous build
Write-Host "Cleaning previous build..."
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue
    Write-Host "Previous dist folder removed"
}
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    Write-Host "Previous node_modules removed"
}
if (Test-Path "package-lock.json") {
    Remove-Item "package-lock.json" -ErrorAction SilentlyContinue
    Write-Host "package-lock.json removed"
}

Write-Host ""

# Install dependencies
Write-Host "Installing dependencies..."
Write-Host "This may take a few minutes..."
$installResult = npm install 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to install dependencies" -ForegroundColor Red
    Write-Host $installResult
    
    # Restore backup
    if (Test-Path "package.json.backup") {
        Copy-Item "package.json.backup" "package.json" -Force
        Remove-Item "package.json.backup"
        Write-Host "Original package.json restored"
    }
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Dependencies installed successfully" -ForegroundColor Green

Write-Host ""

# Create assets folder and icon
if (-not (Test-Path "assets")) {
    New-Item -ItemType Directory -Name "assets" | Out-Null
    Write-Host "Assets folder created"
}
if (-not (Test-Path "assets\icon.png")) {
    "" | Out-File "assets\icon.png"
    Write-Host "Default icon created"
}

Write-Host ""

# Build application
Write-Host "Building application..."
Write-Host "This will take several minutes..."
Write-Host ""

$buildResult = npm run build-win 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Build failed" -ForegroundColor Red
    Write-Host $buildResult
    $buildSuccess = $false
} else {
    Write-Host "Build completed successfully!" -ForegroundColor Green
    $buildSuccess = $true
}

Write-Host ""

# Show results
Write-Host "========================================"
Write-Host "    Build Results"
Write-Host "========================================"

if (Test-Path "dist") {
    Write-Host "Built files:" -ForegroundColor Cyan
    Get-ChildItem "dist" | ForEach-Object { 
        Write-Host "  $($_.Name)" -ForegroundColor White 
    }
    Write-Host ""
    Write-Host "Files location: $PWD\dist" -ForegroundColor White
    
    # Find executable
    $exeFiles = Get-ChildItem -Path "dist" -Recurse -Filter "*.exe" -ErrorAction SilentlyContinue
    if ($exeFiles) {
        foreach ($exe in $exeFiles) {
            Write-Host "Executable: $($exe.FullName)" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "ERROR: dist folder not found" -ForegroundColor Red
}

Write-Host ""

# Restore original package.json
Write-Host "Restoring original configuration..."
if (Test-Path "package.json.backup") {
    Copy-Item "package.json.backup" "package.json" -Force
    Remove-Item "package.json.backup"
    Write-Host "Original package.json restored" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================"

if ($buildSuccess -and (Test-Path "dist")) {
    Write-Host "SUCCESS: Application built successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:"
    Write-Host "1. Go to the dist folder"
    Write-Host "2. Find the .exe file"
    Write-Host "3. Run it to test the application"
    Write-Host ""
    
    $openFolder = Read-Host "Open dist folder now? (y/n)"
    if ($openFolder -eq "y" -or $openFolder -eq "Y") {
        Start-Process "explorer" -ArgumentList "dist"
    }
} else {
    Write-Host "FAILED: Build was not successful" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:"
    Write-Host "1. Check internet connection"
    Write-Host "2. Run PowerShell as administrator"
    Write-Host "3. Ensure sufficient disk space (2+ GB)"
    Write-Host "4. Try running: .\fix-errors.ps1"
}

Write-Host ""
Read-Host "Press Enter to exit"
