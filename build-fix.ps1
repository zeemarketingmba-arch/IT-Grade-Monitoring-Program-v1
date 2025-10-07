# Build Fix Script - Handles file access issues
# Run as Administrator: Right-click PowerShell -> Run as Administrator

Write-Host "Build Fix Script Starting..." -ForegroundColor Green
Write-Host "This script will handle file access issues during build" -ForegroundColor Yellow
Write-Host ""

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin) {
    Write-Host "WARNING: Not running as administrator" -ForegroundColor Yellow
    Write-Host "For best results, run PowerShell as Administrator" -ForegroundColor Yellow
    Write-Host ""
}

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js not found" -ForegroundColor Red
    Write-Host "Please install from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Node.js: $(node --version)" -ForegroundColor Green
Write-Host "npm: $(npm --version)" -ForegroundColor Green
Write-Host ""

# Kill any running Electron processes
Write-Host "Stopping any running Electron processes..." -ForegroundColor Yellow
Get-Process -Name "electron" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process -Name "*grades*" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "Processes stopped" -ForegroundColor Green

# Backup current package.json
Write-Host "Creating backup..." -ForegroundColor Yellow
if (Test-Path "package.json") {
    Copy-Item "package.json" "package.json.backup" -Force
    Write-Host "Backup created" -ForegroundColor Green
}

# Switch to production config
Write-Host "Switching to production config..." -ForegroundColor Yellow
if (Test-Path "package-production.json") {
    Copy-Item "package-production.json" "package.json" -Force
    Write-Host "Production config activated" -ForegroundColor Green
} else {
    Write-Host "ERROR: package-production.json not found" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Aggressive cleanup
Write-Host "Performing aggressive cleanup..." -ForegroundColor Yellow

# Function to force delete directory
function Force-DeleteDirectory {
    param($path)
    if (Test-Path $path) {
        try {
            # Try normal deletion first
            Remove-Item -Recurse -Force $path -ErrorAction Stop
            Write-Host "  Deleted: $path" -ForegroundColor Green
        } catch {
            try {
                # Try with takeown and icacls
                Write-Host "  Using advanced deletion for: $path" -ForegroundColor Yellow
                takeown /f $path /r /d y 2>$null | Out-Null
                icacls $path /grant administrators:F /t 2>$null | Out-Null
                Remove-Item -Recurse -Force $path -ErrorAction Stop
                Write-Host "  Force deleted: $path" -ForegroundColor Green
            } catch {
                Write-Host "  Could not delete: $path (will try to continue)" -ForegroundColor Yellow
            }
        }
    }
}

# Clean directories
Force-DeleteDirectory "dist"
Force-DeleteDirectory "node_modules"

# Clean files
$filesToDelete = @("package-lock.json", "npm-debug.log", "yarn-error.log")
foreach ($file in $filesToDelete) {
    if (Test-Path $file) {
        Remove-Item $file -Force -ErrorAction SilentlyContinue
        Write-Host "  Deleted: $file" -ForegroundColor Green
    }
}

Write-Host "Cleanup completed" -ForegroundColor Green
Write-Host ""

# Create assets directory
Write-Host "Creating assets..." -ForegroundColor Yellow
if (-not (Test-Path "assets")) {
    New-Item -ItemType Directory -Name "assets" | Out-Null
    Write-Host "Assets directory created" -ForegroundColor Green
}

# Create a simple icon file
if (-not (Test-Path "assets\icon.png")) {
    # Create a minimal PNG file (1x1 pixel)
    $pngBytes = [System.Convert]::FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==")
    [System.IO.File]::WriteAllBytes("assets\icon.png", $pngBytes)
    Write-Host "Icon file created" -ForegroundColor Green
}

Write-Host ""

# Clear npm cache
Write-Host "Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force 2>$null
Write-Host "Cache cleared" -ForegroundColor Green

Write-Host ""

# Install dependencies with retry
Write-Host "Installing dependencies..." -ForegroundColor Yellow
$maxRetries = 3
$retryCount = 0
$installSuccess = $false

while ($retryCount -lt $maxRetries -and -not $installSuccess) {
    $retryCount++
    Write-Host "  Attempt $retryCount of $maxRetries..." -ForegroundColor Cyan
    
    try {
        npm install --no-audit --no-fund 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            $installSuccess = $true
            Write-Host "Dependencies installed successfully" -ForegroundColor Green
        } else {
            throw "npm install failed"
        }
    } catch {
        Write-Host "  Install attempt $retryCount failed" -ForegroundColor Yellow
        if ($retryCount -lt $maxRetries) {
            Write-Host "  Retrying in 5 seconds..." -ForegroundColor Yellow
            Start-Sleep -Seconds 5
        }
    }
}

