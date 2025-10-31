import { useState, useEffect } from 'react';
import type { ReporteGuardado, ConfiguracionReporte } from '../../types/reporte';
import reporteService from '../../services/reporteService';
import './ReportesGuardados.css';

interface ReportesGuardadosProps {
  onEjecutarReporte: (config: ConfiguracionReporte) => void;
}

const ReportesGuardados = ({ onEjecutarReporte }: ReportesGuardadosProps) => {
  const [reportes, setReportes] = useState<ReporteGuardado[]>([]);

  useEffect(() => {
    cargarReportes();
  }, []);

  const cargarReportes = () => {
    const reportesGuardados = reporteService.obtenerReportesGuardados();
    setReportes(reportesGuardados);
  };

  const handleEliminar = (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este reporte?')) {
      reporteService.eliminarReporte(id);
      cargarReportes();
    }
  };

  const handleToggleFavorito = (id: string) => {
    reporteService.toggleFavorito(id);
    cargarReportes();
  };

  const formatearFecha = (fecha: Date) => {
    return new Date(fecha).toLocaleString('es-AR');
  };

  const getTipoReporteTexto = (tipo: string): string => {
    const tipos: { [key: string]: string } = {
      'ventas-periodo': 'Ventas por Período',
      'top-clientes': 'Top Clientes',
      'clientes-inactivos': 'Clientes Inactivos',
      'productos-vendidos': 'Productos Más Vendidos',
      'analisis-vendedores': 'Análisis de Vendedores',
      'evolucion-ventas': 'Evolución de Ventas',
    };
    return tipos[tipo] || tipo;
  };

  const getTipoReporteIcon = (tipo: string): string => {
    const iconos: { [key: string]: string } = {
      'ventas-periodo': 'trending_up',
      'top-clientes': 'stars',
      'clientes-inactivos': 'person_off',
      'productos-vendidos': 'inventory_2',
      'analisis-vendedores': 'badge',
      'evolucion-ventas': 'show_chart',
    };
    return iconos[tipo] || 'description';
  };

  const favoritos = reportes.filter(r => r.favorito);
  const otros = reportes.filter(r => !r.favorito);

  return (
    <div className="reportes-guardados">
      {reportes.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">bookmark_border</span>
          <h3>No tienes reportes guardados</h3>
          <p>Crea un nuevo reporte y guárdalo para acceder rápidamente en el futuro</p>
        </div>
      ) : (
        <>
          {favoritos.length > 0 && (
            <div className="reportes-section">
              <h2>
                <span className="material-icons-outlined">star</span>
                Favoritos
              </h2>
              <div className="reportes-grid">
                {favoritos.map((reporte) => (
                  <div key={reporte.id} className="reporte-guardado-card">
                    <div className="reporte-card-header">
                      <span className="material-icons-outlined tipo-icon">
                        {getTipoReporteIcon(reporte.configuracion.tipo)}
                      </span>
                      <button
                        className="btn-favorito active"
                        onClick={() => handleToggleFavorito(reporte.id)}
                        title="Quitar de favoritos"
                      >
                        <span className="material-icons-outlined">star</span>
                      </button>
                    </div>
                    <div className="reporte-card-body">
                      <h3>{reporte.nombre}</h3>
                      <p className="tipo-reporte">{getTipoReporteTexto(reporte.configuracion.tipo)}</p>
                      <div className="reporte-meta">
                        <span className="meta-item">
                          <span className="material-icons-outlined">event</span>
                          Creado: {formatearFecha(reporte.creadoEn)}
                        </span>
                        {reporte.ultimaEjecucion && (
                          <span className="meta-item">
                            <span className="material-icons-outlined">history</span>
                            Última ejecución: {formatearFecha(reporte.ultimaEjecucion)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="reporte-card-actions">
                      <button
                        className="btn btn-primary btn-ejecutar"
                        onClick={() => onEjecutarReporte(reporte.configuracion)}
                      >
                        <span className="material-icons-outlined">play_arrow</span>
                        Ejecutar
                      </button>
                      <button
                        className="btn btn-icon-only"
                        onClick={() => handleEliminar(reporte.id)}
                        title="Eliminar"
                      >
                        <span className="material-icons-outlined">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {otros.length > 0 && (
            <div className="reportes-section">
              <h2>
                <span className="material-icons-outlined">description</span>
                Todos los Reportes
              </h2>
              <div className="reportes-grid">
                {otros.map((reporte) => (
                  <div key={reporte.id} className="reporte-guardado-card">
                    <div className="reporte-card-header">
                      <span className="material-icons-outlined tipo-icon">
                        {getTipoReporteIcon(reporte.configuracion.tipo)}
                      </span>
                      <button
                        className="btn-favorito"
                        onClick={() => handleToggleFavorito(reporte.id)}
                        title="Agregar a favoritos"
                      >
                        <span className="material-icons-outlined">star_outline</span>
                      </button>
                    </div>
                    <div className="reporte-card-body">
                      <h3>{reporte.nombre}</h3>
                      <p className="tipo-reporte">{getTipoReporteTexto(reporte.configuracion.tipo)}</p>
                      <div className="reporte-meta">
                        <span className="meta-item">
                          <span className="material-icons-outlined">event</span>
                          Creado: {formatearFecha(reporte.creadoEn)}
                        </span>
                        {reporte.ultimaEjecucion && (
                          <span className="meta-item">
                            <span className="material-icons-outlined">history</span>
                            Última ejecución: {formatearFecha(reporte.ultimaEjecucion)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="reporte-card-actions">
                      <button
                        className="btn btn-primary btn-ejecutar"
                        onClick={() => onEjecutarReporte(reporte.configuracion)}
                      >
                        <span className="material-icons-outlined">play_arrow</span>
                        Ejecutar
                      </button>
                      <button
                        className="btn btn-icon-only"
                        onClick={() => handleEliminar(reporte.id)}
                        title="Eliminar"
                      >
                        <span className="material-icons-outlined">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReportesGuardados;
