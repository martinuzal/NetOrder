# ✅ SERVICIOS EN EJECUCIÓN

## 🎉 Todo está corriendo correctamente!

### Backend API (.NET Core)
- **URL**: http://localhost:5285
- **Swagger Documentation**: http://localhost:5285/swagger
- **Estado**: ✅ CORRIENDO
- **Endpoints disponibles**:
  - GET http://localhost:5285/api/clientes
  - POST http://localhost:5285/api/clientes/filter
  - GET http://localhost:5285/api/clientes/{codCliente}
  - POST http://localhost:5285/api/clientes
  - PUT http://localhost:5285/api/clientes/{codCliente}
  - DELETE http://localhost:5285/api/clientes/{codCliente}
  - GET http://localhost:5285/api/clientes/{codCliente}/cuenta-corriente

### Frontend React
- **URL**: http://localhost:5176
- **Estado**: ✅ CORRIENDO
- **Configurado para conectarse a**: http://localhost:5285/api

---

## 🚀 Cómo Usar la Aplicación

### 1. Abrir la Aplicación
Abre tu navegador y ve a:
```
http://localhost:5176
```

### 2. Funcionalidades Disponibles

#### Gestión de Clientes
- **Listar clientes**: Ver todos los clientes activos con paginación
- **Filtrar clientes**: Buscar por código, nombre o vendedor
- **Crear cliente**: Botón "Nuevo Cliente" en la parte superior
- **Editar cliente**: Clic en el ícono ✏️ en la lista
- **Ver cuenta corriente**: Clic en el ícono 💰
- **Eliminar cliente**: Clic en el ícono 🗑️

#### Cuenta Corriente
- Ver todos los documentos del cliente
- Totales de deuda, vencido y a vencer
- Estado de cada documento (vigente/vencido)
- Días de vencimiento

---

## 🔧 Configuración Actual

### Variables de Entorno

**Frontend (.env)**:
```
VITE_API_URL=http://localhost:5285/api
```

**Backend (appsettings.json)**:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=NetOrderGuatemalaLeteragoAxa;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True;"
  }
}
```

⚠️ **IMPORTANTE**: Debes configurar la cadena de conexión a tu base de datos SQL Server en el archivo `appsettings.json` antes de usar las funcionalidades que requieren base de datos.

---

## 🛠️ Comandos Útiles

### Detener los Servicios
Los servicios están corriendo en segundo plano. Para detenerlos:
- Usa Ctrl+C en las terminales correspondientes
- O cierra las ventanas de terminal

### Reiniciar los Servicios

**Backend**:
```bash
cd Backend/NetOrderBackOffice.API
dotnet run
```

**Frontend**:
```bash
cd Frontend
npm run dev
```

---

## 📋 Próximos Pasos

1. **Configurar Base de Datos**:
   - Editar `Backend/NetOrderBackOffice.API/appsettings.json`
   - Reemplazar: YOUR_SERVER, YOUR_USER, YOUR_PASSWORD
   - Reiniciar el backend

2. **Probar la Aplicación**:
   - Abrir http://localhost:5176
   - Probar el CRUD de clientes
   - Ver la cuenta corriente

3. **Explorar la API**:
   - Abrir http://localhost:5285/swagger
   - Ver toda la documentación de endpoints
   - Probar los endpoints directamente

---

## 🐛 Solución de Problemas

### El Frontend no se conecta al Backend
- Verificar que el Backend esté corriendo en http://localhost:5285
- Verificar que la variable VITE_API_URL en `.env` sea correcta
- Reiniciar el Frontend después de cambiar el `.env`

### Error de Base de Datos
- Verificar la cadena de conexión en `appsettings.json`
- Asegurarse de que SQL Server esté corriendo
- Verificar que la base de datos `NetOrderGuatemalaLeteragoAxa` exista

### Error de CORS
- Ya está configurado para aceptar cualquier puerto localhost
- Si persiste, verificar que el Backend esté usando la política "AllowReactApp"

---

## 📚 Documentación Adicional

- Ver [README.md](README.md) para más información sobre el proyecto
- Ver [Instrucciones/](Instrucciones/) para los requerimientos originales
