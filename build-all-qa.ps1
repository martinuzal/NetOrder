# Script para compilar Backend y Frontend para QA
# Uso: .\build-all-qa.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  BUILD COMPLETO PARA QA" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Compilar Backend
Write-Host "PASO 1/2: Compilando Backend..." -ForegroundColor Yellow
Write-Host ""
& .\build-backend-qa.ps1

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Error: La compilación del backend falló" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host ""

# Compilar Frontend
Write-Host "PASO 2/2: Compilando Frontend..." -ForegroundColor Yellow
Write-Host ""
& .\build-frontend-qa.ps1

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Error: La compilación del frontend falló" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  BUILD COMPLETO EXITOSO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  Deploy\QA\Backend\" -ForegroundColor Cyan
Write-Host "Frontend: Deploy\QA\Frontend\" -ForegroundColor Cyan
Write-Host ""
Write-Host "Revisa el archivo README-QA-DEPLOYMENT.md para instrucciones de despliegue" -ForegroundColor Yellow
Write-Host ""
