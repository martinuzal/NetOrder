import { useState } from 'react';
import type { VisitaFilterDto } from '../../types';
import './VisitasFilters.css';

interface VisitasFiltersProps {
  onFilterChange: (filters: Partial<VisitaFilterDto>) => void;
}

const VisitasFilters = ({ onFilterChange }: VisitasFiltersProps) => {
  const [cliente, setCliente] = useState('');
  const [vendedor, setVendedor] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [tomoPedido, setTomoPedido] = useState(false);
  const [tomoCobranza, setTomoCobranza] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      codCliente: cliente || undefined,
      codVendedor: vendedor || undefined,
      fechaDesde: fechaDesde || undefined,
      fechaHasta: fechaHasta || undefined,
      tomoPedido: tomoPedido || undefined,
      tomoCobranza: tomoCobranza || undefined,
    });
  };

  const handleReset = () => {
    setCliente('');
    setVendedor('');
    setFechaDesde('');
    setFechaHasta('');
    setTomoPedido(false);
    setTomoCobranza(false);
    onFilterChange({
      codCliente: undefined,
      codVendedor: undefined,
      fechaDesde: undefined,
      fechaHasta: undefined,
      tomoPedido: undefined,
      tomoCobranza: undefined,
    });
  };

  return (
    <form className="visitas-filters" onSubmit={handleSubmit}>
      <div className="filter-group">
        <label htmlFor="cliente">Cliente:</label>
        <input
          type="text"
          id="cliente"
          value={cliente}
          onChange={(e) => setCliente(e.target.value)}
          placeholder="Buscar por cliente..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="vendedor">Vendedor:</label>
        <input
          type="text"
          id="vendedor"
          value={vendedor}
          onChange={(e) => setVendedor(e.target.value)}
          placeholder="Buscar por vendedor..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="fechaDesde">Fecha Desde:</label>
        <input
          type="date"
          id="fechaDesde"
          value={fechaDesde}
          onChange={(e) => setFechaDesde(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="fechaHasta">Fecha Hasta:</label>
        <input
          type="date"
          id="fechaHasta"
          value={fechaHasta}
          onChange={(e) => setFechaHasta(e.target.value)}
        />
      </div>

      <div className="filter-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={tomoPedido}
            onChange={(e) => setTomoPedido(e.target.checked)}
          />
          <span>Tomo Pedido</span>
        </label>
      </div>

      <div className="filter-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={tomoCobranza}
            onChange={(e) => setTomoCobranza(e.target.checked)}
          />
          <span>Tomo Cobranza</span>
        </label>
      </div>

      <div className="filter-actions">
        <button type="submit" className="btn-filter">
          Buscar
        </button>
        <button type="button" className="btn-reset" onClick={handleReset}>
          Limpiar
        </button>
      </div>
    </form>
  );
};

export default VisitasFilters;
