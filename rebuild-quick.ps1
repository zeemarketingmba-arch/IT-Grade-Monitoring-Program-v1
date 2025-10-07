# Quick Rebuild Script - PowerShell
# Run: .\rebuild-quick.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Quick Rebuild with Updates" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if dist folder exists
if (!(Test-Path "dist")) {
    Write-Host "dist folder not found. Running full build..." -ForegroundColor Yellow
    .\build.ps1
    exit
}

Write-Host "Backing up current package.json..." -ForegroundColor Yellow
if (Test-Path "package.json") {
    Copy-Item "package.json" "package.json.backup" -Force
}

Write-Host "Switching to production version..." -ForegroundColor Yellow
if (Test-Path "package-production.json") {
    Copy-Item "package-production.json" "package.json" -Force
} else {
    Write-Host "package-production.json not found!" -ForegroundColor Red
    exit 1
}

Write-Host "Removing old app files..." -ForegroundColor Yellow
if (Test-Path "dist\win-unpacked") {
    Remove-Item -Recurse -Force "dist\win-unpacked" -ErrorAction SilentlyContinue
}

Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install --silent

Write-Host "Building application with updates..." -ForegroundColor Green
npm run build-win

Write-Host "Restoring original package.json..." -ForegroundColor Yellow
if (Test-Path "package.json.backup") {
    Copy-Item "package.json.backup" "package.json" -Force
    Remove-Item "package.json.backup"
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Quick Rebuild Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if (Test-Path "dist\win-unpacked") {
    $exeFiles = Get-ChildItem -Path "dist\win-unpacked" -Filter "*.exe"
    if ($exeFiles.Count -gt 0) {
        Write-Host "Application rebuilt successfully!" -ForegroundColor Green
        Write-Host "Location: $($exeFiles[0].FullName)" -ForegroundColor White

        $choice = Read-Host "Do you want to run the application now? (y/n)"
        if ($choice -eq "y" -or $choice -eq "Y") {
            Start-Process $exeFiles[0].FullName
        }
    } else {
        Write-Host "Build failed - no executable found!" -ForegroundColor Red
    }
} else {
    Write-Host "Build failed - dist folder not found!" -ForegroundColor Red
}

Write-Host ""
Read-Host "Press Enter to continue"
