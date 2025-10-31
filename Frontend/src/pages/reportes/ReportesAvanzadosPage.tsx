import { useState } from 'react';
import { useNotifications } from '../../contexts/NotificationContext';
import type { TipoReporte, FiltrosReporte, DatosReporte, FormatoExportacion, PeriodoTipo } from '../../types/reporte';
import reporteService from '../../services/reporteService';
import ReporteSelector from '../../components/reportes/ReporteSelector';
import ReporteResultado from '../../components/reportes/ReporteResultado';
import ReportesGuardados from '../../components/reportes/ReportesGuardados';
import './ReportesAvanzadosPage.css';

function ReportesAvanzadosPage() {
  const [tipoReporte, setTipoReporte] = useState<TipoReporte | null>(null);
  const [filtros, setFiltros] = useState<FiltrosReporte>({});
  const [datosReporte, setDatosReporte] = useState<DatosReporte | null>(null);
  const [cargando, setCargando] = useState(false);
  const [vistaActual, setVistaActual] = useState<'nuevo' | 'guardados'>('nuevo');
  const { addNotification } = useNotifications();

  const handleGenerarReporte = async () => {
    if (!tipoReporte) return;

    setCargando(true);
    try {
      const datos = await reporteService.generarReporte(tipoReporte, filtros);
      setDatosReporte(datos);

      addNotification({
        type: 'success',
        category: 'sistema',
        title: 'Reporte generado',
        message: 'El reporte se ha generado exitosamente',
      });
    } catch (error) {
      console.error('Error al generar reporte:', error);
      addNotification({
        type: 'error',
        category: 'sistema',
        title: 'Error al generar reporte',
        message: 'No se pudo generar el reporte. Intenta nuevamente.',
      });
    } finally {
      setCargando(false);
    }
  };

  const handleExportar = async (formato: FormatoExportacion) => {
    if (!datosReporte) return;

    try {
      await reporteService.exportarReporte(datosReporte, formato);
      addNotification({
        type: 'success',
        category: 'sistema',
        title: 'Reporte exportado',
        message: `El reporte se ha exportado en formato ${formato.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Error al exportar reporte:', error);
      addNotification({
        type: 'error',
        category: 'sistema',
        title: 'Error al exportar',
        message: 'No se pudo exportar el reporte.',
      });
    }
  };

  const handleGuardarReporte = async () => {
    if (!tipoReporte) return;

    const nombre = prompt('Nombre del reporte:');
    if (!nombre) return;

    try {
      await reporteService.guardarReporte({
        nombre,
        configuracion: {
          tipo: tipoReporte,
          titulo: nombre,
          descripcion: '',
          filtros,
        },
        favorito: false,
      });

      addNotification({
        type: 'success',
        category: 'sistema',
        title: 'Reporte guardado',
        message: 'La configuración del reporte se ha guardado',
      });
    } catch (error) {
      console.error('Error al guardar reporte:', error);
      addNotification({
        type: 'error',
        category: 'sistema',
        title: 'Error al guardar',
        message: 'No se pudo guardar el reporte.',
      });
    }
  };

  const handleNuevoReporte = () => {
    setTipoReporte(null);
    setFiltros({});
    setDatosReporte(null);
  };

  return (
    <div className="reportes-avanzados-page">
      <div className="page-header">
        <div>
          <h1>Reportes Avanzados</h1>
          <p className="page-subtitle">Genera informes detallados y analiza tus datos</p>
        </div>
        <div className="header-actions">
          <button
            className={`btn-vista ${vistaActual === 'nuevo' ? 'active' : ''}`}
            onClick={() => setVistaActual('nuevo')}
          >
            <span className="material-icons-outlined">add_chart</span>
            Nuevo Reporte
          </button>
          <button
            className={`btn-vista ${vistaActual === 'guardados' ? 'active' : ''}`}
            onClick={() => setVistaActual('guardados')}
          >
            <span className="material-icons-outlined">bookmark</span>
            Reportes Guardados
          </button>
        </div>
      </div>

      {vistaActual === 'nuevo' ? (
        <div className="reporte-nuevo-container">
          {!datosReporte ? (
            <ReporteSelector
              tipoReporte={tipoReporte}
              filtros={filtros}
              onTipoChange={setTipoReporte}
              onFiltrosChange={setFiltros}
              onGenerar={handleGenerarReporte}
              cargando={cargando}
            />
          ) : (
            <ReporteResultado
              datos={datosReporte}
              onExportar={handleExportar}
              onGuardar={handleGuardarReporte}
              onNuevoReporte={handleNuevoReporte}
            />
          )}
        </div>
      ) : (
        <ReportesGuardados
          onEjecutarReporte={(config) => {
            setTipoReporte(config.tipo);
            setFiltros(config.filtros);
            setVistaActual('nuevo');
            // Auto-generar después de un pequeño delay
            setTimeout(() => handleGenerarReporte(), 100);
          }}
        />
      )}
    </div>
  );
}

export default ReportesAvanzadosPage;
