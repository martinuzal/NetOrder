import { useState, useEffect, useCallback } from 'react';
import type { Cobranza, CobranzaFilterDto, CobranzaStats } from '../../types/operaciones';
import cobranzaService from '../../services/cobranzaService';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './CobranzasPage.css';

const CobranzasPage = () => {
  const [cobranzas, setCobranzas] = useState<Cobranza[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<CobranzaFilterDto>({ pageNumber: 1, pageSize: 20 });
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState<CobranzaStats>({
    totalCobranzas: 0,
    totalCobrado: 0,
    totalEfectivo: 0,
    totalCheques: 0,
    totalOtros: 0
  });

  const loadCobranzas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await cobranzaService.getFiltered(filters);
      setCobranzas(response.data);
      setTotalPages(response.totalPages);
      setTotalRecords(response.totalCount);
      setStats(response.stats);
    } catch (err: any) {
      setError('Error al cargar cobranzas: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadCobranzas();
  }, [loadCobranzas]);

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
    loadCobranzas();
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
      'Nro Recibo',
      'Efectivo',
      'Cheque',
      'Ch. Diferido',
      'Otros',
      'Total Cobrado',
      'Estado'
    ];

    const rows = cobranzas.map(c => [
      formatDateTime(c.fechaHora),
      `${c.codCliente} - ${c.nombreCliente}`,
      `${c.codVendedor} - ${c.nombreVendedor}`,
      c.nroRecibo || '',
      c.cobradoEfectivo.toFixed(2),
      c.cobradoCheque.toFixed(2),
      c.cobradoChequeDiferido.toFixed(2),
      c.cobradoOtros.toFixed(2),
      c.totalCobrado.toFixed(2),
      c.exported ? 'Exportado' : 'Pendiente'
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
    link.setAttribute('download', `cobranzas_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="cobranzas-page">
      <div className="cobranzas-header">
        <div>
          <h1>Cobranzas</h1>
          <p className="cobranzas-subtitle">{totalRecords} cobranzas encontradas</p>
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
          label="Total Cobranzas"
          value={stats.totalCobranzas}
          icon="payments"
          color="blue"
          subtitle="registros"
        />
        <Scorecard
          label="Total Cobrado"
          value={formatCurrency(stats.totalCobrado)}
          icon="attach_money"
          color="green"
          subtitle="en total"
        />
        <Scorecard
          label="Cobrado en Efectivo"
          value={formatCurrency(stats.totalEfectivo)}
          icon="money"
          color="orange"
          subtitle="efectivo"
        />
        <Scorecard
          label="Cobrado en Cheques"
          value={formatCurrency(stats.totalCheques)}
          icon="receipt"
          color="purple"
          subtitle="cheques"
        />
        <Scorecard
          label="Otros Medios"
          value={formatCurrency(stats.totalOtros)}
          icon="credit_card"
          color="red"
          subtitle="otros pagos"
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
              <label>Nro Recibo</label>
              <input
                type="text"
                placeholder="Número de recibo"
                value={filters.nroRecibo || ''}
                onChange={(e) => setFilters({ ...filters, nroRecibo: e.target.value || undefined })}
              />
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

      {loading && <div className="loading">Cargando cobranzas...</div>}
      {error && <div className="error-message">{error}</div>}

      {!loading && !error && (
        <>
          <div className="cobranzas-table-container">
            <table className="cobranzas-table">
              <thead>
                <tr>
                  <th>Fecha/Hora</th>
                  <th>Cliente</th>
                  <th>Vendedor</th>
                  <th>Nro Recibo</th>
                  <th className="text-right">Efectivo</th>
                  <th className="text-right">Cheque</th>
                  <th className="text-right">Ch. Diferido</th>
                  <th className="text-right">Otros</th>
                  <th className="text-right">Total Cobrado</th>
                  <th className="text-center">Estado</th>
                </tr>
              </thead>
              <tbody>
                {cobranzas.map((cobranza, index) => (
                  <tr key={`${cobranza.codInstalacion}-${cobranza.codCliente}-${index}`}>
                    <td className="fecha-cell">{formatDateTime(cobranza.fechaHora)}</td>
                    <td>
                      <div className="entity-cell">
                        <span className="entity-code">{cobranza.codCliente}</span>
                        <span className="entity-name">{cobranza.nombreCliente}</span>
                      </div>
                    </td>
                    <td>
                      <div className="entity-cell">
                        <span className="entity-code">{cobranza.codVendedor}</span>
                        <span className="entity-name">{cobranza.nombreVendedor}</span>
                      </div>
                    </td>
                    <td>{cobranza.nroRecibo || '-'}</td>
                    <td className="text-right amount">{formatCurrency(cobranza.cobradoEfectivo || 0)}</td>
                    <td className="text-right amount">{formatCurrency(cobranza.cobradoCheque || 0)}</td>
                    <td className="text-right amount">{formatCurrency(cobranza.cobradoChequeDiferido || 0)}</td>
                    <td className="text-right amount">{formatCurrency(cobranza.cobradoOtros || 0)}</td>
                    <td className="text-right total-amount">{formatCurrency(cobranza.totalCobrado || 0)}</td>
                    <td className="text-center">
                      {cobranza.exported ? (
                        <span className="badge badge-success">Exportado</span>
                      ) : (
                        <span className="badge badge-pending">Pendiente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {cobranzas.length === 0 && (
            <div className="empty-state">
              <span className="material-icons-outlined">inbox</span>
              <p>No se encontraron cobranzas</p>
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

export default CobranzasPage;
