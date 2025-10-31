import { useState, useEffect } from 'react';
import type { ProductoFilterDto, Laboratorio } from '../../types';
import laboratorioService from '../../services/laboratorioService';
import '../clientes/ClienteFilters.css';

interface ProductoFiltersProps {
  onFilterChange: (filters: Partial<ProductoFilterDto>) => void;
}

const ProductoFilters = ({ onFilterChange }: ProductoFiltersProps) => {
  const [codProducto, setCodProducto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [codLaboratorio, setCodLaboratorio] = useState('');
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const labsData = await laboratorioService.getAll();
        setLaboratorios(labsData);
      } catch (err) {
        console.error('Error loading filter data:', err);
      }
    };
    loadData();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({
      codProducto: codProducto || undefined,
      descripcion: descripcion || undefined,
      codLaboratorio: codLaboratorio || undefined,
    });
  };

  const handleReset = () => {
    setCodProducto('');
    setDescripcion('');
    setCodLaboratorio('');
    onFilterChange({
      codProducto: undefined,
      descripcion: undefined,
      codLaboratorio: undefined,
    });
  };

  return (
    <form className="cliente-filters" onSubmit={handleSubmit}>
      <div className="filter-group">
        <label htmlFor="codProducto">Código:</label>
        <input
          type="text"
          id="codProducto"
          value={codProducto}
          onChange={(e) => setCodProducto(e.target.value)}
          placeholder="Buscar por código..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="descripcion">Descripción:</label>
        <input
          type="text"
          id="descripcion"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Buscar por descripción..."
        />
      </div>

      <div className="filter-group">
        <label htmlFor="codLaboratorio">Laboratorio:</label>
        <select
          id="codLaboratorio"
          value={codLaboratorio}
          onChange={(e) => setCodLaboratorio(e.target.value)}
        >
          <option value="">Todos los laboratorios</option>
          {laboratorios.map((lab) => (
            <option key={lab.codLaboratorio} value={lab.codLaboratorio}>
              {lab.descripcion || lab.codLaboratorio}
            </option>
          ))}
        </select>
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

export default ProductoFilters;
