# Guía de Despliegue para QA

Esta guía describe cómo compilar y desplegar la aplicación NetOrder BackOffice en un ambiente de QA con IIS en Windows.

## Estructura de Carpetas de Despliegue

Después de ejecutar los scripts de compilación, se generarán las siguientes carpetas:

```
Deploy/
└── QA/
    ├── Backend/      # Archivos compilados del backend
    └── Frontend/     # Archivos compilados del frontend
```

## Pre-requisitos

### En tu máquina de desarrollo:
- Node.js (versión 16 o superior)
- .NET 8 SDK
- PowerShell

### En el servidor IIS de QA:
- Windows Server
- IIS instalado y configurado
- .NET 8 Runtime (no SDK, solo runtime)
- Módulo URL Rewrite para IIS ([descargar aquí](https://www.iis.net/downloads/microsoft/url-rewrite))

## Paso 1: Configurar Variables de Ambiente

### Backend
Edita el archivo `Backend/NetOrderBackOffice.API/appsettings.QA.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=TU_SERVIDOR;Database=TU_BASE_DATOS_QA;User Id=TU_USUARIO;Password=TU_PASSWORD;TrustServerCertificate=True;"
  }
}
```

### Frontend
Edita el archivo `Frontend/.env.qa`:

```
VITE_API_URL=http://tu-servidor-qa.tudominio.com/api
```

**Importante:** Esta URL debe apuntar al backend que configurarás en IIS.

## Paso 2: Compilar Backend

Ejecuta el script de PowerShell desde la raíz del proyecto:

```powershell
.\build-backend-qa.ps1
```

Este script:
1. Limpia la carpeta de salida
2. Compila el proyecto en modo Release
3. Copia los archivos a `Deploy/QA/Backend`
4. Crea el archivo `web.config` para IIS
5. Crea la carpeta de logs

**Salida esperada:** La carpeta `Deploy/QA/Backend` contendrá todos los archivos necesarios para el backend.

## Paso 3: Compilar Frontend

Ejecuta el script de PowerShell desde la raíz del proyecto:

```powershell
.\build-frontend-qa.ps1
```

Este script:
1. Instala las dependencias (npm install)
2. Usa el archivo `.env.qa` para la configuración
3. Compila el proyecto (npm run build)
4. Copia los archivos a `Deploy/QA/Frontend`
5. Crea el archivo `web.config` para IIS con reglas de reescritura

**Salida esperada:** La carpeta `Deploy/QA/Frontend` contendrá todos los archivos estáticos del frontend.

## Paso 4: Copiar Archivos al Servidor

Copia las carpetas generadas al servidor IIS:

```
Deploy/QA/Backend/  → C:\inetpub\NetOrderBackOffice-QA-API\
Deploy/QA/Frontend/ → C:\inetpub\NetOrderBackOffice-QA-Web\
```

(Las rutas en el servidor pueden variar según tu configuración)

## Paso 5: Configurar IIS

### Backend API

1. Abre el Administrador de IIS
2. Crea un nuevo **Application Pool**:
   - Nombre: `NetOrderBackOffice-QA-API`
   - .NET CLR version: **No Managed Code**
   - Managed pipeline mode: Integrated

3. Crea un nuevo **Sitio Web**:
   - Nombre: `NetOrderBackOffice-QA-API`
   - Application Pool: `NetOrderBackOffice-QA-API`
   - Ruta física: `C:\inetpub\NetOrderBackOffice-QA-API\`
   - Binding:
     - Tipo: http
     - Puerto: 8080 (o el que prefieras)
     - Hostname: (vacío o el hostname de tu servidor)

4. Asegúrate de que el Application Pool tenga permisos de lectura/escritura en:
   - La carpeta de la aplicación
   - La carpeta `logs`

### Frontend Web

1. Crea un nuevo **Application Pool**:
   - Nombre: `NetOrderBackOffice-QA-Web`
   - .NET CLR version: **No Managed Code**
   - Managed pipeline mode: Integrated

2. Crea un nuevo **Sitio Web**:
   - Nombre: `NetOrderBackOffice-QA-Web`
   - Application Pool: `NetOrderBackOffice-QA-Web`
   - Ruta física: `C:\inetpub\NetOrderBackOffice-QA-Web\`
   - Binding:
     - Tipo: http
     - Puerto: 80 (o el que prefieras)
     - Hostname: tu-servidor-qa.tudominio.com

3. Verifica que el módulo **URL Rewrite** esté instalado (necesario para Single Page Applications)

## Paso 6: Verificar Despliegue

### Backend
Abre un navegador y accede a:
```
http://tu-servidor-qa:8080/api
```

Deberías ver una respuesta (puede ser 404 si no hay endpoint en la raíz, pero no debe dar error de servidor).

### Frontend
Abre un navegador y accede a:
```
http://tu-servidor-qa.tudominio.com
```

Deberías ver la aplicación frontend cargada.

## Solución de Problemas

### Backend no inicia
- Verifica que el .NET 8 Runtime esté instalado en el servidor
- Revisa los logs en la carpeta `logs/` dentro del directorio del backend
- Verifica la cadena de conexión en `appsettings.QA.json`
- Asegúrate de que el Application Pool esté en modo "No Managed Code"

### Frontend muestra 404 al navegar
- Verifica que el módulo URL Rewrite esté instalado en IIS
- Revisa el archivo `web.config` en la carpeta del frontend
- Asegúrate de que las reglas de reescritura estén activas

### Frontend no puede conectarse al Backend
- Verifica la URL en `Frontend/.env.qa`
- Asegúrate de que el backend esté corriendo y accesible
- Verifica la configuración de CORS en el backend si es necesario
- Revisa el firewall del servidor para asegurarte de que los puertos estén abiertos

### Errores de permisos
- El Application Pool necesita permisos de lectura en la carpeta de la aplicación
- El Application Pool necesita permisos de escritura en la carpeta `logs` (backend)

## Re-despliegue

Para actualizar la aplicación en QA:

1. Ejecuta los scripts de build nuevamente
2. Detén los sitios en IIS
3. Reemplaza los archivos en el servidor
4. Inicia los sitios en IIS

**Tip:** Puedes crear un script adicional para automatizar la copia de archivos al servidor usando PowerShell Remoting o alguna otra herramienta de despliegue.

## Archivos Importantes

- `Backend/NetOrderBackOffice.API/appsettings.QA.json` - Configuración del backend para QA
- `Frontend/.env.qa` - Configuración del frontend para QA
- `build-backend-qa.ps1` - Script de compilación del backend
- `build-frontend-qa.ps1` - Script de compilación del frontend
- `Deploy/QA/Backend/web.config` - Configuración de IIS para el backend (generado automáticamente)
- `Deploy/QA/Frontend/web.config` - Configuración de IIS para el frontend (generado automáticamente)

## Notas de Seguridad

- **NUNCA** subas archivos `.env` o `appsettings.json` con contraseñas a repositorios de código
- Cambia las contraseñas de base de datos en el servidor antes de desplegar
- Considera usar variables de entorno del sistema en lugar de archivos de configuración para datos sensibles
- Habilita HTTPS en producción

## Contacto y Soporte

Si encuentras problemas durante el despliegue, revisa:
1. Los logs del backend en `Deploy/QA/Backend/logs/`
2. Los logs de IIS (Event Viewer > Windows Logs > Application)
3. Los logs de la consola del navegador (F12)
