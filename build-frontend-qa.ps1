# Script para compilar el Frontend para QA
# Uso: .\build-frontend-qa.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Compilando Frontend para QA" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuración
$frontendPath = "Frontend"
$outputPath = "Deploy\QA\Frontend"
$deployPath = "\\solsrv20.solutica\wwwRootDesa\_noFront"

# Verificar que exista Node.js
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Node.js no está instalado o no está en el PATH" -ForegroundColor Red
    exit 1
}

# Limpiar carpeta de salida si existe
if (Test-Path $outputPath) {
    Write-Host "Limpiando carpeta de salida..." -ForegroundColor Yellow
    Remove-Item -Path $outputPath -Recurse -Force
}

# Crear carpeta de salida
Write-Host "Creando carpeta de salida..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $outputPath -Force | Out-Null

# Ir a la carpeta del frontend
Set-Location $frontendPath

# Instalar dependencias
Write-Host "Instalando dependencias (npm install)..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Error: npm install falló" -ForegroundColor Red
    Set-Location ..
    exit 1
}

# Compilar con la configuración de QA
Write-Host "Compilando proyecto (npm run build con .env.qa)..." -ForegroundColor Yellow

# Guardar .env actual si existe
$envBackup = $null
if (Test-Path ".env") {
    $envBackup = Get-Content ".env" -Raw
}

# Copiar .env.qa a .env temporalmente
Copy-Item -Path ".env.qa" -Destination ".env" -Force

# Ejecutar build
npm run build

$buildExitCode = $LASTEXITCODE

# Restaurar .env original si existía
if ($null -ne $envBackup) {
    $envBackup | Out-File -FilePath ".env" -Encoding UTF8 -NoNewline
} else {
    if (Test-Path ".env") {
        Remove-Item ".env"
    }
}

if ($buildExitCode -ne 0) {
    Write-Host ""
    Write-Host "Error: npm run build falló" -ForegroundColor Red
    Set-Location ..
    exit 1
}

# Copiar archivos compilados
Write-Host "Copiando archivos compilados..." -ForegroundColor Yellow
Copy-Item -Path "dist\*" -Destination "..\$outputPath" -Recurse -Force

Set-Location ..

# Crear web.config para IIS (necesario para Single Page Applications)
Write-Host "Creando web.config para IIS..." -ForegroundColor Yellow
$webConfig = @"
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
            <add input="{REQUEST_URI}" pattern="^/(api)" negate="true" />
          </conditions>
          <action type="Rewrite" url="/" />
        </rule>
      </rules>
    </rewrite>
    <staticContent>
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <mimeMap fileExtension=".woff" mimeType="application/font-woff" />
      <mimeMap fileExtension=".woff2" mimeType="application/font-woff2" />
    </staticContent>
  </system.webServer>
</configuration>
"@

$webConfig | Out-File -FilePath "$outputPath\web.config" -Encoding UTF8

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Compilación completada exitosamente" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Archivos generados en: $outputPath" -ForegroundColor Cyan
Write-Host ""

# Preguntar si desea copiar al servidor
Write-Host "¿Desea copiar los archivos al servidor QA?" -ForegroundColor Yellow
Write-Host "Destino: $deployPath" -ForegroundColor Cyan
Write-Host ""
Write-Host "[S] Sí   [N] No   (default: N): " -NoNewline -ForegroundColor Yellow
$respuesta = Read-Host

if ($respuesta -eq "S" -or $respuesta -eq "s") {
    Write-Host ""
    Write-Host "Copiando archivos al servidor QA..." -ForegroundColor Yellow

    # Verificar que la ruta de destino exista
    if (!(Test-Path $deployPath)) {
        Write-Host ""
        Write-Host "Error: No se puede acceder a la ruta $deployPath" -ForegroundColor Red
        Write-Host "Verifica que:" -ForegroundColor Yellow
        Write-Host "  - Tienes permisos de acceso a la ruta de red" -ForegroundColor White
        Write-Host "  - La ruta existe en el servidor" -ForegroundColor White
        Write-Host ""
        Write-Host "Los archivos están disponibles en: $outputPath" -ForegroundColor Cyan
        exit 1
    }

    # Limpiar carpeta de destino
    Write-Host "Limpiando carpeta de destino..." -ForegroundColor Yellow
    Remove-Item -Path "$deployPath\*" -Recurse -Force -ErrorAction SilentlyContinue

    # Copiar archivos
    Copy-Item -Path "$outputPath\*" -Destination $deployPath -Recurse -Force

    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  Despliegue completado exitosamente" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Archivos copiados a: $deployPath" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Siguiente paso:" -ForegroundColor Yellow
    Write-Host "1. Verifica que IIS esté configurado correctamente" -ForegroundColor White
    Write-Host "2. Verifica que el módulo URL Rewrite esté instalado en IIS" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "Siguiente paso:" -ForegroundColor Yellow
    Write-Host "1. Edita 'Frontend\.env.qa' con la URL correcta del backend en QA" -ForegroundColor White
    Write-Host "2. Copia manualmente la carpeta '$outputPath' a '$deployPath'" -ForegroundColor White
    Write-Host "3. Configura un sitio web en IIS apuntando a esta carpeta" -ForegroundColor White
    Write-Host "4. Asegúrate de tener instalado el módulo URL Rewrite en IIS" -ForegroundColor White
    Write-Host ""
}
