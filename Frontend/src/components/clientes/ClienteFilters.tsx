import { useState, useEffect, useRef, memo } from 'react';
import type { ClienteFilterDto } from '../../types';
import vendedorService, { type Vendedor } from '../../services/vendedorService';
import './ClienteFilters.css';

interface ClienteFiltersProps {
  onFilterChange: (filters: Partial<ClienteFilterDto>) => void;
  busquedaValue: string;
  onBusquedaChange: (value: string) => void;
}

const ClienteFilters = ({ onFilterChange, busquedaValue, onBusquedaChange }: ClienteFiltersProps) => {
  const [codVendedor, setCodVendedor] = useState('');
  const [zona, setZona] = useState('');
  const [estado, setEstado] = useState(''); // 'activo', 'inactivo', ''
  const [tieneEmail, setTieneEmail] = useState(''); // 'si', 'no', ''
  const [tieneTelefono, setTieneTelefono] = useState(''); // 'si', 'no', ''
  const [mostrarFiltrosAvanzados, setMostrarFiltrosAvanzados] = useState(false);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);

  const onFilterChangeRef = useRef(onFilterChange);
  const busquedaInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onFilterChangeRef.current = onFilterChange;
  }, [onFilterChange]);

  useEffect(() => {
    const loadVendedores = async () => {
      try {
        const data = await vendedorService.getAll();
        setVendedores(data);
      } catch (err) {
        console.error('Error loading vendedores:', err);
      }
    };
    loadVendedores();
  }, []);

  // Aplicar filtros del backend solo cuando se solicita explícitamente
  const aplicarFiltros = () => {
    const filters: any = {
      codVendedor: codVendedor || undefined,
      _clientFilters: undefined,
    };

    // Agregar metadatos de filtros avanzados para filtrado client-side
    const clientFilters: any = {};

    // Incluir la búsqueda en los filtros cuando se aplica
    if (busquedaValue && busquedaValue.trim() !== '') {
      clientFilters.busqueda = busquedaValue;
    }
    if (zona) {
      clientFilters.zona = zona;
    }
    if (estado) {
      clientFilters.estado = estado;
    }
    if (tieneEmail) {
      clientFilters.tieneEmail = tieneEmail;
    }
    if (tieneTelefono) {
      clientFilters.tieneTelefono = tieneTelefono;
    }

    // Solo agregar _clientFilters si hay algún filtro activo
    if (Object.keys(clientFilters).length > 0) {
      filters._clientFilters = clientFilters;
    }

    onFilterChangeRef.current(filters);
  };

  // Manejar Enter en el campo de búsqueda
  const handleBusquedaKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      aplicarFiltros();
    }
  };

  const handleReset = () => {
    onBusquedaChange('');
    setCodVendedor('');
    setZona('');
    setEstado('');
    setTieneEmail('');
    setTieneTelefono('');

    // Aplicar los filtros vacíos para limpiar la vista
    onFilterChangeRef.current({
      codVendedor: undefined,
      _clientFilters: undefined,
    });
  };

  return (
    <div className="cliente-filters">
      <div className="filter-group filter-group-busqueda">
        <label htmlFor="busqueda">
          <span className="material-icons-outlined">search</span>
          Buscar:
        </label>
        <input
          ref={busquedaInputRef}
          type="text"
          id="busqueda"
          value={busquedaValue}
          onChange={(e) => onBusquedaChange(e.target.value)}
          onKeyDown={handleBusquedaKeyDown}
          placeholder="Buscar por código o nombre... (presiona Enter)"
        />
      </div>

      <div className="filter-group">
        <label htmlFor="codVendedor">Vendedor:</label>
        <select
          id="codVendedor"
          value={codVendedor}
          onChange={(e) => setCodVendedor(e.target.value)}
        >
          <option value="">Todos los vendedores</option>
          {vendedores.map((vendedor) => (
            <option key={vendedor.codVendedor} value={vendedor.codVendedor}>
              {vendedor.nombre} ({vendedor.codVendedor})
            </option>
          ))}
        </select>
      </div>

      {/* Toggle para filtros avanzados */}
      <div className="filter-group">
        <button
          type="button"
          className="btn-toggle-advanced"
          onClick={() => setMostrarFiltrosAvanzados(!mostrarFiltrosAvanzados)}
        >
          <span className="material-icons-outlined">
            {mostrarFiltrosAvanzados ? 'expand_less' : 'expand_more'}
          </span>
          Filtros Avanzados
        </button>
      </div>

      <div className="filter-actions">
        <button type="button" className="btn btn-primary" onClick={aplicarFiltros}>
          <span className="material-icons-outlined">search</span>
          Aplicar Filtros
        </button>
        {busquedaValue || codVendedor || zona || estado || tieneEmail || tieneTelefono ? (
          <button type="button" className="btn-reset" onClick={handleReset}>
            <span className="material-icons-outlined">clear</span>
            Limpiar Filtros
          </button>
        ) : null}
      </div>

      {/* Filtros avanzados */}
      {mostrarFiltrosAvanzados && (
        <div className="advanced-filters">
          <div className="filter-group">
            <label htmlFor="zona">Zona:</label>
            <input
              type="text"
              id="zona"
              value={zona}
              onChange={(e) => setZona(e.target.value)}
              placeholder="Buscar por zona..."
            />
          </div>

          <div className="filter-group">
            <label htmlFor="estado">Estado:</label>
            <select
              id="estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="activo">Activos</option>
              <option value="inactivo">Inactivos</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="tieneEmail">Email:</label>
            <select
              id="tieneEmail"
              value={tieneEmail}
              onChange={(e) => setTieneEmail(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="si">Con Email</option>
              <option value="no">Sin Email</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="tieneTelefono">Teléfono:</label>
            <select
              id="tieneTelefono"
              value={tieneTelefono}
              onChange={(e) => setTieneTelefono(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="si">Con Teléfono</option>
              <option value="no">Sin Teléfono</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

// Memoizar el componente para evitar re-renders innecesarios que causan pérdida de foco
// Solo re-renderizar si busquedaValue cambia (las funciones son estables gracias a useCallback)
export default memo(ClienteFilters, (prevProps, nextProps) => {
  return (
    prevProps.busquedaValue === nextProps.busquedaValue &&
    prevProps.onFilterChange === nextProps.onFilterChange &&
    prevProps.onBusquedaChange === nextProps.onBusquedaChange
  );
});
