# Componentes Comunes Reutilizables

Este directorio contiene componentes UI reutilizables centralizados para toda la aplicación.

## Componentes Disponibles

### 1. Scorecard
Componente para mostrar métricas y estadísticas de forma visual.

**Props:**
- `label` (string): Etiqueta descriptiva del scorecard
- `value` (number | string): Valor a mostrar
- `icon` (string): Nombre del ícono de Material Icons
- `color` (opcional): Color del scorecard - `'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'indigo' | 'pink'`
- `formatValue` (opcional): Función para formatear el valor
- `subtitle` (opcional): Texto adicional debajo del valor
- `tooltip` (opcional): Tooltip informativo al hacer hover

**Ejemplo:**
```tsx
import { Scorecard } from '@/components/common';

<Scorecard
  label="Ventas Totales"
  value={125000}
  icon="point_of_sale"
  color="blue"
  formatValue={(val) => `$${val.toLocaleString()}`}
  subtitle="Últimos 30 días"
  tooltip="Total de ventas del mes actual"
/>
```

**Animaciones:**
- Fade in al cargar
- Hover effect con elevación
- Barra de color superior animada

---

### 2. ScorecardsGrid
Contenedor grid responsivo para organizar múltiples scorecards.

**Props:**
- `children`: Componentes Scorecard

**Ejemplo:**
```tsx
import { Scorecard, ScorecardsGrid } from '@/components/common';

<ScorecardsGrid>
  <Scorecard label="Ventas" value={100} icon="shopping_cart" />
  <Scorecard label="Pedidos" value={50} icon="receipt" color="green" />
  <Scorecard label="Clientes" value={200} icon="people" color="purple" />
</ScorecardsGrid>
```

---

### 3. Tooltip
Componente para mostrar información adicional al hacer hover.

**Props:**
- `content` (string | ReactNode): Contenido del tooltip
- `children`: Elemento que activará el tooltip
- `position` (opcional): Posición - `'top' | 'bottom' | 'left' | 'right'` (default: 'top')
- `delay` (opcional): Delay en ms antes de mostrar (default: 200)

**Ejemplo:**
```tsx
import { Tooltip } from '@/components/common';

<Tooltip content="Información adicional sobre este elemento" position="top">
  <button>Hover me</button>
</Tooltip>
```

---

### 4. Loading
Componente de carga/spinner con múltiples tamaños y modos.

**Props:**
- `size` (opcional): Tamaño - `'small' | 'medium' | 'large'` (default: 'medium')
- `message` (opcional): Mensaje de texto debajo del spinner
- `fullScreen` (opcional): Mostrar en pantalla completa (default: false)
- `overlay` (opcional): Mostrar como overlay sobre contenido (default: false)

**Ejemplo:**
```tsx
import { Loading } from '@/components/common';

// Loading básico
<Loading size="medium" message="Cargando datos..." />

// Loading de pantalla completa
<Loading fullScreen message="Procesando..." />

// Loading overlay
<div style={{ position: 'relative' }}>
  {isLoading && <Loading overlay />}
  <YourContent />
</div>
```

---

### 5. EmptyState
Componente para mostrar estados vacíos de forma amigable.

**Props:**
- `title` (string): Título del estado vacío
- `icon` (opcional): Ícono de Material Icons (usa ícono por defecto según variant)
- `description` (opcional): Descripción adicional
- `action` (opcional): Objeto con `{ label: string, onClick: () => void }` para botón de acción
- `variant` (opcional): Variante - `'default' | 'search' | 'error'` (default: 'default')

**Ejemplo:**
```tsx
import { EmptyState } from '@/components/common';

// Estado vacío básico
<EmptyState
  title="No hay datos disponibles"
  description="No se encontraron registros en este momento"
/>

// Con acción
<EmptyState
  variant="search"
  title="No se encontraron resultados"
  description="Intenta con otros términos de búsqueda"
  action={{
    label: "Limpiar búsqueda",
    onClick: () => clearSearch()
  }}
/>

// Estado de error
<EmptyState
  variant="error"
  title="Error al cargar datos"
  description="No se pudieron cargar los datos. Intenta nuevamente."
  action={{
    label: "Reintentar",
    onClick: () => retry()
  }}
/>
```

---

## Paleta de Colores

Los componentes utilizan la siguiente paleta de colores:

- **Blue** (`#3b82f6`): Para métricas generales, ventas
- **Green** (`#10b981`): Para éxito, completados, activos
- **Purple** (`#8b5cf6`): Para análisis, reportes
- **Orange** (`#f97316`): Para alertas, pendientes
- **Red** (`#ef4444`): Para errores, cancelados, deuda
- **Yellow** (`#f59e0b`): Para advertencias, en proceso
- **Indigo** (`#6366f1`): Para información, usuarios
- **Pink** (`#ec4899`): Para métricas especiales

---

## Mejores Prácticas

1. **Scorecards**: Usa colores consistentes para el mismo tipo de métrica en toda la aplicación
2. **Tooltips**: Mantén el contenido conciso y útil
3. **Loading**: Usa fullScreen solo para operaciones críticas que bloqueen toda la UI
4. **EmptyState**: Siempre proporciona una acción cuando sea posible
5. **Animaciones**: Los componentes ya tienen animaciones integradas, no las dupliques

---

## Estructura de Archivos

```
components/common/
├── Scorecard.tsx
├── ScorecardsGrid.tsx
├── Tooltip.tsx
├── Loading.tsx
├── EmptyState.tsx
├── index.ts              # Exports centralizados
└── README.md            # Esta documentación
```

---

## Importación

Todos los componentes se exportan desde el index para fácil importación:

```tsx
// Importación individual
import { Scorecard, Tooltip, Loading } from '@/components/common';

// Importación de tipos
import type { ScorecardProps, TooltipProps } from '@/components/common';
```
