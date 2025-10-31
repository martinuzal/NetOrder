import { useState, useEffect } from 'react';
import type { TipoReporte, FiltrosReporte, PeriodoTipo } from '../../types/reporte';
import vendedorService, { type Vendedor } from '../../services/vendedorService';
import './ReporteSelector.css';

interface ReporteSelectorProps {
  tipoReporte: TipoReporte | null;
  filtros: FiltrosReporte;
  onTipoChange: (tipo: TipoReporte) => void;
  onFiltrosChange: (filtros: FiltrosReporte) => void;
  onGenerar: () => void;
  cargando: boolean;
}

const tiposReporte: { tipo: TipoReporte; titulo: string; descripcion: string; icon: string }[] = [
  {
    tipo: 'ventas-periodo',
    titulo: 'Ventas por Período',
    descripcion: 'Análisis de ventas en un rango de fechas',
    icon: 'trending_up',
  },
  {
    tipo: 'top-clientes',
    titulo: 'Top Clientes',
    descripcion: 'Clientes con mayor volumen de compras',
    icon: 'stars',
  },
  {
    tipo: 'clientes-inactivos',
    titulo: 'Clientes Inactivos',
    descripcion: 'Clientes sin compras recientes',
    icon: 'person_off',
  },
  {
    tipo: 'productos-vendidos',
    titulo: 'Productos Más Vendidos',
    descripcion: 'Ranking de productos por ventas',
    icon: 'inventory_2',
  },
  {
    tipo: 'analisis-vendedores',
    titulo: 'Análisis de Vendedores',
    descripcion: 'Performance y métricas por vendedor',
    icon: 'badge',
  },
  {
    tipo: 'evolucion-ventas',
    titulo: 'Evolución de Ventas',
    descripcion: 'Tendencias y variaciones en el tiempo',
    icon: 'show_chart',
  },
];

