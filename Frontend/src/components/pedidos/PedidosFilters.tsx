import { useState } from 'react';
import type { PedidoFilterDto } from '../../types/pedido';
import './PedidosFilters.css';

interface PedidosFiltersProps {
  onFilterChange: (filters: Partial<PedidoFilterDto>) => void;
}

const PedidosFilters = ({ onFilterChange }: PedidosFiltersProps) => {
  const [codCliente, setCodCliente] = useState('');
  const [codVendedor, setCodVendedor] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [numeroOC, setNumeroOC] = useState('');
  const [tipoPedido, setTipoPedido] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      codCliente: codCliente || undefined,
      codVendedor: codVendedor || undefined,
      fechaDesde: fechaDesde || undefined,
      fechaHasta: fechaHasta || undefined,
      numeroOC: numeroOC || undefined,
      tipoPedido: tipoPedido || undefined,
    });
  };

  const handleReset = () => {
    setCodCliente('');
    setCodVendedor('');
    setFechaDesde('');
    setFechaHasta('');
    setNumeroOC('');
    setTipoPedido('');
    onFilterChange({
      codCliente: undefined,
      codVendedor: undefined,
      fechaDesde: undefined,
      fechaHasta: undefined,
      numeroOC: undefined,
      tipoPedido: undefined,
    });
  };

  return (
    <form className="pedidos-filters" onSubmit={handleSubmit}>
      <div className="filter-group">
        <label htmlFor="codCliente">Cliente:</label>
        <input
          type="text"
          id="codCliente"
          value={codCliente}
          onChange={(e) => setCodCliente(e.target.value)}
          placeholder="Buscar por cliente..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="codVendedor">Vendedor:</label>
        <input
          type="text"
          id="codVendedor"
          value={codVendedor}
          onChange={(e) => setCodVendedor(e.target.value)}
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

      <div className="filter-group">
        <label htmlFor="numeroOC">Número OC:</label>
        <input
          type="text"
          id="numeroOC"
          value={numeroOC}
          onChange={(e) => setNumeroOC(e.target.value)}
          placeholder="Buscar por OC..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="tipoPedido">Tipo Pedido:</label>
        <input
          type="text"
          id="tipoPedido"
          value={tipoPedido}
          onChange={(e) => setTipoPedido(e.target.value)}
          placeholder="Buscar por tipo..."
        />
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

export default PedidosFilters;
