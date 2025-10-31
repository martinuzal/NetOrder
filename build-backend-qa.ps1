# Script para compilar el Backend para QA
# Uso: .\build-backend-qa.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Compilando Backend para QA" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuración
$projectPath = "Backend\NetOrderBackOffice.API"
$outputPath = "Deploy\QA\Backend"
$deployPath = "\\solsrv20.solutica\wwwRootDesa\_noBack"
$environment = "QA"

# Limpiar carpeta de salida si existe
if (Test-Path $outputPath) {
    Write-Host "Limpiando carpeta de salida..." -ForegroundColor Yellow
    Remove-Item -Path $outputPath -Recurse -Force
}

# Crear carpeta de salida
Write-Host "Creando carpeta de salida..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path $outputPath -Force | Out-Null

# Compilar el proyecto
Write-Host "Compilando proyecto..." -ForegroundColor Yellow
Set-Location $projectPath
dotnet publish -c Release -o "..\..\$outputPath" --no-self-contained

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Error: La compilación falló" -ForegroundColor Red
    Set-Location ..\..
    exit 1
}

Set-Location ..\..

# Copiar archivo de configuración QA
Write-Host "Copiando configuración de QA..." -ForegroundColor Yellow
Copy-Item -Path "$projectPath\appsettings.QA.json" -Destination "$outputPath\appsettings.QA.json" -Force

# Crear web.config para IIS
Write-Host "Creando web.config para IIS..." -ForegroundColor Yellow
$webConfig = @"
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <location path="." inheritInChildApplications="false">
    <system.webServer>
      <handlers>
        <add name="aspNetCore" path="*" verb="*" modules="AspNetCoreModuleV2" resourceType="Unspecified" />
      </handlers>
      <aspNetCore processPath="dotnet"
                  arguments=".\NetOrderBackOffice.API.dll"
                  stdoutLogEnabled="true"
                  stdoutLogFile=".\logs\stdout"
                  hostingModel="inprocess">
        <environmentVariables>
          <environmentVariable name="ASPNETCORE_ENVIRONMENT" value="$environment" />
        </environmentVariables>
      </aspNetCore>
    </system.webServer>
  </location>
</configuration>
"@

$webConfig | Out-File -FilePath "$outputPath\web.config" -Encoding UTF8

# Crear carpeta de logs
New-Item -ItemType Directory -Path "$outputPath\logs" -Force | Out-Null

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
    Write-Host "2. Reinicia el Application Pool si es necesario" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "Siguiente paso:" -ForegroundColor Yellow
    Write-Host "1. Edita '$outputPath\appsettings.QA.json' con la cadena de conexión correcta" -ForegroundColor White
    Write-Host "2. Copia manualmente la carpeta '$outputPath' a '$deployPath'" -ForegroundColor White
    Write-Host "3. Configura el Application Pool en IIS (No Managed Code)" -ForegroundColor White
    Write-Host "4. Asegúrate de tener instalado el .NET Runtime en el servidor" -ForegroundColor White
    Write-Host ""
}