const ReporteSelector = ({
  tipoReporte,
  filtros,
  onTipoChange,
  onFiltrosChange,
  onGenerar,
  cargando,
}: ReporteSelectorProps) => {
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [periodo, setPeriodo] = useState<PeriodoTipo>('este-mes');

  useEffect(() => {
    loadVendedores();
  }, []);

  const loadVendedores = async () => {
    try {
      const data = await vendedorService.getAll();
      setVendedores(data);
    } catch (error) {
      console.error('Error cargando vendedores:', error);
    }
  };

  const handlePeriodoChange = (nuevoPeriodo: PeriodoTipo) => {
    setPeriodo(nuevoPeriodo);

    const hoy = new Date();
    let fechaDesde = new Date();
    let fechaHasta = new Date();

    switch (nuevoPeriodo) {
      case 'hoy':
        fechaDesde = hoy;
        fechaHasta = hoy;
        break;
      case 'ayer':
        fechaDesde = new Date(hoy.setDate(hoy.getDate() - 1));
        fechaHasta = fechaDesde;
        break;
      case 'esta-semana':
        fechaDesde = new Date(hoy.setDate(hoy.getDate() - hoy.getDay()));
        break;
      case 'este-mes':
        fechaDesde = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        break;
      case 'este-anio':
        fechaDesde = new Date(hoy.getFullYear(), 0, 1);
        break;
      case 'personalizado':
        return; // No actualizar fechas automáticamente
    }

    if (nuevoPeriodo !== 'personalizado') {
      onFiltrosChange({
        ...filtros,
        periodo: nuevoPeriodo,
        fechaDesde,
        fechaHasta,
      });
    }
  };

  const handleFiltroChange = (campo: string, valor: any) => {
    onFiltrosChange({
      ...filtros,
      [campo]: valor || undefined,
    });
  };

  return (
    <div className="reporte-selector">
      {!tipoReporte ? (
        <div className="tipos-reporte-grid">
          <h2>Selecciona el tipo de reporte</h2>
          <div className="reporte-cards">
            {tiposReporte.map((tipo) => (
              <div
                key={tipo.tipo}
                className="reporte-card"
                onClick={() => onTipoChange(tipo.tipo)}
              >
                <span className="material-icons-outlined reporte-icon">{tipo.icon}</span>
                <h3>{tipo.titulo}</h3>
                <p>{tipo.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="filtros-reporte">
          <div className="filtros-header">
            <div>
              <h2>{tiposReporte.find(t => t.tipo === tipoReporte)?.titulo}</h2>
              <p>{tiposReporte.find(t => t.tipo === tipoReporte)?.descripcion}</p>
            </div>
            <button className="btn-cambiar-tipo" onClick={() => onTipoChange(null as any)}>
              <span className="material-icons-outlined">swap_horiz</span>
              Cambiar tipo
            </button>
          </div>

          <div className="filtros-container">
            <h3>Filtros</h3>

            {/* Filtro de Período */}
            <div className="filtro-group">
              <label>Período</label>
              <div className="periodo-buttons">
                <button
                  className={periodo === 'hoy' ? 'active' : ''}
                  onClick={() => handlePeriodoChange('hoy')}
                >
                  Hoy
                </button>
                <button
                  className={periodo === 'ayer' ? 'active' : ''}
                  onClick={() => handlePeriodoChange('ayer')}
                >
                  Ayer
                </button>
                <button
                  className={periodo === 'esta-semana' ? 'active' : ''}
                  onClick={() => handlePeriodoChange('esta-semana')}
                >
                  Esta Semana
                </button>
                <button
                  className={periodo === 'este-mes' ? 'active' : ''}
                  onClick={() => handlePeriodoChange('este-mes')}
                >
                  Este Mes
                </button>
                <button
                  className={periodo === 'este-anio' ? 'active' : ''}
                  onClick={() => handlePeriodoChange('este-anio')}
                >
                  Este Año
                </button>
                <button
                  className={periodo === 'personalizado' ? 'active' : ''}
                  onClick={() => {
                    setPeriodo('personalizado');
                    onFiltrosChange({ ...filtros, periodo: 'personalizado' });
                  }}
                >
                  Personalizado
                </button>
              </div>
            </div>

            {/* Fechas Personalizadas */}
            {periodo === 'personalizado' && (
              <div className="filtro-group">
                <label>Rango de Fechas</label>
                <div className="fecha-range">
                  <input
                    type="date"
                    value={filtros.fechaDesde?.toISOString().split('T')[0] || ''}
                    onChange={(e) => handleFiltroChange('fechaDesde', new Date(e.target.value))}
                  />
                  <span>hasta</span>
                  <input
                    type="date"
                    value={filtros.fechaHasta?.toISOString().split('T')[0] || ''}
                    onChange={(e) => handleFiltroChange('fechaHasta', new Date(e.target.value))}
                  />
                </div>
              </div>
            )}

            {/* Filtro de Vendedor */}
            {(tipoReporte === 'ventas-periodo' || tipoReporte === 'analisis-vendedores' || tipoReporte === 'top-clientes') && (
              <div className="filtro-group">
                <label>Vendedor</label>
                <select
                  value={filtros.codVendedor || ''}
                  onChange={(e) => handleFiltroChange('codVendedor', e.target.value)}
                >
                  <option value="">Todos los vendedores</option>
                  {vendedores.map((v) => (
                    <option key={v.codVendedor} value={v.codVendedor}>
                      {v.nombre} ({v.codVendedor})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Filtro de Zona */}
            {tipoReporte === 'clientes-inactivos' && (
              <div className="filtro-group">
                <label>Zona</label>
                <input
                  type="text"
                  placeholder="Filtrar por zona..."
                  value={filtros.zona || ''}
                  onChange={(e) => handleFiltroChange('zona', e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="filtros-actions">
            <button
              className="btn btn-primary btn-generar"
              onClick={onGenerar}
              disabled={cargando}
            >
              {cargando ? (
                <>
                  <span className="material-icons-outlined spinning">refresh</span>
                  Generando...
                </>
              ) : (
                <>
                  <span className="material-icons-outlined">play_arrow</span>
                  Generar Reporte
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReporteSelector;
