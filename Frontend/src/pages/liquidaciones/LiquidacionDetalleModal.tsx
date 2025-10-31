import { useState, useEffect } from 'react';
import type { LiquidacionDetalle } from '../../types/liquidacion';
import liquidacionService from '../../services/liquidacionService';
import './LiquidacionDetalleModal.css';

interface Props {
  codRendicion: number;
  onClose: () => void;
}

const LiquidacionDetalleModal = ({ codRendicion, onClose }: Props) => {
  const [detalle, setDetalle] = useState<LiquidacionDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'valores' | 'recibos'>('valores');

  useEffect(() => {
    const loadDetalle = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await liquidacionService.getDetalle(codRendicion);
        setDetalle(data);
      } catch (err: any) {
        setError('Error al cargar el detalle: ' + (err.message || 'Error desconocido'));
      } finally {
        setLoading(false);
      }
    };

    loadDetalle();
  }, [codRendicion]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-AR');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
    }).format(amount);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content liquidacion-detalle-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Detalle de Liquidación #{codRendicion}</h2>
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
                  <span className="info-label">Código Rendición</span>
                  <span className="info-value">{detalle.codRendicion}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Código Instalación</span>
                  <span className="info-value">{detalle.codInstalacion}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Vendedor</span>
                  <span className="info-value">
                    {detalle.nombreVendedor || detalle.codVendedor || '-'}
                  </span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Fecha Rendición</span>
                  <span className="info-value">{formatDate(detalle.fechaRendicion)}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Total Valores</span>
                  <span className="info-value total-amount">{formatCurrency(detalle.totalValores)}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Cantidad Recibos</span>
                  <span className="info-value">{detalle.cantRecibos}</span>
                </div>
                <div className="detalle-info-item">
                  <span className="info-label">Estado</span>
                  <span className={`info-value badge ${detalle.exported ? 'badge-exported' : 'badge-pending'}`}>
                    {detalle.exported ? 'Exportado' : 'Pendiente'}
                  </span>
                </div>
              </div>

              {/* Tabs */}
              <div className="detalle-tabs">
                <button
                  className={`tab-button ${activeTab === 'valores' ? 'active' : ''}`}
                  onClick={() => setActiveTab('valores')}
                >
                  <span className="material-icons-outlined">payments</span>
                  Valores ({detalle.valores.length})
                </button>
                <button
                  className={`tab-button ${activeTab === 'recibos' ? 'active' : ''}`}
                  onClick={() => setActiveTab('recibos')}
                >
                  <span className="material-icons-outlined">receipt</span>
                  Recibos ({detalle.recibos.length})
                </button>
              </div>

              {/* Tab Content */}
              <div className="detalle-tab-content">
                {activeTab === 'valores' && (
                  <div className="valores-list">
                    {detalle.valores.length === 0 ? (
                      <div className="empty-message">No hay valores registrados</div>
                    ) : (
                      <table className="detalle-table">
                        <thead>
                          <tr>
                            <th>Item</th>
                            <th>Forma de Pago</th>
                            <th>Importe</th>
                            <th>Fecha</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detalle.valores.map((valor, index) => (
                            <tr key={`${valor.item}-${index}`}>
                              <td>{valor.item}</td>
                              <td>{valor.codFormaPago || '-'}</td>
                              <td className="amount">{formatCurrency(valor.importe)}</td>
                              <td>{formatDate(valor.fecha)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={2}><strong>Total</strong></td>
                            <td className="amount"><strong>
                              {formatCurrency(detalle.valores.reduce((sum, v) => sum + v.importe, 0))}
                            </strong></td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    )}
                  </div>
                )}

                {activeTab === 'recibos' && (
                  <div className="recibos-list">
                    {detalle.recibos.length === 0 ? (
                      <div className="empty-message">No hay recibos registrados</div>
                    ) : (
                      <table className="detalle-table">
                        <thead>
                          <tr>
                            <th>Nro. Recibo</th>
                            <th>Importe</th>
                            <th>Fecha</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detalle.recibos.map((recibo, index) => (
                            <tr key={`${recibo.nroRecibo}-${index}`}>
                              <td>{recibo.nroRecibo}</td>
                              <td className="amount">{formatCurrency(recibo.importe)}</td>
                              <td>{formatDate(recibo.fecha)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td><strong>Total</strong></td>
                            <td className="amount"><strong>
                              {formatCurrency(detalle.recibos.reduce((sum, r) => sum + r.importe, 0))}
                            </strong></td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    )}
                  </div>
                )}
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

export default LiquidacionDetalleModal;
