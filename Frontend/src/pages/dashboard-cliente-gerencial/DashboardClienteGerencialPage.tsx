import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './DashboardClienteGerencialPage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

interface ClienteDashboard {
  cliente: {
    codCliente: string;
    nombre: string;
    direccion: string | null;
    telefono: string | null;
    email: string | null;
    vendedor: string | null;
  };
  resumenFinanciero: {
    totalDeuda: number;
    totalVencido: number;
    totalAVencer: number;
    limiteCredito: number;
    creditoDisponible: number;
  };
  pedidos: {
    totalPedidos: number;
    pedidosPendientes: number;
    pedidosEntregados: number;
    ultimoPedido: string | null;
  };
  compras: {
    totalCompras: number;
    promedioMensual: number;
    mesActual: number;
    mesAnterior: number;
  };
}

interface EvolucionMensual {
  año: number;
  mes: number;
  nombreMes: string;
  totalCompras: number;
  totalUnidades: number;
  cantidadPedidos: number;
}

interface ProductoMasComprado {
  codProducto: string;
  nombre: string;
  cantidadTotal: number;
  totalCompras: number;
  frecuencia: number;
}

const DashboardClienteGerencialPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const clienteParam = searchParams.get('cliente');
  const [clienteSeleccionado, setClienteSeleccionado] = useState<string>(clienteParam || '');
  const [dashboard, setDashboard] = useState<ClienteDashboard | null>(null);
  const [evolucionMensual, setEvolucionMensual] = useState<EvolucionMensual[]>([]);
  const [productosMasComprados, setProductosMasComprados] = useState<ProductoMasComprado[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadClientes();
  }, []);

  useEffect(() => {
    if (clienteSeleccionado) {
      loadDashboard(clienteSeleccionado);
      loadEvolucionMensual(clienteSeleccionado);
      loadProductosMasComprados(clienteSeleccionado);
    }
  }, [clienteSeleccionado]);

  const loadClientes = async () => {
    try {
      const response = await fetch(`${API_URL}/clientes`);
      const data = await response.json();
      setClientes(data);

      if (clienteParam && data.length > 0) {
        setClienteSeleccionado(clienteParam);
      } else if (data.length > 0) {
        setClienteSeleccionado(data[0].codCliente);
      }
    } catch (error) {
      console.error('Error cargando clientes:', error);
    }
  };

  const loadDashboard = async (codCliente: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/clientes/${codCliente}/dashboard`);
      if (!response.ok) {
        throw new Error('Error al cargar dashboard del cliente');
      }
      const data = await response.json();
      setDashboard(data);
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEvolucionMensual = async (codCliente: string) => {
    try {
      const response = await fetch(`${API_URL}/clientes/${codCliente}/evolucion-mensual`);
      if (response.ok) {
        const data = await response.json();
        console.log('Datos de evolución mensual recibidos:', data);
        console.log('Longitud del array:', data.length);
        setEvolucionMensual(data);
      }
    } catch (error) {
      console.error('Error cargando evolución mensual:', error);
    }
  };

  const loadProductosMasComprados = async (codCliente: string) => {
    try {
      const response = await fetch(`${API_URL}/clientes/${codCliente}/productos-mas-comprados`);
      if (response.ok) {
        const data = await response.json();
        setProductosMasComprados(data);
      }
    } catch (error) {
      console.error('Error cargando productos más comprados:', error);
    }
  };

  const handleClienteChange = (codCliente: string) => {
    setClienteSeleccionado(codCliente);
    setSearchParams({ cliente: codCliente });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ',
      minimumFractionDigits: 2
    }).format(value);
  };

  if (loading && !dashboard) {
    return <div className="loading">Cargando dashboard...</div>;
  }

  console.log('Estado actual en render:');
  console.log('evolucionMensual:', evolucionMensual);
  console.log('evolucionMensual.length:', evolucionMensual.length);
  console.log('productosMasComprados:', productosMasComprados);
  console.log('productosMasComprados.length:', productosMasComprados.length);

  return (
    <div className="dashboard-cliente-gerencial-page">
      <div className="dashboard-header">
        <h1>Dashboard Cliente</h1>
        <select
          className="cliente-selector"
          value={clienteSeleccionado}
          onChange={(e) => handleClienteChange(e.target.value)}
        >
          <option value="">Seleccionar cliente...</option>
          {clientes.map((c) => (
            <option key={c.codCliente} value={c.codCliente}>
              {c.nombre} ({c.codCliente})
            </option>
          ))}
        </select>
      </div>

      {dashboard && (
        <>
          {/* Información del Cliente */}
          <div className="cliente-info-card">
            <div className="cliente-avatar-large">
              <span className="material-icons-outlined">business</span>
            </div>
            <div className="cliente-datos">
              <h2>{dashboard.cliente.nombre}</h2>
              <p className="cliente-codigo">Código: {dashboard.cliente.codCliente}</p>
              {dashboard.cliente.vendedor && (
                <p className="cliente-vendedor">
                  Vendedor: {dashboard.cliente.vendedor}
                </p>
              )}
              {dashboard.cliente.direccion && (
                <p className="cliente-direccion">{dashboard.cliente.direccion}</p>
              )}
              {dashboard.cliente.telefono && (
                <p className="cliente-telefono">Tel: {dashboard.cliente.telefono}</p>
              )}
            </div>
          </div>

          {/* Métricas de Compras */}
          <ScorecardsGrid>
            <Scorecard
              label="Total Compras"
              value={formatCurrency(dashboard.compras.totalCompras)}
              icon="shopping_bag"
              color="blue"
              subtitle="Compras acumuladas"
            />
            <Scorecard
              label="Total Pedidos"
              value={dashboard.pedidos.totalPedidos}
              icon="receipt"
              color="green"
              subtitle="Pedidos realizados"
            />
            <Scorecard
              label="Promedio Mensual"
              value={formatCurrency(dashboard.compras.promedioMensual)}
              icon="trending_up"
              color="purple"
              subtitle="Compras por mes"
            />
            <Scorecard
              label="Mes Actual"
              value={formatCurrency(dashboard.compras.mesActual)}
              icon="today"
              color="cyan"
              subtitle="Compras del mes"
            />
            <Scorecard
              label="Mes Anterior"
              value={formatCurrency(dashboard.compras.mesAnterior)}
              icon="calendar_month"
              color="orange"
              subtitle="Mes pasado"
            />
            <Scorecard
              label="Pedidos Pendientes"
              value={dashboard.pedidos.pedidosPendientes}
              icon="pending"
              color="yellow"
              subtitle="En proceso"
            />
          </ScorecardsGrid>

          {/* Resumen Financiero */}
          <div className="financial-section">
            <h3>
              <span className="material-icons-outlined">account_balance</span>
              Resumen Financiero
            </h3>
            <div className="performance-grid">
              <div className="performance-card">
                <h4>
                  <span className="material-icons-outlined">payment</span>
                  Deuda Total
                </h4>
                <div className="performance-content">
                  <div className="stat-large">
                    <span className="stat-number stat-red">{formatCurrency(dashboard.resumenFinanciero.totalDeuda)}</span>
                  </div>
                </div>
              </div>

              <div className="performance-card">
                <h4>
                  <span className="material-icons-outlined">warning</span>
                  Total Vencido
                </h4>
                <div className="performance-content">
                  <div className="stat-large">
                    <span className="stat-number stat-red">{formatCurrency(dashboard.resumenFinanciero.totalVencido)}</span>
                  </div>
                </div>
              </div>

              <div className="performance-card">
                <h4>
                  <span className="material-icons-outlined">schedule</span>
                  A Vencer
                </h4>
                <div className="performance-content">
                  <div className="stat-large">
                    <span className="stat-number stat-orange">{formatCurrency(dashboard.resumenFinanciero.totalAVencer)}</span>
                  </div>
                </div>
              </div>

              <div className="performance-card">
                <h4>
                  <span className="material-icons-outlined">credit_score</span>
                  Límite de Crédito
                </h4>
                <div className="performance-content">
                  <div className="stat-large">
                    <span className="stat-number">{formatCurrency(dashboard.resumenFinanciero.limiteCredito)}</span>
                  </div>
                </div>
              </div>

              <div className="performance-card">
                <h4>
                  <span className="material-icons-outlined">check_circle</span>
                  Crédito Disponible
                </h4>
                <div className="performance-content">
                  <div className="stat-large">
                    <span className="stat-number stat-green">{formatCurrency(dashboard.resumenFinanciero.creditoDisponible)}</span>
                  </div>
                </div>
              </div>

              {dashboard.pedidos.ultimoPedido && (
                <div className="performance-card">
                  <h4>
                    <span className="material-icons-outlined">schedule</span>
                    Último Pedido
                  </h4>
                  <div className="performance-content">
                    <div className="stat-large">
                      <span className="stat-date">{new Date(dashboard.pedidos.ultimoPedido).toLocaleDateString('es-GT')}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Gráfico de Productos Más Comprados */}
          {productosMasComprados.length > 0 && (
            <div className="chart-section">
              <h3>
                <span className="material-icons-outlined">bar_chart</span>
                Productos Más Comprados (Top 10)
              </h3>
              <div className="bar-chart-container">
                {productosMasComprados.map((producto, index) => {
                  const maxTotal = Math.max(...productosMasComprados.map(p => p.totalCompras));
                  const percentage = (producto.totalCompras / maxTotal) * 100;

                  return (
                    <div key={index} className="bar-chart-item">
                      <div className="bar-chart-label">
                        <span className="product-name">{producto.nombre}</span>
                        <span className="product-value">{formatCurrency(producto.totalCompras)}</span>
                      </div>
                      <div className="bar-chart-bar-container">
                        <div
                          className="bar-chart-bar"
                          style={{ width: `${percentage}%` }}
                          title={`${producto.cantidadTotal} unidades - ${producto.frecuencia} pedidos`}
                        >
                          <span className="bar-chart-quantity">{producto.cantidadTotal} unid.</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Gráfico de Evolución Mensual - Dual (Valores y Unidades) */}
          {evolucionMensual.length > 0 && (
            <div className="chart-section">
              <h3>
                <span className="material-icons-outlined">show_chart</span>
                Evolución de Ventas Mensuales (Valores y Unidades)
              </h3>
              <div className="dual-chart-legend">
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: '#10b981' }}></span>
                  <span className="legend-label">Valores (GTQ)</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ backgroundColor: '#3b82f6' }}></span>
                  <span className="legend-label">Unidades Vendidas</span>
                </div>
              </div>
              <div className="line-chart-container">
                <svg className="line-chart" viewBox="0 0 800 180" preserveAspectRatio="xMidYMid meet">
                  {/* Grid lines */}
                  <g className="grid-lines">
                    {[0, 1, 2, 3].map((i) => (
                      <line
                        key={i}
                        x1="60"
                        y1={20 + i * 35}
                        x2="750"
                        y2={20 + i * 35}
                        stroke="#e5e7eb"
                        strokeWidth="1"
                      />
                    ))}
                  </g>

                  {/* Línea de Valores (Verde) */}
                  {(() => {
                    const maxCompras = Math.max(...evolucionMensual.map(d => d.totalCompras), 1);
                    const pointsValores = evolucionMensual.map((dato, index) => {
                      const x = 60 + (index / Math.max(evolucionMensual.length - 1, 1)) * 690;
                      const y = 125 - ((dato.totalCompras / maxCompras) * 105);
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <g>
                        {evolucionMensual.length > 1 && (
                          <polyline
                            points={pointsValores}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {evolucionMensual.map((dato, index) => {
                          const x = 60 + (index / Math.max(evolucionMensual.length - 1, 1)) * 690;
                          const y = 125 - ((dato.totalCompras / maxCompras) * 105);
                          return (
                            <g key={`valor-${index}`}>
                              <circle
                                cx={x}
                                cy={y}
                                r={evolucionMensual.length === 1 ? "6" : "4"}
                                fill="#10b981"
                                stroke="white"
                                strokeWidth="2"
                              >
                                <title>{formatCurrency(dato.totalCompras)}</title>
                              </circle>
                              <text
                                x={x}
                                y={y - 10}
                                textAnchor="middle"
                                fontSize="7"
                                fill="#10b981"
                                fontWeight="600"
                              >
                                {formatCurrency(dato.totalCompras)}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })()}

                  {/* Línea de Unidades (Azul) */}
                  {(() => {
                    const maxUnidades = Math.max(...evolucionMensual.map(d => d.totalUnidades), 1);
                    const pointsUnidades = evolucionMensual.map((dato, index) => {
                      const x = 60 + (index / Math.max(evolucionMensual.length - 1, 1)) * 690;
                      const y = 125 - ((dato.totalUnidades / maxUnidades) * 105);
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <g>
                        {evolucionMensual.length > 1 && (
                          <polyline
                            points={pointsUnidades}
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeDasharray="5,5"
                          />
                        )}
                        {evolucionMensual.map((dato, index) => {
                          const x = 60 + (index / Math.max(evolucionMensual.length - 1, 1)) * 690;
                          const y = 125 - ((dato.totalUnidades / maxUnidades) * 105);
                          return (
                            <g key={`unidad-${index}`}>
                              <circle
                                cx={x}
                                cy={y}
                                r={evolucionMensual.length === 1 ? "6" : "4"}
                                fill="#3b82f6"
                                stroke="white"
                                strokeWidth="2"
                              >
                                <title>{dato.totalUnidades} unidades</title>
                              </circle>
                              <text
                                x={x}
                                y={y + 18}
                                textAnchor="middle"
                                fontSize="7"
                                fill="#3b82f6"
                                fontWeight="600"
                              >
                                {dato.totalUnidades} unid.
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })()}

                  {/* Etiquetas de Meses */}
                  {evolucionMensual.map((dato, index) => {
                    const x = 60 + (index / Math.max(evolucionMensual.length - 1, 1)) * 690;
                    return (
                      <text
                        key={`label-${index}`}
                        x={x}
                        y={165}
                        textAnchor="middle"
                        fontSize="7"
                        fill="#6b7280"
                      >
                        {dato.nombreMes.substring(0, 3)}
                      </text>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}
        </>
      )}

      {!dashboard && !loading && (
        <div className="empty-state">
          <span className="material-icons-outlined">analytics</span>
          <p>Seleccione un cliente para ver su dashboard</p>
        </div>
      )}
    </div>
  );
};

export default DashboardClienteGerencialPage;
