import { useState, useEffect } from 'react';
import type { DevolucionDetalleCompleto } from '../../types/devolucion';
import devolucionService from '../../services/devolucionService';
import './DevolucionDetalleModal.css';

interface Props {
  codDevolucion: number;
  codInstalacion: number;
  onClose: () => void;
}

const DevolucionDetalleModal = ({ codDevolucion, codInstalacion, onClose }: Props) => {
  const [detalle, setDetalle] = useState<DevolucionDetalleCompleto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetalle = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await devolucionService.getDetalle(codDevolucion, codInstalacion);
        setDetalle(data);
      } catch (err: any) {
        setError('Error al cargar el detalle: ' + (err.message || 'Error desconocido'));
      } finally {
        setLoading(false);
      }
    };

    loadDetalle();
  }, [codDevolucion, codInstalacion]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-AR');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content devolucion-detalle-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detalle de Devolución #{codDevolucion}</h2>
          <button className="modal-close" onClick={onClose}>
            <span className="material-icons-outlined">close</span>
          </button>
        </div>

        {loading && (
          <div className="modal-body">
            <div className="loading">Cargando detalle...</div>
          </div>
        )}

        {error && (
          <div className="modal-body">
            <div className="error-message">{error}</div>
          </div>
        )}

        {!loading && !error && detalle && (
          <>
            <div className="modal-body">
              {/* Información General */}
              <div className="detalle-info-grid">
                <div className="detalle-info-item">
                  <span className="info-label">Código Devolución</span>
                  <span className="info-value">{detalle.codDevolucion}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Código Instalación</span>
                  <span className="info-value">{detalle.codInstalacion}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Cliente</span>
                  <span className="info-value">
                    {detalle.nombreCliente || detalle.codCliente || '-'}
                  </span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Vendedor</span>
                  <span className="info-value">
                    {detalle.nombreVendedor || detalle.codVendedor || '-'}
                  </span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Fecha Devolución</span>
                  <span className="info-value">{formatDate(detalle.fechaDevolucion)}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Nro. Factura</span>
                  <span className="info-value">{detalle.nroFactura || '-'}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Nro. Reclamo</span>
                  <span className="info-value">{detalle.nroReclamo || '-'}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Origen</span>
                  <span className="info-value">{detalle.origen || '-'}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Vendible</span>
                  <span className={`info-value badge ${detalle.vendible ? 'badge-success' : 'badge-danger'}`}>
                    {detalle.vendible ? 'Sí' : 'No'}
                  </span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Exportado</span>
                  <span className={`info-value badge ${detalle.exported ? 'badge-success' : 'badge-warning'}`}>
                    {detalle.exported ? 'Sí' : 'No'}
                  </span>
                </div>
              </div>

              {/* Tabla de Productos */}
              <div className="detalle-section">
                <h3>Productos Devueltos ({detalle.detalles.length})</h3>
                <div className="table-container">
                  <table className="detalle-table">
                    <thead>
                      <tr>
                        <th>Código Producto</th>
                        <th>Descripción</th>
                        <th className="text-right">Cantidad</th>
                        <th className="text-right">Fracción</th>
                        <th>Lote</th>
                        <th>Motivo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalle.detalles.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center">No hay productos en esta devolución</td>
                        </tr>
                      ) : (
                        detalle.detalles.map((item, index) => (
                          <tr key={index}>
                            <td>{item.codProducto}</td>
                            <td>{item.descripcionProducto}</td>
                            <td className="text-right">{item.cantidad}</td>
                            <td className="text-right">{item.fraccion}</td>
                            <td>{item.lote || '-'}</td>
                            <td>{item.codMotivo || '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>
                Cerrar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DevolucionDetalleModal;
