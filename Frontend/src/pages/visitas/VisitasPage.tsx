import { useState, useEffect, useCallback } from 'react';
import type { Visita, VisitaFilterDto, VisitaStats } from '../../types/operaciones';
import visitaService from '../../services/visitaService';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './VisitasPage.css';

const VisitasPage = () => {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<VisitaFilterDto>({ pageNumber: 1, pageSize: 20 });
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState<VisitaStats>({
    totalVisitas: 0,
    conPedido: 0,
    conCobranza: 0,
    importePedidos: 0,
    importeCobrado: 0
  });

  const loadVisitas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await visitaService.getFiltered(filters);
      setVisitas(response.data);
      setTotalPages(response.totalPages);
      setTotalRecords(response.totalCount);
      setStats(response.stats);
    } catch (err: any) {
      setError('Error al cargar visitas: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadVisitas();
  }, [loadVisitas]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    }).format(value);
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('es-GT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const applyFilters = () => {
    setFilters({ ...filters, pageNumber: 1 });
    loadVisitas();
  };

  const clearFilters = () => {
    setFilters({ pageNumber: 1, pageSize: 20 });
  };

  const exportToExcel = () => {
    // Convert data to CSV format
    const headers = [
      'Fecha/Hora',
      'Cliente',
      'Vendedor',
      'Sucursal',
      'Tomó Pedido',
      'Tomó Cobranza',
      'Importe Pedido',
      'Importe Cobrado',
      'Nro Recibo',
      'Observaciones'
    ];

    const rows = visitas.map(v => [
      formatDateTime(v.fechaHora),
      `${v.codCliente} - ${v.nombreCliente}`,
      `${v.codVendedor} - ${v.nombreVendedor}`,
      v.sucursal || '',
      v.tomoPedido ? 'Sí' : 'No',
      v.tomoCobranza ? 'Sí' : 'No',
      v.importePedido.toFixed(2),
      v.importeCobrado.toFixed(2),
      v.nroReciboCobrado || '',
      v.observaciones || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `visitas_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="visitas-page">
      <div className="visitas-header">
        <div>
          <h1>Visitas</h1>
          <p className="visitas-subtitle">{totalRecords} visitas encontradas</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-export" onClick={exportToExcel}>
            <span className="material-icons-outlined">file_download</span> Exportar a Excel
          </button>
          <button className="btn btn-filter" onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? <><span className="material-icons-outlined">close</span> Ocultar Filtros</> : <><span className="material-icons-outlined">tune</span> Filtros</>}
          </button>
        </div>
      </div>

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Total Visitas"
          value={stats.totalVisitas}
          icon="place"
          color="blue"
          subtitle="registros"
        />
        <Scorecard
          label="Con Pedido"
          value={stats.conPedido}
          icon="shopping_cart"
          color="green"
          subtitle="visitas"
        />
        <Scorecard
          label="Con Cobranza"
          value={stats.conCobranza}
          icon="payments"
          color="orange"
          subtitle="visitas"
        />
        <Scorecard
          label="Importe Pedidos"
          value={formatCurrency(stats.importePedidos)}
          icon="attach_money"
          color="purple"
          subtitle="total pedidos"
        />
        <Scorecard
          label="Importe Cobrado"
          value={formatCurrency(stats.importeCobrado)}
          icon="account_balance_wallet"
          color="red"
          subtitle="total cobrado"
        />
      </ScorecardsGrid>

      {showFilters && (
        <div className="filters-panel">
          <div className="filters-grid">
            <div className="filter-group">
              <label>Código Cliente</label>
              <input
                type="text"
                placeholder="Ej: CLI001"
                value={filters.codCliente || ''}
                onChange={(e) => setFilters({ ...filters, codCliente: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Código Vendedor</label>
              <input
                type="text"
                placeholder="Ej: VEN001"
                value={filters.codVendedor || ''}
                onChange={(e) => setFilters({ ...filters, codVendedor: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Fecha Desde</label>
              <input
                type="date"
                value={filters.fechaDesde || ''}
                onChange={(e) => setFilters({ ...filters, fechaDesde: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Fecha Hasta</label>
              <input
                type="date"
                value={filters.fechaHasta || ''}
                onChange={(e) => setFilters({ ...filters, fechaHasta: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Tomó Pedido</label>
              <select
                value={filters.tomoPedido === undefined ? 'todos' : filters.tomoPedido ? 'si' : 'no'}
                onChange={(e) => setFilters({
                  ...filters,
                  tomoPedido: e.target.value === 'todos' ? undefined : e.target.value === 'si'
                })}
              >
                <option value="todos">Todos</option>
                <option value="si">Sí</option>
                <option value="no">No</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Tomó Cobranza</label>
              <select
                value={filters.tomoCobranza === undefined ? 'todos' : filters.tomoCobranza ? 'si' : 'no'}
                onChange={(e) => setFilters({
                  ...filters,
                  tomoCobranza: e.target.value === 'todos' ? undefined : e.target.value === 'si'
                })}
              >
                <option value="todos">Todos</option>
                <option value="si">Sí</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>
          <div className="filters-actions">
            <button className="btn btn-secondary" onClick={clearFilters}>
              <span className="material-icons-outlined">clear</span> Limpiar Filtros
            </button>
            <button className="btn btn-primary" onClick={applyFilters}>
              <span className="material-icons-outlined">search</span> Buscar
            </button>
          </div>
        </div>
      )}

      {loading && <div className="loading">Cargando visitas...</div>}
      {error && <div className="error-message">{error}</div>}

      {!loading && !error && (
        <>
          <div className="visitas-table-container">
            <table className="visitas-table">
              <thead>
                <tr>
                  <th>Fecha/Hora</th>
                  <th>Cliente</th>
                  <th>Vendedor</th>
                  <th>Sucursal</th>
                  <th className="text-center">Tomó Pedido</th>
                  <th className="text-center">Tomó Cobranza</th>
                  <th className="text-right">Importe Pedido</th>
                  <th className="text-right">Importe Cobrado</th>
                  <th>Nro Recibo</th>
                  <th>Observaciones</th>
                </tr>
              </thead>
              <tbody>
                {visitas.map((visita, index) => (
                  <tr key={`${visita.codInstalacion}-${visita.codCliente}-${index}`}>
                    <td className="fecha-cell">{formatDateTime(visita.fechaHora)}</td>
                    <td>
                      <div className="entity-cell">
                        <span className="entity-code">{visita.codCliente}</span>
                        <span className="entity-name">{visita.nombreCliente}</span>
                      </div>
                    </td>
                    <td>
                      <div className="entity-cell">
                        <span className="entity-code">{visita.codVendedor}</span>
                        <span className="entity-name">{visita.nombreVendedor}</span>
                      </div>
                    </td>
                    <td>{visita.sucursal || '-'}</td>
                    <td className="text-center">
                      {visita.tomoPedido ? (
                        <span className="badge badge-success">Sí</span>
                      ) : (
                        <span className="badge badge-gray">No</span>
                      )}
                    </td>
                    <td className="text-center">
                      {visita.tomoCobranza ? (
                        <span className="badge badge-success">Sí</span>
                      ) : (
                        <span className="badge badge-gray">No</span>
                      )}
                    </td>
                    <td className="text-right amount">{formatCurrency(visita.importePedido || 0)}</td>
                    <td className="text-right amount">{formatCurrency(visita.importeCobrado || 0)}</td>
                    <td>{visita.nroReciboCobrado || '-'}</td>
                    <td>
                      <div className="observaciones-cell" title={visita.observaciones || ''}>
                        {visita.observaciones || '-'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {visitas.length === 0 && (
            <div className="empty-state">
              <span className="material-icons-outlined">inbox</span>
              <p>No se encontraron visitas</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                onClick={() => setFilters({...filters, pageNumber: Math.max(1, (filters.pageNumber || 1) - 1)})}
                disabled={(filters.pageNumber || 1) === 1}
              >
                <span className="material-icons-outlined">chevron_left</span> Anterior
              </button>
              <span className="pagination-info">
                Página {filters.pageNumber} de {totalPages}
              </span>
              <button
                className="btn btn-secondary"
                onClick={() => setFilters({...filters, pageNumber: (filters.pageNumber || 1) + 1})}
                disabled={(filters.pageNumber || 1) >= totalPages}
              >
                Siguiente <span className="material-icons-outlined">chevron_right</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VisitasPage;
