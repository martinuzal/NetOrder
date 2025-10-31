import { useState, useEffect } from 'react';
import { Scorecard, ScorecardsGrid, Loading, EmptyState } from '../../components/common';
import liquidacionService from '../../services/liquidacionService';
import type { Liquidacion, LiquidacionStats, LiquidacionFilterDto } from '../../types/liquidacion';
import LiquidacionDetalleModal from './LiquidacionDetalleModal';
import './LiquidacionesPage.css';

const LiquidacionesPage = () => {
  const [liquidaciones, setLiquidaciones] = useState<Liquidacion[]>([]);
  const [stats, setStats] = useState<LiquidacionStats>({
    totalLiquidaciones: 0,
    montoTotal: 0,
    montoEfectivo: 0,
    montoCheques: 0,
    montoTransferencias: 0,
    liquidacionesExportadas: 0,
    liquidacionesPendientes: 0
  });
  const [loading, setLoading] = useState(true);
  const [exportando, setExportando] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [codVendedor, setCodVendedor] = useState('');
  const [exported, setExported] = useState<string>('');
  const [selectedLiquidacion, setSelectedLiquidacion] = useState<number | null>(null);

  const fetchLiquidaciones = async () => {
    setLoading(true);
    try {
      const filterPayload: LiquidacionFilterDto = {
        pageNumber: 1,
        pageSize: 100
      };

      if (fechaDesde) filterPayload.fechaDesde = fechaDesde;
      if (fechaHasta) filterPayload.fechaHasta = fechaHasta;
      if (codVendedor) filterPayload.codVendedor = codVendedor;
      if (exported !== '') filterPayload.exported = exported === 'true';

      const data = await liquidacionService.getFiltered(filterPayload);
      setLiquidaciones(data.data);
      setStats(data.stats);
    } catch (error) {
      console.error('Error al cargar liquidaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiquidaciones();
  }, []);

  const handleExportarExcel = async () => {
    setExportando(true);
    try {
      const filterPayload: LiquidacionFilterDto = {
        pageNumber: 1,
        pageSize: 100
      };

      if (fechaDesde) filterPayload.fechaDesde = fechaDesde;
      if (fechaHasta) filterPayload.fechaHasta = fechaHasta;
      if (codVendedor) filterPayload.codVendedor = codVendedor;
      if (exported !== '') filterPayload.exported = exported === 'true';

      await liquidacionService.exportarExcel(filterPayload);
    } catch (error) {
      console.error('Error al exportar:', error);
    } finally {
      setExportando(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const limpiarFiltros = () => {
    setFechaDesde('');
    setFechaHasta('');
    setCodVendedor('');
    setExported('');
  };

  return (
    <div className="liquidaciones-page">
      <div className="liquidaciones-header">
        <div>
          <h1>Liquidaciones</h1>
          <p className="liquidaciones-subtitle">{stats.totalLiquidaciones} liquidaciones encontradas</p>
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
            {showFilters ? (
              <>
                <span className="material-icons-outlined">close</span> Ocultar Filtros
              </>
            ) : (
              <>
                <span className="material-icons-outlined">tune</span> Filtros
              </>
            )}
          </button>
        </div>
      </div>

      <ScorecardsGrid>
        <Scorecard
          label="Total Liquidaciones"
          value={stats.totalLiquidaciones}
          icon="receipt_long"
          color="blue"
          tooltip="Cantidad total de liquidaciones"
        />
        <Scorecard
          label="Monto Total"
          value={stats.montoTotal}
          icon="attach_money"
          color="green"
          formatValue={(val) => formatCurrency(Number(val))}
          tooltip="Suma total de todas las liquidaciones"
        />
        <Scorecard
          label="Efectivo"
          value={stats.montoEfectivo}
          icon="payments"
          color="purple"
          formatValue={(val) => formatCurrency(Number(val))}
          tooltip="Total en efectivo"
        />
        <Scorecard
          label="Cheques"
          value={stats.montoCheques}
          icon="check"
          color="indigo"
          formatValue={(val) => formatCurrency(Number(val))}
          tooltip="Total en cheques"
        />
        <Scorecard
          label="Transferencias"
          value={stats.montoTransferencias}
          icon="swap_horiz"
          color="pink"
          formatValue={(val) => formatCurrency(Number(val))}
          tooltip="Total en transferencias"
        />
        <Scorecard
          label="Exportadas"
          value={stats.liquidacionesExportadas}
          icon="cloud_done"
          color="green"
          subtitle={`${stats.liquidacionesPendientes} pendientes`}
          tooltip="Liquidaciones exportadas vs pendientes"
        />
      </ScorecardsGrid>

      {showFilters && (
        <div className="filters-card">
          <h3 className="filters-title">Filtros de Búsqueda</h3>
          <div className="filters-grid">
            <div className="filter-group">
              <label>Fecha Desde</label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label>Fecha Hasta</label>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label>Código Vendedor</label>
              <input
                type="text"
                value={codVendedor}
                onChange={(e) => setCodVendedor(e.target.value)}
                placeholder="Ej: 123"
              />
            </div>
            <div className="filter-group">
              <label>Estado</label>
              <select value={exported} onChange={(e) => setExported(e.target.value)}>
                <option value="">Todos</option>
                <option value="true">Exportadas</option>
                <option value="false">Pendientes</option>
              </select>
            </div>
          </div>
          <div className="filters-actions">
            <button onClick={fetchLiquidaciones} className="btn-primary">
              <span className="material-icons-outlined">search</span>
              Buscar
            </button>
            <button onClick={limpiarFiltros} className="btn-secondary">
              <span className="material-icons-outlined">clear</span>
              Limpiar
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <Loading message="Cargando liquidaciones..." />
      ) : liquidaciones.length === 0 ? (
        <EmptyState
          variant="search"
          title="No se encontraron liquidaciones"
          description="No hay liquidaciones que coincidan con los filtros aplicados"
          action={{
            label: "Limpiar filtros",
            onClick: limpiarFiltros
          }}
        />
      ) : (
        <div className="table-card">
          <div className="table-header">
            <h3>Liquidaciones encontradas</h3>
            <span className="table-count">{liquidaciones.length} registros</span>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Fecha</th>
                  <th>Vendedor</th>
                  <th>Total Valores</th>
                  <th>Cant. Recibos</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {liquidaciones.map((liq) => (
                  <tr key={`${liq.codRendicion}-${liq.codInstalacion}`}>
                    <td>{liq.codRendicion}</td>
                    <td>{formatDate(liq.fechaRendicion)}</td>
                    <td>
                      <div className="vendor-cell">
                        <span className="vendor-code">{liq.codVendedor}</span>
                        <span className="vendor-name">{liq.nombreVendedor}</span>
                      </div>
                    </td>
                    <td className="currency">{formatCurrency(liq.totalValores)}</td>
                    <td>{liq.cantRecibos}</td>
                    <td>
                      <span className={`status-badge ${liq.exported ? 'exported' : 'pending'}`}>
                        {liq.exported ? 'Exportada' : 'Pendiente'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-icon"
                        onClick={() => setSelectedLiquidacion(liq.codRendicion)}
                        title="Ver detalle"
                      >
                        <span className="material-icons-outlined">visibility</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedLiquidacion && (
        <LiquidacionDetalleModal
          codRendicion={selectedLiquidacion}
          onClose={() => setSelectedLiquidacion(null)}
        />
      )}
    </div>
  );
};

export default LiquidacionesPage;
