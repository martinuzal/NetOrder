# 🎉 APLICACIÓN EJECUTÁNDOSE EXITOSAMENTE

## ✅ Estado Actual

| Servicio | URL | Estado |
|----------|-----|--------|
| **Frontend React** | http://localhost:5177 | ✅ CORRIENDO |
| **Backend API** | http://localhost:5285 | ✅ CORRIENDO |
| **Swagger Docs** | http://localhost:5285/swagger | ✅ DISPONIBLE |

## 🌐 El Navegador Está Abierto

El navegador se ha abierto automáticamente en:
**http://localhost:5177**

Deberías ver la aplicación **NetOrder BackOffice** con el módulo de Gestión de Clientes.

---

## 🎯 ¿Qué Puedes Hacer Ahora?

### 1. Explorar el Módulo de Clientes

La aplicación cargará con una interfaz limpia que incluye:

- **Botón "Nuevo Cliente"** - Crear un nuevo cliente
- **Filtros de búsqueda** - Por código, nombre, vendedor
- **Tabla de clientes** - (Vacía si no hay datos en BD)
- **Acciones por cliente**:
  - ✏️ Editar
  - 💰 Ver cuenta corriente
  - 🗑️ Eliminar

### 2. Probar Sin Base de Datos

Si **NO** tienes configurada la base de datos todavía, verás:
- Error de conexión al intentar cargar clientes
- Los formularios funcionarán pero no guardarán datos

### 3. Configurar Base de Datos (Recomendado)

Para usar todas las funcionalidades:

**Paso 1**: Editar configuración
```
Archivo: Backend/NetOrderBackOffice.API/appsettings.json
```

Reemplazar:
```json
"DefaultConnection": "Server=TU_SERVIDOR;Database=NetOrderGuatemalaLeteragoAxa;User Id=TU_USUARIO;Password=TU_PASSWORD;TrustServerCertificate=True;"
```

**Paso 2**: Reiniciar Backend
- Ve a la terminal del Backend
- Presiona `Ctrl+C`
- Ejecuta: `dotnet run`

---

## 🧪 Probar la API Directamente

### Opción 1: Swagger UI (Interfaz Gráfica)

Abre en tu navegador:
```
http://localhost:5285/swagger
```

Verás todos los endpoints disponibles y podrás probarlos directamente.

### Opción 2: cURL (Línea de comandos)

**Obtener todos los clientes**:
```bash
curl http://localhost:5285/api/clientes
```

**Crear un cliente**:
```bash
curl -X POST http://localhost:5285/api/clientes \
  -H "Content-Type: application/json" \
  -d '{
    "codCliente": "C001",
    "nombre": "Cliente Prueba",
    "razonSocial": "Empresa Prueba SA",
    "telefono": "12345678",
    "mail": "test@ejemplo.com"
  }'
```

---

## 🎨 Funcionalidades del Módulo de Clientes

### ✅ CRUD Completo
- **Create**: Crear nuevos clientes con todos sus datos
- **Read**: Listar y buscar clientes con filtros
- **Update**: Editar información de clientes existentes
- **Delete**: Eliminar clientes (soft delete)

### ✅ Filtros Avanzados
- Buscar por código de cliente
- Buscar por nombre
- Filtrar por vendedor asignado
- Paginación (10 registros por página)

### ✅ Cuenta Corriente
- Ver todos los documentos del cliente
- Total de deuda
- Total vencido
- Total a vencer
- Estado de cada documento (vigente/vencido)
- Días de vencimiento por documento

---

## 🔧 Gestión de los Servicios

### Ver Estado
Ambos servicios están corriendo en terminales en segundo plano.

### Detener los Servicios
Para detener, ve a las terminales y presiona `Ctrl+C`

### Reiniciar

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

## 📊 Estructura de la Interfaz

```
┌─────────────────────────────────────────────────┐
│ NetOrder BackOffice                             │
│ [ Clientes ]                                    │
└─────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────┐
│ Gestión de Clientes        [ + Nuevo Cliente ] │
├─────────────────────────────────────────────────┤
│ Filtros:                                        │
│ Código: [____] Nombre: [____] Vendedor: [____] │
│ [ Buscar ] [ Limpiar ]                          │
├─────────────────────────────────────────────────┤
│ Código │ Nombre │ Razón Social │ ... │ Acciones│
│ ─────────────────────────────────────────────── │
│ (Lista de clientes)                             │
├─────────────────────────────────────────────────┤
│ Mostrando X de Y clientes                       │
│ [ < ] Página 1 de N [ > ]                       │
└─────────────────────────────────────────────────┘
```

---

## 🐛 Solución de Problemas

### "Cannot connect to API" o Error de Red
**Causa**: El Backend no está corriendo o la URL es incorrecta

**Solución**:
1. Verifica que el Backend esté corriendo: http://localhost:5285
2. Verifica el archivo `.env` en Frontend:
   ```
   VITE_API_URL=http://localhost:5285/api
   ```
3. Reinicia el Frontend si cambias el `.env`

### Error de Base de Datos
**Causa**: La cadena de conexión no está configurada

**Solución**:
1. Edita `Backend/NetOrderBackOffice.API/appsettings.json`
2. Configura tu servidor SQL Server
3. Reinicia el Backend

### Página en Blanco
**Causa**: Error en el Frontend

**Solución**:
1. Abre las DevTools del navegador (F12)
2. Ve a la consola
3. Busca errores en rojo
4. Verifica que el Frontend esté corriendo en http://localhost:5177

### Puerto Ya en Uso
**Causa**: Hay otros servicios usando los mismos puertos

**Solución**:
- El Frontend automáticamente buscará otro puerto (5178, 5179, etc.)
- El Backend usa siempre 5285 (debes liberar el puerto si está ocupado)

---

## 📚 Documentación Adicional

- **Guía Completa**: [README.md](README.md)
- **Detalles de Servicios**: [SERVICIOS_CORRIENDO.md](SERVICIOS_CORRIENDO.md)
- **Instrucciones Originales**: [Instrucciones/](Instrucciones/)

---

## 🚀 Próximos Pasos

1. ✅ **Configura la base de datos** para usar todas las funcionalidades
2. ✅ **Prueba el CRUD** creando, editando y eliminando clientes
3. ✅ **Explora Swagger** para ver todos los endpoints disponibles
4. 📋 **Solicita más módulos** si necesitas implementar otros (productos, vendedores, etc.)

---

## 💡 Tips de Uso

- Usa **Ctrl+Shift+I** o **F12** para abrir DevTools y ver la consola
- Los cambios en el Frontend se reflejan automáticamente (Hot Reload)
- Los cambios en el Backend requieren reiniciar el servicio
- Los errores de la API se muestran en la consola del navegador
- Swagger es tu mejor amigo para probar endpoints

---

¡Disfruta explorando tu aplicación NetOrder BackOffice! 🎉
