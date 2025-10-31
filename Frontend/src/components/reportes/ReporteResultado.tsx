import type { DatosReporte, FormatoExportacion } from '../../types/reporte';
import './ReporteResultado.css';

interface ReporteResultadoProps {
  datos: DatosReporte;
  onExportar: (formato: FormatoExportacion) => void;
  onGuardar: () => void;
  onNuevoReporte: () => void;
}

const ReporteResultado = ({ datos, onExportar, onGuardar, onNuevoReporte }: ReporteResultadoProps) => {
  const formatearNumero = (num: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-AR');
  };

  const renderTabla = () => {
    if (datos.datos.length === 0) {
      return (
        <div className="no-datos">
          <span className="material-icons-outlined">info</span>
          <p>No hay datos para mostrar con los filtros seleccionados</p>
        </div>
      );
    }

    const columnas = Object.keys(datos.datos[0]);

    return (
      <div className="tabla-resultado-container">
        <table className="tabla-resultado">
          <thead>
            <tr>
              {columnas.map((col) => (
                <th key={col}>{formatearNombreColumna(col)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {datos.datos.map((row, idx) => (
              <tr key={idx}>
                {columnas.map((col) => (
                  <td key={col}>{formatearValor(col, row[col])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const formatearNombreColumna = (col: string): string => {
    const nombres: { [key: string]: string } = {
      fecha: 'Fecha',
      totalVentas: 'Total Ventas',
      cantidadPedidos: 'Cant. Pedidos',
      ticketPromedio: 'Ticket Promedio',
      clientesUnicos: 'Clientes Únicos',
      codCliente: 'Código',
      nombreCliente: 'Cliente',
      totalCompras: 'Total Compras',
      ultimaCompra: 'Última Compra',
      vendedor: 'Vendedor',
      diasInactivo: 'Días Inactivo',
      totalHistorico: 'Total Histórico',
      codProducto: 'Código',
      descripcion: 'Descripción',
      cantidadVendida: 'Cantidad',
      precioPromedio: 'Precio Promedio',
      margen: 'Margen %',
      codVendedor: 'Código',
      nombreVendedor: 'Vendedor',
      cantidadVisitas: 'Visitas',
      efectividad: 'Efectividad %',
      clientesActivos: 'Clientes Activos',
    };
    return nombres[col] || col;
  };

  const formatearValor = (columna: string, valor: any): string => {
    if (valor === null || valor === undefined) return '-';

    // Columnas de moneda
    if (columna.includes('total') || columna.includes('ventas') || columna.includes('compras') || columna.includes('precio') || columna.includes('ticket')) {
      return formatearNumero(valor);
    }

    // Columnas de fecha
    if (columna.includes('fecha') || columna.includes('Compra')) {
      return formatearFecha(valor);
    }

    // Columnas de porcentaje
    if (columna.includes('efectividad') || columna.includes('margen')) {
      return `${valor}%`;
    }

    return valor.toString();
  };

  return (
    <div className="reporte-resultado">
      <div className="resultado-header">
        <div className="resultado-info">
          <h2>Resultados del Reporte</h2>
          <p>
            Generado el {new Date(datos.generadoEn).toLocaleString('es-AR')} • {datos.datos.length} registros
          </p>
        </div>
        <div className="resultado-actions">
          <button className="btn btn-secondary" onClick={onNuevoReporte}>
            <span className="material-icons-outlined">add</span>
            Nuevo Reporte
          </button>
          <button className="btn btn-secondary" onClick={onGuardar}>
            <span className="material-icons-outlined">bookmark_add</span>
            Guardar
          </button>
          <div className="export-dropdown">
            <button className="btn btn-primary">
              <span className="material-icons-outlined">download</span>
              Exportar
            </button>
            <div className="export-menu">
              <button onClick={() => onExportar('excel')}>
                <span className="material-icons-outlined">table_chart</span>
                Excel
              </button>
              <button onClick={() => onExportar('csv')}>
                <span className="material-icons-outlined">description</span>
                CSV
              </button>
              <button onClick={() => onExportar('pdf')}>
                <span className="material-icons-outlined">picture_as_pdf</span>
                PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Totales */}
      {datos.totales && (
        <div className="totales-container">
          {Object.entries(datos.totales).map(([key, value]) => (
            <div key={key} className="total-card">
              <span className="total-label">{formatearNombreColumna(key)}</span>
              <span className="total-value">
                {typeof value === 'number' ? formatearValor(key, value) : value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Tabla de Datos */}
      {renderTabla()}
    </div>
  );
};

export default ReporteResultado;
