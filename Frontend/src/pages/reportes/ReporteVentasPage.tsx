import { useState, useEffect, useCallback } from 'react';
import reportesService  from '../../services/reportesService';
import type { VentasReportData } from '../../services/reportesService';
import './ReporteVentasPage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

const ReporteVentasPage = () => {
  const [reportData, setReportData] = useState<VentasReportData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');
  const [groupBy, setGroupBy] = useState<'cliente' | 'vendedor' | 'periodo'>('cliente');

  // Set default dates (last 3 months)
  useEffect(() => {
    const today = new Date();
    const threeMonthsAgo = new Date(today);
    threeMonthsAgo.setMonth(today.getMonth() - 3);

    setFechaHasta(today.toISOString().split('T')[0]);
    setFechaDesde(threeMonthsAgo.toISOString().split('T')[0]);
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await reportesService.getReporteVentas({ fechaDesde, fechaHasta, groupBy });
      setReportData(response);
    } catch (err: any) {
      setError('Error al cargar el reporte: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  }, [fechaDesde, fechaHasta, groupBy]);

  useEffect(() => {
    if (fechaDesde && fechaHasta) {
      loadReport();
    }
  }, [loadReport, fechaDesde, fechaHasta]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('es-AR').format(value);
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (fechaDesde) params.append('fechaDesde', fechaDesde);
    if (fechaHasta) params.append('fechaHasta', fechaHasta);
    if (groupBy) params.append('groupBy', groupBy);

    const url = `${API_URL}/reportes/ventas/export?${params.toString()}`;

    // Create a temporary link to trigger download
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reporte_Ventas_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="reporte-ventas-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Reporte de Ventas</h1>
          <p className="sp-info">
            Origen de datos: <strong>SP_ReporteVentas</strong>
          </p>
        </div>
        <button className="btn btn-export" onClick={handleExport}>
          Exportar
        </button>
      </div>

      <div className="filters-section">
        <div className="filters-grid">
          <div className="filter-item">
            <label>Fecha Desde:</label>
            <input
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="input-date"
            />
          </div>

          <div className="filter-item">
            <label>Fecha Hasta:</label>
            <input
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="input-date"
            />
          </div>

          <div className="filter-item">
            <label>Agrupar por:</label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as 'cliente' | 'vendedor' | 'periodo')}
              className="input-select"
            >
              <option value="cliente">Cliente</option>
              <option value="vendedor">Vendedor</option>
              <option value="periodo">Período</option>
            </select>
          </div>

          <div className="filter-item filter-actions">
            <button className="btn btn-primary" onClick={loadReport}>
              Generar Reporte
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Generando reporte...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && reportData.length === 0 && (
        <div className="empty-state">
          <p>No hay datos para el período seleccionado</p>
          <p className="empty-subtitle">Ajusta los filtros y genera el reporte nuevamente</p>
        </div>
      )}

      {!loading && !error && reportData.length > 0 && (
        <div className="report-content">
          <div className="report-summary">
            <div className="summary-card">
              <span className="summary-label">Total Ventas</span>
              <span className="summary-value">
                {formatCurrency(reportData.reduce((sum, item) => sum + item.totalVentas, 0))}
              </span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Total Pedidos</span>
              <span className="summary-value">
                {formatNumber(reportData.reduce((sum, item) => sum + item.cantidadPedidos, 0))}
              </span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Ticket Promedio</span>
              <span className="summary-value">
                {formatCurrency(
                  reportData.reduce((sum, item) => sum + item.totalVentas, 0) /
                  reportData.reduce((sum, item) => sum + item.cantidadPedidos, 0)
                )}
              </span>
            </div>
          </div>

          <div className="report-table-container">
            <table className="report-table">
              <thead>
                <tr>
                  {groupBy === 'cliente' && (
                    <>
                      <th>Código Cliente</th>
                      <th>Cliente</th>
                    </>
                  )}
                  {groupBy === 'vendedor' && (
                    <>
                      <th>Código Vendedor</th>
                      <th>Vendedor</th>
                    </>
                  )}
                  {groupBy === 'periodo' && <th>Período</th>}
                  <th className="text-right">Total Ventas</th>
                  <th className="text-right">Cantidad Pedidos</th>
                  <th className="text-right">Ticket Promedio</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((item, index) => (
                  <tr key={index}>
                    {groupBy === 'cliente' && (
                      <>
                        <td>{item.codCliente}</td>
                        <td>{item.nombreCliente}</td>
                      </>
                    )}
                    {groupBy === 'vendedor' && (
                      <>
                        <td>{item.codVendedor}</td>
                        <td>{item.nombreVendedor}</td>
                      </>
                    )}
                    {groupBy === 'periodo' && <td>{item.periodo}</td>}
                    <td className="text-right">{formatCurrency(item.totalVentas)}</td>
                    <td className="text-right">{formatNumber(item.cantidadPedidos)}</td>
                    <td className="text-right">{formatCurrency(item.ticketPromedio)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReporteVentasPage;
