import { useState, useEffect } from 'react';
import type { Visita, VisitaFilterDto } from '../../types';
import visitaService from '../../services/visitaService';
import VisitasFilters from './VisitasFilters';
import './VisitasList.css';

const VisitasList = () => {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState<VisitaFilterDto>({
    pageNumber: 1,
    pageSize: 10,
  });

  const loadVisitas = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await visitaService.getFiltered(filters);
      setVisitas(response.data);
      setTotalCount(response.totalCount);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError('Error al cargar las visitas');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVisitas();
  }, [filters]);

  const handleFilterChange = (newFilters: Partial<VisitaFilterDto>) => {
    setFilters({ ...filters, ...newFilters, pageNumber: 1 });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({ ...filters, pageNumber: newPage });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
    }).format(value);
  };

  if (loading) return <div className="loading">Cargando...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="visitas-list">
      <VisitasFilters onFilterChange={handleFilterChange} />

      <div className="table-container">
        <table className="visitas-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Vendedor</th>
              <th>Fecha/Hora</th>
              <th>Tomo Pedido</th>
              <th>Tomo Cobranza</th>
              <th>Importe Pedido</th>
              <th>Importe Cobrado</th>
              <th>Nro Recibo</th>
              <th>Observaciones</th>
            </tr>
          </thead>
          <tbody>
            {visitas.map((visita, index) => (
              <tr key={`${visita.codInstalacion}-${visita.codCliente}-${index}`}>
                <td>
                  <div className="cell-content">
                    <div className="cell-main">{visita.nombreCliente}</div>
                    <div className="cell-sub">{visita.codCliente}</div>
                  </div>
                </td>
                <td>
                  <div className="cell-content">
                    <div className="cell-main">{visita.nombreVendedor}</div>
                    <div className="cell-sub">{visita.codVendedor}</div>
                  </div>
                </td>
                <td>{formatDate(visita.fechaHora)}</td>
                <td>
                  <span className={`badge ${visita.tomoPedido ? 'badge-success' : 'badge-neutral'}`}>
                    {visita.tomoPedido ? 'Si' : 'No'}
                  </span>
                </td>
                <td>
                  <span className={`badge ${visita.tomoCobranza ? 'badge-success' : 'badge-neutral'}`}>
                    {visita.tomoCobranza ? 'Si' : 'No'}
                  </span>
                </td>
                <td className="text-right">
                  {visita.importePedido > 0 ? formatCurrency(visita.importePedido) : '-'}
                </td>
                <td className="text-right">
                  {visita.importeCobrado > 0 ? formatCurrency(visita.importeCobrado) : '-'}
                </td>
                <td>{visita.nroReciboCobrado || '-'}</td>
                <td className="observaciones">{visita.observaciones || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <div className="pagination-info">
          Mostrando {visitas.length} de {totalCount} visitas
        </div>
        <div className="pagination-controls">
          <button
            disabled={filters.pageNumber === 1}
            onClick={() => handlePageChange(filters.pageNumber! - 1)}
          >
            Anterior
          </button>
          <span>
            Pagina {filters.pageNumber} de {totalPages}
          </span>
          <button
            disabled={filters.pageNumber === totalPages}
            onClick={() => handlePageChange(filters.pageNumber! + 1)}
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
};

export default VisitasList;
