import { useState, useEffect, useCallback } from 'react';
import type { Devolucion, DevolucionFilterDto, DevolucionStats } from '../../types/devolucion';
import devolucionService from '../../services/devolucionService';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import DevolucionDetalleModal from './DevolucionDetalleModal';
import './DevolucionesPage.css';

// Página de devoluciones con scorecards y filtros - actualizada
const DevolucionesPage = () => {
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filtro por defecto: últimos 24 meses
  const getDefaultFechaDesde = () => {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() - 24);
    return fecha.toISOString().split('T')[0];
  };

  const [filters, setFilters] = useState<DevolucionFilterDto>({
    pageNumber: 1,
    pageSize: 20,
    fechaDesde: getDefaultFechaDesde()
  });
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDevolucion, setSelectedDevolucion] = useState<{ codDevolucion: number; codInstalacion: number } | null>(null);
  const [stats, setStats] = useState<DevolucionStats>({
    totalDevoluciones: 0,
    totalItems: 0,
    devolucionesVendibles: 0,
    devolucionesNoVendibles: 0,
    devolucionesExportadas: 0
  });

  const loadDevoluciones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await devolucionService.getFiltered(filters);
      setDevoluciones(response.data);
      setTotalPages(response.totalPages);
      setTotalRecords(response.totalCount);
      setStats(response.stats);
    } catch (err: any) {
      setError('Error al cargar devoluciones: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadDevoluciones();
  }, [loadDevoluciones]);

  const handlePageChange = (newPage: number) => {
    setFilters({ ...filters, pageNumber: newPage });
  };

  const handleFilterChange = (field: keyof DevolucionFilterDto, value: any) => {
    setFilters({ ...filters, [field]: value, pageNumber: 1 });
  };

  const clearFilters = () => {
    setFilters({ pageNumber: 1, pageSize: 20, fechaDesde: getDefaultFechaDesde() });
  };

  const handleExportarExcel = async () => {
    setExportando(true);
    try {
      await devolucionService.exportarExcel(filters);
    } catch (err: any) {
      setError('Error al exportar: ' + (err.message || 'Error desconocido'));
    } finally {
      setExportando(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-AR');
  };

  return (
    <div className="devoluciones-page">
      <div className="devoluciones-header">
        <div>
          <h1>Devoluciones</h1>
          <p className="devoluciones-subtitle">{stats?.totalDevoluciones || 0} devoluciones encontradas</p>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-success"
            onClick={handleExportarExcel}
            disabled={exportando || loading}
          >
            <span className="material-icons-outlined">download</span>
            {exportando ? 'Exportando...' : 'Exportar Excel'}
          </button>
          <button className="btn btn-filter" onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? <><span className="material-icons-outlined">close</span> Ocultar Filtros</> : <><span className="material-icons-outlined">tune</span> Filtros</>}
          </button>
        </div>
      </div>

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Total Devoluciones"
          value={stats?.totalDevoluciones || 0}
          icon="assignment_return"
          color="blue"
        />
        <Scorecard
          label="Total Items"
          value={stats?.totalItems || 0}
          icon="inventory_2"
          color="purple"
        />
        <Scorecard
          label="Vendibles"
          value={stats?.devolucionesVendibles || 0}
          icon="check_circle"
          color="green"
        />
        <Scorecard
          label="No Vendibles"
          value={stats?.devolucionesNoVendibles || 0}
          icon="cancel"
          color="orange"
        />
        <Scorecard
          label="Exportadas"
          value={stats?.devolucionesExportadas || 0}
          icon="cloud_upload"
          color="blue"
        />
      </ScorecardsGrid>

      {/* Filtros */}
      {showFilters && (
        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-item">
              <label>Desde</label>
              <input
                type="date"
                value={filters.fechaDesde || ''}
                onChange={(e) => handleFilterChange('fechaDesde', e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label>Hasta</label>
              <input
                type="date"
                value={filters.fechaHasta || ''}
                onChange={(e) => handleFilterChange('fechaHasta', e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label>Cliente</label>
              <input
                type="text"
                placeholder="Código de cliente"
                value={filters.codCliente || ''}
                onChange={(e) => handleFilterChange('codCliente', e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label>Vendedor</label>
              <input
                type="text"
                placeholder="Código de vendedor"
                value={filters.codVendedor || ''}
                onChange={(e) => handleFilterChange('codVendedor', e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label>Nro Factura</label>
              <input
                type="text"
                placeholder="Número de factura"
                value={filters.nroFactura || ''}
                onChange={(e) => handleFilterChange('nroFactura', e.target.value)}
              />
            </div>
            <div className="filter-item">
              <label>Origen</label>
              <input
                type="text"
                placeholder="Origen"
                value={filters.origen || ''}
                onChange={(e) => handleFilterChange('origen', e.target.value)}
              />
            </div>
          </div>
          <div className="filters-actions">
            <button className="btn btn-secondary" onClick={clearFilters}>
              <span className="material-icons-outlined">clear</span>
              Limpiar Filtros
            </button>
          </div>
        </div>
      )}

      {/* Tabla de Devoluciones */}
      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Cargando devoluciones...</div>
      ) : (
        <>
          <div className="devoluciones-grid">
            {devoluciones.map((dev) => (
              <div key={`${dev.codDevolucion}-${dev.codInstalacion}`} className="devolucion-card">
                <div className="devolucion-card-header">
                  <div className="devolucion-numero">
                    <span className="material-icons-outlined">assignment_return</span>
                    <span>#{dev.codDevolucion}</span>
                  </div>
                  {dev.exported && (
                    <span className="devolucion-badge badge-exported">
                      <span className="material-icons-outlined">cloud_done</span>
                      Exportado
                    </span>
                  )}
                  {dev.vendible ? (
                    <span className="devolucion-badge badge-vendible">
                      <span className="material-icons-outlined">check_circle</span>
                      Vendible
                    </span>
                  ) : (
                    <span className="devolucion-badge badge-no-vendible">
                      <span className="material-icons-outlined">cancel</span>
                      No Vendible
                    </span>
                  )}
                </div>

                <div className="devolucion-card-body">
                  <div className="devolucion-info-row">
                    <div className="devolucion-info-item">
                      <span className="info-label">
                        <span className="material-icons-outlined">person</span>
                        Cliente
                      </span>
                      <span className="info-value">{dev.nombreCliente || dev.codCliente}</span>
                    </div>
                    <div className="devolucion-info-item">
                      <span className="info-label">
                        <span className="material-icons-outlined">badge</span>
                        Vendedor
                      </span>
                      <span className="info-value">{dev.nombreVendedor || dev.codVendedor}</span>
                    </div>
                    <div className="devolucion-info-item">
                      <span className="info-label">
                        <span className="material-icons-outlined">calendar_today</span>
                        Fecha
                      </span>
                      <span className="info-value">{formatDate(dev.fechaAlta)}</span>
                    </div>
                    {dev.nroFactura && (
                      <div className="devolucion-info-item">
                        <span className="info-label">
                          <span className="material-icons-outlined">receipt</span>
                          Nro Factura
                        </span>
                        <span className="info-value">{dev.nroFactura}</span>
                      </div>
                    )}
                    {dev.origen && (
                      <div className="devolucion-info-item">
                        <span className="info-label">
                          <span className="material-icons-outlined">source</span>
                          Origen
                        </span>
                        <span className="info-value">{dev.origen}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="devolucion-card-footer">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setSelectedDevolucion({ codDevolucion: dev.codDevolucion, codInstalacion: parseInt(dev.codInstalacion) })}
                    title="Ver detalle"
                  >
                    <span className="material-icons-outlined">visibility</span>
                    Ver Detalle
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                onClick={() => handlePageChange(filters.pageNumber! - 1)}
                disabled={filters.pageNumber === 1}
              >
                <span className="material-icons-outlined">chevron_left</span>
                Anterior
              </button>
              <span className="pagination-info">
                Página {filters.pageNumber} de {totalPages} ({totalRecords} registros)
              </span>
              <button
                className="btn btn-secondary"
                onClick={() => handlePageChange(filters.pageNumber! + 1)}
                disabled={filters.pageNumber === totalPages}
              >
                Siguiente
                <span className="material-icons-outlined">chevron_right</span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal de Detalle */}
      {selectedDevolucion && (
        <DevolucionDetalleModal
          codDevolucion={selectedDevolucion.codDevolucion}
          codInstalacion={selectedDevolucion.codInstalacion}
          onClose={() => setSelectedDevolucion(null)}
        />
      )}
    </div>
  );
};

export default DevolucionesPage;
