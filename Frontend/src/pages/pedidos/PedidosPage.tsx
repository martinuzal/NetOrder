import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import type { Pedido, PedidoFilterDto, PedidoDetalle, PedidoStats } from '../../types/pedido';
import pedidoService from '../../services/pedidoService';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './PedidosPage.css';

const PedidosPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [pedidoDetalles, setPedidoDetalles] = useState<PedidoDetalle[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Filtro por defecto: últimos 24 meses
  const getDefaultFechaDesde = () => {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() - 24);
    return fecha.toISOString().split('T')[0];
  };

  const [filters, setFilters] = useState<PedidoFilterDto>({
    pageNumber: 1,
    pageSize: 20,
    fechaDesde: getDefaultFechaDesde()
  });
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [vendedorFiltrado, setVendedorFiltrado] = useState<string>('');
  const [clienteFiltrado, setClienteFiltrado] = useState<string>('');
  const [stats, setStats] = useState<PedidoStats>({
    totalPedidos: 0,
    totalItems: 0,
    importeTotal: 0,
    ticketPromedio: 0,
    pedidosExportados: 0
  });

  const loadPedidos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await pedidoService.getFiltered(filters);
      setPedidos(response.data);
      setTotalPages(response.totalPages);
      setTotalRecords(response.totalCount);
      setStats(response.stats);
    } catch (err: any) {
      setError('Error al cargar pedidos: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Leer parámetros de URL al cargar
  useEffect(() => {
    const vendedor = searchParams.get('vendedor');
    const nombreVendedor = searchParams.get('nombreVendedor');
    const cliente = searchParams.get('cliente');
    const nombreCliente = searchParams.get('nombreCliente');

    if (vendedor) {
      setFilters({ pageNumber: 1, pageSize: 20, codVendedor: vendedor });
      setVendedorFiltrado(nombreVendedor || vendedor);
      setShowFilters(true);
    } else if (cliente) {
      setFilters({ pageNumber: 1, pageSize: 20, codCliente: cliente });
      setClienteFiltrado(nombreCliente || cliente);
      setShowFilters(true);
    } else {
      // Si no hay parámetros, cargar todos los pedidos
      loadPedidos();
    }
  }, [searchParams]);

  useEffect(() => {
    // Solo cargar si los filtros cambian (excepto la primera carga que ya se maneja arriba)
    if (filters.codVendedor || filters.codCliente || filters.fechaDesde || filters.fechaHasta) {
      loadPedidos();
    }
  }, [filters, loadPedidos]);

  const loadPedidoDetalle = async (pedido: Pedido) => {
    setLoadingDetalle(true);
    try {
      const detalles = await pedidoService.getDetalle(pedido.userID, pedido.codPedido);
      setPedidoDetalles(detalles);
      setSelectedPedido(pedido);
      setShowModal(true);
    } catch (err: any) {
      setError('Error al cargar detalle: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoadingDetalle(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPedido(null);
    setPedidoDetalles([]);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    }).format(value);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-GT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const applyFilters = () => {
    setFilters({ ...filters, pageNumber: 1 });
    loadPedidos();
  };

  const clearFilters = () => {
    setFilters({ pageNumber: 1, pageSize: 20 });
  };

  const calculatePedidoTotal = () => {
    return pedidoDetalles.reduce((sum, d) => sum + ((d.cantidad || 0) * (d.precioVenta || 0)), 0);
  };

  const calculateTotalItems = () => {
    return pedidoDetalles.reduce((sum, d) => sum + (d.cantidad || 0), 0);
  };

  const calculateTotalBonif = () => {
    return pedidoDetalles.reduce((sum, d) => sum + (d.cantBonif || 0), 0);
  };

  const calculatePromedioPrecio = () => {
    if (pedidoDetalles.length === 0) return 0;
    const total = pedidoDetalles.reduce((sum, d) => sum + (d.precioVenta || 0), 0);
    return total / pedidoDetalles.length;
  };

  const handleExportarExcel = async () => {
    setExportando(true);
    try {
      await pedidoService.exportarExcel(filters);
    } catch (err: any) {
      setError('Error al exportar: ' + (err.message || 'Error desconocido'));
    } finally {
      setExportando(false);
    }
  };

  const handleDuplicarPedido = () => {
    if (!selectedPedido || pedidoDetalles.length === 0) return;

    // Crear un objeto con los datos del pedido a duplicar
    const pedidoData = {
      cliente: selectedPedido.codCliente,
      nombreCliente: selectedPedido.nombreCliente,
      detalles: pedidoDetalles.map(detalle => ({
        codProducto: detalle.codProducto,
        descripcion: detalle.descripcionProducto,
        cantidad: detalle.cantidad,
        cantBonif: detalle.cantBonif,
        precioLista: detalle.precioLista,
        precioVenta: detalle.precioVenta,
        descuento: detalle.descuento
      }))
    };

    // Guardar en sessionStorage para que CargaPedidosPage lo recupere
    sessionStorage.setItem('pedidoDuplicar', JSON.stringify(pedidoData));

    // Navegar a la página de carga de pedidos con el cliente
    navigate(`/carga-pedidos?cliente=${selectedPedido.codCliente}&nombreCliente=${encodeURIComponent(selectedPedido.nombreCliente)}&duplicar=true`);
  };

  return (
    <div className="pedidos-page">
      <div className="pedidos-header">
        <div>
          <h1>Pedidos</h1>
          <p className="pedidos-subtitle">{stats.totalPedidos} pedidos encontrados</p>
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

      {/* Banner de filtro por vendedor */}
      {vendedorFiltrado && (
        <div className="filter-banner">
          <div className="filter-banner-content">
            <span className="filter-banner-icon material-icons-outlined">person</span>
            <span className="filter-banner-text">
              Mostrando pedidos del vendedor: <strong>{vendedorFiltrado}</strong>
            </span>
            <button
              className="filter-banner-clear"
              onClick={() => {
                setFilters({ pageNumber: 1, pageSize: 20 });
                setVendedorFiltrado('');
                window.history.replaceState({}, '', '/pedidos');
              }}
            >
              <span className="material-icons-outlined">close</span> Limpiar filtro
            </button>
          </div>
        </div>
      )}

      {/* Banner de filtro por cliente */}
      {clienteFiltrado && (
        <div className="filter-banner">
          <div className="filter-banner-content">
            <span className="filter-banner-icon material-icons-outlined">business</span>
            <span className="filter-banner-text">
              Mostrando pedidos del cliente: <strong>{clienteFiltrado}</strong>
            </span>
            <button
              className="filter-banner-clear"
              onClick={() => {
                setFilters({ pageNumber: 1, pageSize: 20 });
                setClienteFiltrado('');
                window.history.replaceState({}, '', '/pedidos');
              }}
            >
              <span className="material-icons-outlined">close</span> Limpiar filtro
            </button>
          </div>
        </div>
      )}

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Ventas Totales"
          value={stats.importeTotal}
          icon="point_of_sale"
          color="blue"
          formatValue={(val) => formatCurrency(Number(val))}
          subtitle={`${stats.totalPedidos} pedidos`}
        />
        <Scorecard
          label="Valor Promedio"
          value={stats.ticketPromedio}
          icon="shopping_cart"
          color="orange"
          formatValue={(val) => formatCurrency(Number(val))}
          subtitle="por pedido"
        />
        <Scorecard
          label="Total Items"
          value={stats.totalItems}
          icon="inventory_2"
          color="purple"
          subtitle="en pedidos"
        />
        <Scorecard
          label="Exportados"
          value={stats.pedidosExportados}
          icon="check_circle"
          color="green"
          subtitle="completados"
        />
        <Scorecard
          label="Pendientes"
          value={stats.totalPedidos - stats.pedidosExportados}
          icon="hourglass_empty"
          color="red"
          subtitle="por exportar"
        />
      </ScorecardsGrid>

      {showFilters && (
        <div className="filters-panel">
          <div className="filters-grid">
            <div className="filter-group">
              <label>Cliente</label>
              <input
                type="text"
                placeholder="Código o nombre"
                value={filters.codCliente || ''}
                onChange={(e) => setFilters({ ...filters, codCliente: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Vendedor</label>
              <input
                type="text"
                placeholder="Código o nombre"
                value={filters.codVendedor || ''}
                onChange={(e) => setFilters({ ...filters, codVendedor: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Fecha Desde</label>
              <input
                type="date"
                value={filters.fechaDesde || ''}
                onChange={(e) => setFilters({ ...filters, fechaDesde: e.target.value || undefined })}
              />
            </div>
            <div className="filter-group">
              <label>Fecha Hasta</label>
              <input
                type="date"
                value={filters.fechaHasta || ''}
                onChange={(e) => setFilters({ ...filters, fechaHasta: e.target.value || undefined })}
              />
            </div>
          </div>
          <div className="filters-actions">
            <button className="btn btn-secondary" onClick={clearFilters}>Limpiar</button>
            <button className="btn btn-primary" onClick={applyFilters}>Aplicar Filtros</button>
          </div>
        </div>
      )}

      {loading && <div className="loading">Cargando pedidos...</div>}
      {error && <div className="error-message">{error}</div>}

      {!loading && !error && (
        <>
          <div className="pedidos-grid">
            {pedidos.map((pedido) => (
              <div key={`${pedido.userID}-${pedido.codPedido}`} className="pedido-card">
                <div className="pedido-card-header">
                  <h3>Pedido #{pedido.codPedido}</h3>
                  <p className="pedido-tipo">{pedido.tipoPedido || 'Sin tipo'}</p>
                </div>

                <div className="pedido-card-body">
                  <div className="pedido-status">
                    {pedido.exported ? (
                      <span className="badge badge-success">Exportado</span>
                    ) : (
                      <span className="badge badge-pending">Pendiente</span>
                    )}
                  </div>
                  <div className="pedido-info-row">
                    <div className="pedido-info-item">
                      <span className="info-label">Cliente</span>
                      <span className="info-value info-cliente">{pedido.nombreCliente || pedido.codCliente}</span>
                    </div>
                    <div className="pedido-info-item">
                      <span className="info-label">Vendedor</span>
                      <span className="info-value">{pedido.nombreVendedor || pedido.codVendedor}</span>
                    </div>
                    <div className="pedido-info-item destacado">
                      <span className="info-label">Fecha</span>
                      <span className="info-value info-fecha">{formatDate(pedido.fechaAlta)}</span>
                    </div>
                    <div className="pedido-info-item">
                      <span className="info-label">Items</span>
                      <span className="info-value">{pedido.totalItems || 0}</span>
                    </div>
                    <div className="pedido-info-item destacado">
                      <span className="info-label">Total</span>
                      <span className="info-value total-importe">{formatCurrency(pedido.totalImporte || 0)}</span>
                    </div>
                    <div className="pedido-info-item">
                      <button
                        className="btn btn-view btn-icon-only"
                        onClick={() => loadPedidoDetalle(pedido)}
                        disabled={loadingDetalle}
                        title="Ver Detalle"
                      >
                        <span className="material-icons-outlined">visibility</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pedidos.length === 0 && (
            <div className="empty-state">
              <p>No se encontraron pedidos</p>
            </div>
          )}

          <div className="pagination">
            <button
              className="btn btn-secondary"
              onClick={() => setFilters({...filters, pageNumber: Math.max(1, (filters.pageNumber || 1) - 1)})}
              disabled={(filters.pageNumber || 1) === 1}
            >
              ← Anterior
            </button>
            <span className="pagination-info">
              Página {filters.pageNumber} de {totalPages}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => setFilters({...filters, pageNumber: (filters.pageNumber || 1) + 1})}
              disabled={(filters.pageNumber || 1) >= totalPages}
            >
              Siguiente →
            </button>
          </div>
        </>
      )}

      {showModal && selectedPedido && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalle del Pedido #{selectedPedido.codPedido}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>

            <div className="modal-body">
              {!loadingDetalle && (
                <ScorecardsGrid>
                  <Scorecard
                    label="Total Items"
                    value={calculateTotalItems()}
                    icon="shopping_cart"
                    color="purple"
                  />
                  <Scorecard
                    label="Líneas de Producto"
                    value={pedidoDetalles.length}
                    icon="inventory_2"
                    color="blue"
                  />
                  <Scorecard
                    label="Total Bonificado"
                    value={calculateTotalBonif()}
                    icon="card_giftcard"
                    color="orange"
                  />
                  <Scorecard
                    label="Precio Promedio"
                    value={calculatePromedioPrecio()}
                    icon="attach_money"
                    color="green"
                    formatValue={(val) => formatCurrency(Number(val))}
                  />
                  <Scorecard
                    label="Total Pedido"
                    value={calculatePedidoTotal()}
                    icon="payments"
                    color="blue"
                    formatValue={(val) => formatCurrency(Number(val))}
                  />
                </ScorecardsGrid>
              )}

              <div className="detalle-info-section">
                <h3>Información General</h3>
                <div className="detalle-info-grid">
                  <div className="detalle-info-item">
                    <span className="info-label">Cliente:</span>
                    <span className="info-value">{selectedPedido.nombreCliente || selectedPedido.codCliente}</span>
                  </div>
                  <div className="detalle-info-item">
                    <span className="info-label">Vendedor:</span>
                    <span className="info-value">{selectedPedido.nombreVendedor || selectedPedido.codVendedor}</span>
                  </div>
                  <div className="detalle-info-item">
                    <span className="info-label">Fecha:</span>
                    <span className="info-value">{formatDate(selectedPedido.fechaAlta)}</span>
                  </div>
                  <div className="detalle-info-item">
                    <span className="info-label">Tipo:</span>
                    <span className="info-value">{selectedPedido.tipoPedido || '-'}</span>
                  </div>
                  {selectedPedido.numeroOC && (
                    <div className="detalle-info-item">
                      <span className="info-label">OC:</span>
                      <span className="info-value">{selectedPedido.numeroOC}</span>
                    </div>
                  )}
                  {selectedPedido.observaciones && (
                    <div className="detalle-info-item full-width">
                      <span className="info-label">Observaciones:</span>
                      <span className="info-value">{selectedPedido.observaciones}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="detalle-items-section">
                <h3>Items del Pedido</h3>
                {loadingDetalle ? (
                  <div className="loading">Cargando detalles...</div>
                ) : (
                  <div className="detalle-table-container">
                    <table className="detalle-table">
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th className="text-right">Cant.</th>
                          <th className="text-right">Bonif.</th>
                          <th className="text-right">P. Lista</th>
                          <th className="text-right">P. Venta</th>
                          <th className="text-right">Desc. %</th>
                          <th className="text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pedidoDetalles.map((detalle, index) => (
                          <tr key={index}>
                            <td>
                              <div className="producto-cell">
                                <span className="producto-codigo">{detalle.codProducto}</span>
                                {detalle.descripcionProducto && (
                                  <span className="producto-desc">{detalle.descripcionProducto}</span>
                                )}
                              </div>
                            </td>
                            <td className="text-right">{detalle.cantidad || 0}</td>
                            <td className="text-right">{detalle.cantBonif || 0}</td>
                            <td className="text-right">{formatCurrency(detalle.precioLista || 0)}</td>
                            <td className="text-right">{formatCurrency(detalle.precioVenta || 0)}</td>
                            <td className="text-right">{(detalle.descuento || 0).toFixed(2)}%</td>
                            <td className="text-right subtotal">
                              {formatCurrency((detalle.cantidad || 0) * (detalle.precioVenta || 0))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="total-row">
                          <td colSpan={6} className="text-right"><strong>Total:</strong></td>
                          <td className="text-right total-amount">
                            <strong>{formatCurrency(calculatePedidoTotal())}</strong>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>Cerrar</button>
              <button
                className="btn btn-primary"
                onClick={handleDuplicarPedido}
                disabled={pedidoDetalles.length === 0}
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

export default PedidosPage;
