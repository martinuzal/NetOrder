import { useState, useEffect } from 'react';
import type { Pedido, PedidoDetalle } from '../../types/pedido';
import pedidoService from '../../services/pedidoService';
import './PedidoDetalleModal.css';


// Modal de detalle de pedidos con scorecards
interface PedidoDetalleModalProps {
  pedido: Pedido;
  onClose: () => void;
}

const PedidoDetalleModal = ({ pedido, onClose }: PedidoDetalleModalProps) => {
  const [detalles, setDetalles] = useState<PedidoDetalle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetalles = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await pedidoService.getDetalles(pedido.userID, pedido.codPedido);
        setDetalles(data);
      } catch (err) {
        setError('Error al cargar los detalles del pedido');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadDetalles();
  }, [pedido.userID, pedido.codPedido]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-AR');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
    }).format(value);
  };

  const calculateTotal = () => {
    return detalles.reduce((sum, detalle) => sum + detalle.subtotal, 0);
  };

  const calculateTotalItems = () => {
    return detalles.reduce((sum, detalle) => sum + (detalle.cantidad || 0), 0);
  };

  const calculateTotalBonif = () => {
    return detalles.reduce((sum, detalle) => sum + (detalle.cantBonif || 0), 0);
  };

  const calculatePromedioPrecio = () => {
    if (detalles.length === 0) return 0;
    const total = detalles.reduce((sum, detalle) => sum + (detalle.precioVenta || 0), 0);
    return total / detalles.length;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-content">
            <div className="pedido-title-section">
              <h2>Pedido #{pedido.codPedido}</h2>
              <span className="pedido-subtitle">NORMAL</span>
            </div>
            <div className="pedido-info-header">
              <div className="info-item">
                <span className="info-label">CLIENTE</span>
                <span className="info-value">{pedido.nombreCliente}</span>
              </div>
              <div className="info-divider"></div>
              <div className="info-item">
                <span className="info-label">VENDEDOR</span>
                <span className="info-value">{pedido.nombreVendedor}</span>
              </div>
              <div className="info-divider"></div>
              <div className="info-item">
                <span className="info-label">FECHA</span>
                <span className="info-value">{formatDate(pedido.fechaAlta)}</span>
              </div>
              <div className="info-divider"></div>
              <div className="info-item">
                <span className="info-label">ITEMS</span>
                <span className="info-value">{!loading ? detalles.length : '-'}</span>
              </div>
              <div className="info-divider"></div>
              <div className="info-item">
                <span className="info-label">TOTAL</span>
                <span className="info-value info-total">{!loading ? formatCurrency(calculateTotal()) : '-'}</span>
              </div>
              <div className="info-divider"></div>
              <div className="info-item status-item">
                <span className="status-badge">{pedido.exported ? 'EXPORTADO' : 'PENDIENTE'}</span>
              </div>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          {!loading && !error && (
            <div className="scorecards-section">
              <div className="scorecard">
                <div className="scorecard-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  <span className="material-icons-outlined">shopping_cart</span>
                </div>
                <div className="scorecard-content">
                  <div className="scorecard-label">Total Items</div>
                  <div className="scorecard-value">{calculateTotalItems()}</div>
                </div>
              </div>

              <div className="scorecard">
                <div className="scorecard-icon" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                  <span className="material-icons-outlined">inventory_2</span>
                </div>
                <div className="scorecard-content">
                  <div className="scorecard-label">Líneas de Producto</div>
                  <div className="scorecard-value">{detalles.length}</div>
                </div>
              </div>

              <div className="scorecard">
                <div className="scorecard-icon" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                  <span className="material-icons-outlined">card_giftcard</span>
                </div>
                <div className="scorecard-content">
                  <div className="scorecard-label">Total Bonificado</div>
                  <div className="scorecard-value">{calculateTotalBonif()}</div>
                </div>
              </div>

              <div className="scorecard">
                <div className="scorecard-icon" style={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
                  <span className="material-icons-outlined">attach_money</span>
                </div>
                <div className="scorecard-content">
                  <div className="scorecard-label">Precio Promedio</div>
                  <div className="scorecard-value">{formatCurrency(calculatePromedioPrecio())}</div>
                </div>
              </div>

              <div className="scorecard">
                <div className="scorecard-icon" style={{ background: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)' }}>
                  <span className="material-icons-outlined">payments</span>
                </div>
                <div className="scorecard-content">
                  <div className="scorecard-label">Total Pedido</div>
                  <div className="scorecard-value scorecard-value-large">{formatCurrency(calculateTotal())}</div>
                </div>
              </div>
            </div>
          )}

          <div className="detalles-section">
            <h3>Items del Pedido</h3>

            {loading && <div className="loading">Cargando detalles...</div>}
            {error && <div className="error">{error}</div>}

            {!loading && !error && (
              <>
                <div className="table-container">
                  <table className="detalles-table">
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Bonificación</th>
                        <th>Precio Lista</th>
                        <th>Precio Venta</th>
                        <th>Descuento</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalles.map((detalle, index) => (
                        <tr key={index}>
                          <td>
                            <div className="producto-info">
                              <strong>{detalle.codProducto}</strong>
                              <small>{detalle.descripcionProducto}</small>
                            </div>
                          </td>
                          <td>{detalle.cantidad}</td>
                          <td>{detalle.cantBonif}</td>
                          <td>{formatCurrency(detalle.precioLista)}</td>
                          <td>{formatCurrency(detalle.precioVenta)}</td>
                          <td>{detalle.descuento}%</td>
                          <td className="subtotal">{formatCurrency(detalle.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={6} className="total-label">Total:</td>
                        <td className="total-value">{formatCurrency(calculateTotal())}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default PedidoDetalleModal;
