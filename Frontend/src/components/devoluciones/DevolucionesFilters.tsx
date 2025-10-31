import { useState } from 'react';
import type { DevolucionFilterDto } from '../../types';
import '../clientes/ClienteFilters.css';

interface DevolucionesFiltersProps {
  onFilterChange: (filters: Partial<DevolucionFilterDto>) => void;
}

const DevolucionesFilters = ({ onFilterChange }: DevolucionesFiltersProps) => {
  const [codCliente, setCodCliente] = useState('');
  const [codVendedor, setCodVendedor] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [nroFactura, setNroFactura] = useState('');
  const [origen, setOrigen] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      codCliente: codCliente || undefined,
      codVendedor: codVendedor || undefined,
      fechaDesde: fechaDesde || undefined,
      fechaHasta: fechaHasta || undefined,
      nroFactura: nroFactura || undefined,
      origen: origen || undefined,
    });
  };

  const handleReset = () => {
    setCodCliente('');
    setCodVendedor('');
    setFechaDesde('');
    setFechaHasta('');
    setNroFactura('');
    setOrigen('');
    onFilterChange({
      codCliente: undefined,
      codVendedor: undefined,
      fechaDesde: undefined,
      fechaHasta: undefined,
      nroFactura: undefined,
      origen: undefined,
    });
  };

  return (
    <form className="cliente-filters" onSubmit={handleSubmit}>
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
        <label htmlFor="nroFactura">Nro Factura:</label>
        <input
          type="text"
          id="nroFactura"
          value={nroFactura}
          onChange={(e) => setNroFactura(e.target.value)}
          placeholder="Buscar por factura..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="origen">Origen:</label>
        <input
          type="text"
          id="origen"
          value={origen}
          onChange={(e) => setOrigen(e.target.value)}
          placeholder="Buscar por origen..."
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

export default DevolucionesFilters;
