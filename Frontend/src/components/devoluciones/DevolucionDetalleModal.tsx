import { useState, useEffect } from 'react';
import type { Devolucion, DevolucionDetalle } from '../../types';
import devolucionService from '../../services/devolucionService';
import '../clientes/CuentaCorriente.css';

interface DevolucionDetalleModalProps {
  devolucion: Devolucion;
  onClose: () => void;
}

const DevolucionDetalleModal = ({ devolucion, onClose }: DevolucionDetalleModalProps) => {
  const [detalles, setDetalles] = useState<DevolucionDetalle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetalles = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await devolucionService.getDetalles(
          devolucion.codDevolucion,
          parseInt(devolucion.codInstalacion)
        );
        setDetalles(data);
      } catch (err) {
        console.error('Error al cargar detalles:', err);
        setError('Error al cargar los detalles de la devolución');
      } finally {
        setLoading(false);
      }
    };

    loadDetalles();
  }, [devolucion.codDevolucion, devolucion.codInstalacion]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-AR');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detalle de Devolución</h2>
          <button className="modal-close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <div className="info-grid">
            <div className="info-row">
              <span className="info-label">Código Devolución:</span>
              <span className="info-value">{devolucion.codDevolucion}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Cliente:</span>
              <span className="info-value">{devolucion.nombreCliente} ({devolucion.codCliente})</span>
            </div>
            <div className="info-row">
              <span className="info-label">Vendedor:</span>
              <span className="info-value">{devolucion.nombreVendedor} ({devolucion.codVendedor})</span>
            </div>
            <div className="info-row">
              <span className="info-label">Fecha:</span>
              <span className="info-value">{formatDate(devolucion.fechaAlta)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Nro Factura:</span>
              <span className="info-value">{devolucion.nroFactura || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Nro Reclamo:</span>
              <span className="info-value">{devolucion.nroReclamo || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Origen:</span>
              <span className="info-value">{devolucion.origen || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Vendible:</span>
              <span className="info-value">
                {devolucion.vendible ? (
                  <span style={{ color: '#10b981', fontWeight: 600 }}>Sí</span>
                ) : (
                  <span style={{ color: '#ef4444', fontWeight: 600 }}>No</span>
                )}
              </span>
            </div>
          </div>

          <h3 style={{ marginTop: '24px', marginBottom: '16px', fontSize: '16px', fontWeight: 600 }}>
            Productos
          </h3>

          {loading ? (
            <div className="loading">Cargando detalles...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : detalles.length === 0 ? (
            <div className="no-data">No hay detalles para mostrar</div>
          ) : (
            <div className="table-container">
              <table className="cuenta-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Fracción</th>
                    <th>Lote</th>
                    <th>Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {detalles.map((detalle, index) => (
                    <tr key={index}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{detalle.codProducto}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>{detalle.descripcionProducto}</div>
                      </td>
                      <td>{detalle.cantidad}</td>
                      <td>{detalle.fraccion}</td>
                      <td>{detalle.lote || '-'}</td>
                      <td>{detalle.codMotivo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default DevolucionDetalleModal;