if (-not $installSuccess) {
    Write-Host "ERROR: Failed to install dependencies after $maxRetries attempts" -ForegroundColor Red
    # Restore backup
    if (Test-Path "package.json.backup") {
        Copy-Item "package.json.backup" "package.json" -Force
        Remove-Item "package.json.backup"
    }
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Build with retry
Write-Host "Building application..." -ForegroundColor Yellow
Write-Host "This may take several minutes..." -ForegroundColor Cyan
$maxBuildRetries = 2
$buildRetryCount = 0
$buildSuccess = $false

while ($buildRetryCount -lt $maxBuildRetries -and -not $buildSuccess) {
    $buildRetryCount++
    Write-Host "  Build attempt $buildRetryCount of $maxBuildRetries..." -ForegroundColor Cyan
    
    try {
        # Set environment variables to help with build
        $env:ELECTRON_BUILDER_CACHE = "$env:TEMP\electron-builder-cache"
        $env:ELECTRON_CACHE = "$env:TEMP\electron-cache"
        
        npm run build-win 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0 -and (Test-Path "dist")) {
            $buildSuccess = $true
            Write-Host "Build completed successfully!" -ForegroundColor Green
        } else {
            throw "Build failed"
        }
    } catch {
        Write-Host "  Build attempt $buildRetryCount failed" -ForegroundColor Yellow
        if ($buildRetryCount -lt $maxBuildRetries) {
            Write-Host "  Cleaning and retrying..." -ForegroundColor Yellow
            Force-DeleteDirectory "dist"
            Start-Sleep -Seconds 3
        }
    }
}

# Restore original package.json
Write-Host ""
Write-Host "Restoring original configuration..." -ForegroundColor Yellow
if (Test-Path "package.json.backup") {
    Copy-Item "package.json.backup" "package.json" -Force
    Remove-Item "package.json.backup"
    Write-Host "Original package.json restored" -ForegroundColor Green
}

# Results
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Build Results" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($buildSuccess -and (Test-Path "dist")) {
    Write-Host "SUCCESS: Application built successfully!" -ForegroundColor Green
    Write-Host ""
    
    # Show built files
    Write-Host "Built files:" -ForegroundColor Cyan
    Get-ChildItem "dist" -ErrorAction SilentlyContinue | ForEach-Object { 
        Write-Host "  $($_.Name)" -ForegroundColor White 
    }
    
    # Find executable
    $exeFiles = Get-ChildItem -Path "dist" -Recurse -Filter "*.exe" -ErrorAction SilentlyContinue
    if ($exeFiles) {
        Write-Host ""
        Write-Host "Executable files:" -ForegroundColor Yellow
        foreach ($exe in $exeFiles) {
            Write-Host "  $($exe.FullName)" -ForegroundColor Yellow
        }
    }
    
    Write-Host ""
    Write-Host "Files location: $PWD\dist" -ForegroundColor White
    Write-Host ""
    
    $openFolder = Read-Host "Open dist folder now? (y/n)"
    if ($openFolder -eq "y" -or $openFolder -eq "Y") {
        Start-Process "explorer" -ArgumentList "dist"
    }
    
} else {
    Write-Host "FAILED: Build was not successful" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting steps:" -ForegroundColor Yellow
    Write-Host "1. Run PowerShell as Administrator" -ForegroundColor White
    Write-Host "2. Temporarily disable antivirus" -ForegroundColor White
    Write-Host "3. Close all applications" -ForegroundColor White
    Write-Host "4. Ensure 3+ GB free disk space" -ForegroundColor White
    Write-Host "5. Check internet connection" -ForegroundColor White
}

Write-Host ""
Read-Host "Press Enter to exit"
