# Quick Build Script
Write-Host "Quick Build Starting..." -ForegroundColor Green

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js not found. Please install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Backup and switch
if (Test-Path "package.json") { Copy-Item "package.json" "package.json.backup" -Force }
if (Test-Path "package-production.json") { 
    Copy-Item "package-production.json" "package.json" -Force 
} else {
    Write-Host "package-production.json not found" -ForegroundColor Red
    exit 1
}

# Clean
if (Test-Path "dist") { Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue }
if (Test-Path "node_modules") { Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue }

# Create assets
if (-not (Test-Path "assets")) { New-Item -ItemType Directory -Name "assets" | Out-Null }
if (-not (Test-Path "assets\icon.png")) { "" | Out-File "assets\icon.png" }

# Install and build
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Install failed" -ForegroundColor Red
    if (Test-Path "package.json.backup") { Copy-Item "package.json.backup" "package.json" -Force }
    exit 1
}

Write-Host "Building application..." -ForegroundColor Yellow
npm run build-win
$buildSuccess = ($LASTEXITCODE -eq 0)

# Restore
if (Test-Path "package.json.backup") {
    Copy-Item "package.json.backup" "package.json" -Force
    Remove-Item "package.json.backup"
}

# Results
if ($buildSuccess -and (Test-Path "dist")) {
    Write-Host "BUILD SUCCESS!" -ForegroundColor Green
    Write-Host "Files are in: $PWD\dist" -ForegroundColor Cyan
    
    $exeFiles = Get-ChildItem -Path "dist" -Recurse -Filter "*.exe" -ErrorAction SilentlyContinue
    if ($exeFiles) {
        Write-Host "Executable: $($exeFiles[0].FullName)" -ForegroundColor Yellow
    }
    
    $open = Read-Host "Open dist folder? (y/n)"
    if ($open -eq "y") { Start-Process "explorer" -ArgumentList "dist" }
} else {
    Write-Host "BUILD FAILED" -ForegroundColor Red
}

Read-Host "Press Enter to exit"
