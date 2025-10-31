import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import './MisPedidosClientePage.css';

interface PedidoDetalle {
  codProducto: string;
  descripcionProducto: string;
  cantidad: number;
  precioVenta: number;
  subtotal: number;
}

interface Pedido {
  userID: number;
  codPedido: number;
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  fechaAlta: string;
  fechaModificacion: string;
  fechaEnviado: string | null;
  descuento: number;
  numeroOC: string;
  codDireccion: string | null;
  direccionEntrega: string | null;
  tipoPedido: string;
  observaciones: string;
  totalItems: number;
  exported: boolean;
  pendienteAprobacion: boolean;
  totalImporte: number;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

const MisPedidosClientePage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const clienteFromUrl = searchParams.get('cliente');
  const nombreClienteFromUrl = searchParams.get('nombreCliente');

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<Pedido | null>(null);
  const [detallesPedido, setDetallesPedido] = useState<PedidoDetalle[]>([]);
  const [loadingDetalles, setLoadingDetalles] = useState(false);

  useEffect(() => {
    if (clienteFromUrl) {
      loadPedidos();
    }
  }, [clienteFromUrl]);

  const loadPedidos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/pedidos/por-cliente/${clienteFromUrl}`);
      if (!response.ok) throw new Error('Error al cargar pedidos');
      const data = await response.json();
      setPedidos(data);
    } catch (err) {
      setError('Error al cargar los pedidos del cliente');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    });
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-GT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const getEstadoBadge = (pedido: Pedido) => {
    if (pedido.exported) {
      return { text: 'Exportado', class: 'badge-procesado' };
    } else if (pedido.pendienteAprobacion) {
      return { text: 'Pendiente Aprobación', class: 'badge-pendiente' };
    } else {
      return { text: 'En Proceso', class: 'badge-default' };
    }
  };

  const verDetallePedido = async (pedido: Pedido) => {
    setPedidoSeleccionado(pedido);
    setLoadingDetalles(true);
    try {
      const response = await fetch(
        `${API_URL}/pedidos/${pedido.userID}/${pedido.codPedido}/detalles`
      );
      if (!response.ok) throw new Error('Error al cargar detalles');
      const data = await response.json();
      setDetallesPedido(data);
    } catch (err) {
      console.error('Error al cargar detalles:', err);
      setDetallesPedido([]);
    } finally {
      setLoadingDetalles(false);
    }
  };

  const handleDuplicarPedido = () => {
    if (!pedidoSeleccionado || detallesPedido.length === 0) return;

    // Crear un objeto con los datos del pedido a duplicar
    const pedidoData = {
      cliente: pedidoSeleccionado.codCliente,
      nombreCliente: pedidoSeleccionado.nombreCliente,
      detalles: detallesPedido.map(detalle => ({
        codProducto: detalle.codProducto,
        descripcion: detalle.descripcionProducto,
        cantidad: detalle.cantidad,
        cantBonif: 0, // No tenemos esta info en el detalle básico
        precioLista: detalle.precioVenta,
        precioVenta: detalle.precioVenta,
        descuento: 0
      }))
    };

    // Guardar en sessionStorage para que CargaPedidosPage lo recupere
    sessionStorage.setItem('pedidoDuplicar', JSON.stringify(pedidoData));

    // Navegar a la página de carga de pedidos con el cliente
    navigate(`/carga-pedidos?cliente=${pedidoSeleccionado.codCliente}&nombreCliente=${encodeURIComponent(pedidoSeleccionado.nombreCliente)}&duplicar=true`);
  };

  if (!clienteFromUrl) {
    return (
      <div className="mis-pedidos-cliente-page">
        <div className="error-message">
          <span className="material-icons-outlined">info</span>
          <p>Seleccione un cliente desde el menú lateral</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mis-pedidos-cliente-page">
        <div className="loading">Cargando pedidos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mis-pedidos-cliente-page">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="mis-pedidos-cliente-page">
      <div className="page-header">
        <div>
          <h1>Mis Pedidos</h1>
          <p className="page-subtitle">{nombreClienteFromUrl || clienteFromUrl}</p>
        </div>
        <div className="header-stats">
          <div className="stat-item">
            <span className="stat-label">Total Pedidos</span>
            <span className="stat-value">{pedidos.length}</span>
          </div>
        </div>
      </div>

      {pedidos.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">shopping_bag</span>
          <p>No hay pedidos registrados para este cliente</p>
        </div>
      ) : (
        <div className="pedidos-grid">
          {pedidos.map((pedido) => {
            const estadoBadge = getEstadoBadge(pedido);
            return (
              <div key={`${pedido.userID}-${pedido.codPedido}`} className="pedido-card">
                <div className="pedido-header">
                  <div className="pedido-info">
                    <h3>Pedido #{pedido.codPedido}</h3>
                    <span className="pedido-fecha">{formatDate(pedido.fechaAlta)}</span>
                  </div>
                  <span className={`pedido-estado ${estadoBadge.class}`}>
                    {estadoBadge.text}
                  </span>
                </div>

                <div className="pedido-body">
                  <div className="pedido-detalles">
                    <span className="detalles-label">Número OC:</span>
                    <span className="detalles-value">{pedido.numeroOC || '-'}</span>
                  </div>
                  <div className="pedido-detalles">
                    <span className="detalles-label">Dirección de Entrega:</span>
                    <span className="detalles-value">{pedido.direccionEntrega || '-'}</span>
                  </div>
                  <div className="pedido-detalles">
                    <span className="detalles-label">Productos:</span>
                    <span className="detalles-value">{pedido.totalItems} items</span>
                  </div>
                  <div className="pedido-detalles">
                    <span className="detalles-label">Vendedor:</span>
                    <span className="detalles-value">{pedido.nombreVendedor}</span>
                  </div>
                  <div className="pedido-total">
                    <span className="total-label">Total:</span>
                    <span className="total-value">{formatCurrency(pedido.totalImporte)}</span>
                  </div>
                </div>

                <div className="pedido-footer">
                  <button
                    className="btn-ver-detalle"
                    onClick={() => verDetallePedido(pedido)}
                  >
                    <span className="material-icons-outlined">visibility</span>
                    Ver Detalle
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Detalle del Pedido */}
      {pedidoSeleccionado && (
        <div className="modal-overlay" onClick={() => setPedidoSeleccionado(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalle del Pedido #{pedidoSeleccionado.codPedido}</h2>
              <button className="close-btn" onClick={() => setPedidoSeleccionado(null)}>
                <span className="material-icons-outlined">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="detalle-info-grid">
                <div className="info-item">
                  <span className="info-label">Fecha</span>
                  <span className="info-value">{formatDate(pedidoSeleccionado.fechaAlta)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Estado</span>
                  <span className={`pedido-estado ${getEstadoBadge(pedidoSeleccionado).class}`}>
                    {getEstadoBadge(pedidoSeleccionado).text}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Número OC</span>
                  <span className="info-value">{pedidoSeleccionado.numeroOC || '-'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Tipo Pedido</span>
                  <span className="info-value">{pedidoSeleccionado.tipoPedido}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Vendedor</span>
                  <span className="info-value">{pedidoSeleccionado.nombreVendedor}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Cliente</span>
                  <span className="info-value">{pedidoSeleccionado.nombreCliente}</span>
                </div>
              </div>

              {pedidoSeleccionado.observaciones && (
                <div className="info-item" style={{ marginTop: '1rem' }}>
                  <span className="info-label">Observaciones</span>
                  <span className="info-value">{pedidoSeleccionado.observaciones}</span>
                </div>
              )}

              <h3>Productos</h3>
              {loadingDetalles ? (
                <div className="loading">Cargando detalles...</div>
              ) : (
                <div className="detalle-productos-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Descripción</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detallesPedido.map((detalle, index) => (
                        <tr key={index}>
                          <td>{detalle.codProducto}</td>
                          <td>{detalle.descripcionProducto}</td>
                          <td>{detalle.cantidad}</td>
                          <td>{formatCurrency(detalle.precioVenta)}</td>
                          <td>{formatCurrency(detalle.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={4} className="text-right"><strong>Total:</strong></td>
                        <td><strong>{formatCurrency(pedidoSeleccionado.totalImporte)}</strong></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setPedidoSeleccionado(null)}>
                Cerrar
              </button>
              <button
                className="btn-primary"
                onClick={handleDuplicarPedido}
                disabled={detallesPedido.length === 0}
              >
                <span className="material-icons-outlined">content_copy</span>
                Duplicar Pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MisPedidosClientePage;
