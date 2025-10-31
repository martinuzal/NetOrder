import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './DashboardVendedorPage.css';

interface VendedorDashboard {
  vendedor: {
    codVendedor: string;
    nombre: string;
    email: string | null;
    telefono: string | null;
    codLab: string | null;
  };
  metricas: {
    totalVentas: number;
    totalPedidos: number;
    ticketPromedio: number;
    clientesActivos: number;
    pedidosPendientes: number;
    tasaConversion: number;
  };
  ventasMensuales: {
    año: number;
    mes: number;
    nombreMes: string;
    ventas: number;
    pedidos: number;
  }[];
  performance: {
    ranking: number;
    totalVendedores: number;
    diasUltimoPedido: number | null;
    rachaActivaDias: number;
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

const DashboardVendedorPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const vendedorParam = searchParams.get('vendedor');

  const [vendedores, setVendedores] = useState<any[]>([]);
  const [vendedorSeleccionado, setVendedorSeleccionado] = useState<string>(vendedorParam || '');
  const [dashboard, setDashboard] = useState<VendedorDashboard | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVendedores();
  }, []);

  useEffect(() => {
    if (vendedorSeleccionado) {
      loadDashboard(vendedorSeleccionado);
    }
  }, [vendedorSeleccionado]);

  const loadVendedores = async () => {
    try {
      const response = await fetch(`${API_URL}/vendedores`);
      const data = await response.json();
      setVendedores(data);

      // Si hay vendedor en URL, seleccionarlo
      if (vendedorParam && data.length > 0) {
        setVendedorSeleccionado(vendedorParam);
      } else if (data.length > 0) {
        setVendedorSeleccionado(data[0].codVendedor);
      }
    } catch (error) {
      console.error('Error cargando vendedores:', error);
    }
  };

  const loadDashboard = async (codVendedor: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/vendedores/${codVendedor}/dashboard`);
      if (!response.ok) {
        throw new Error('Error al cargar dashboard del vendedor');
      }
      const data = await response.json();
      setDashboard(data);
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVendedorChange = (codVendedor: string) => {
    setVendedorSeleccionado(codVendedor);
    setSearchParams({ vendedor: codVendedor });
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    });
  };

  if (loading && !dashboard) {
    return <div className="loading">Cargando dashboard...</div>;
  }

  return (
    <div className="dashboard-vendedor-page">
      <div className="page-header">
        <div>
          <h1>Dashboard del Vendedor</h1>
          <p className="page-subtitle">Análisis de performance individual</p>
        </div>

        <div className="vendedor-selector">
          <label>Seleccionar vendedor:</label>
          <select
            value={vendedorSeleccionado}
            onChange={(e) => handleVendedorChange(e.target.value)}
            className="vendedor-select"
          >
            {vendedores.map((v) => (
              <option key={v.codVendedor} value={v.codVendedor}>
                {v.nombre} ({v.codVendedor})
              </option>
            ))}
          </select>
        </div>
      </div>

      {dashboard && (
        <>
          {/* Información del Vendedor */}
          <div className="vendedor-info-card">
            <div className="vendedor-avatar-large">
              <span className="material-icons-outlined">person</span>
            </div>
            <div className="vendedor-datos">
              <h2>{dashboard.vendedor.nombre}</h2>
              <p className="vendedor-codigo">Código: {dashboard.vendedor.codVendedor}</p>
              <div className="vendedor-contacto">
                {dashboard.vendedor.email && (
                  <span>
                    <span className="material-icons-outlined">email</span>
                    {dashboard.vendedor.email}
                  </span>
                )}
                {dashboard.vendedor.telefono && (
                  <span>
                    <span className="material-icons-outlined">phone</span>
                    {dashboard.vendedor.telefono}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Métricas Principales */}
          <ScorecardsGrid>
            <Scorecard
              label="Total Ventas"
              value={formatCurrency(dashboard.metricas.totalVentas)}
              icon="payments"
              color="blue"
              subtitle="Ventas totales"
            />
            <Scorecard
              label="Total Pedidos"
              value={dashboard.metricas.totalPedidos}
              icon="shopping_cart"
              color="green"
              subtitle="Pedidos realizados"
            />
            <Scorecard
              label="Ticket Promedio"
              value={formatCurrency(dashboard.metricas.ticketPromedio)}
              icon="receipt"
              color="purple"
              subtitle="Por pedido"
            />
            <Scorecard
              label="Clientes Activos"
              value={dashboard.metricas.clientesActivos}
              icon="people"
              color="orange"
              subtitle="Clientes únicos"
            />
            <Scorecard
              label="Pedidos Pendientes"
              value={dashboard.metricas.pedidosPendientes}
              icon="pending"
              color="red"
              subtitle="En proceso"
            />
            <Scorecard
              label="Tasa de Conversión"
              value={`${dashboard.metricas.tasaConversion.toFixed(1)}%`}
              icon="trending_up"
              color="green"
              subtitle="Efectividad"
            />
          </ScorecardsGrid>

          {/* Gráfico de Ventas Mensuales */}
          <div className="ventas-chart-section">
            <h3>
              <span className="material-icons-outlined">bar_chart</span>
              Ventas Mensuales
            </h3>
            <div className="chart-container">
              {dashboard.ventasMensuales.map((dato, index) => {
                const maxVentas = Math.max(...dashboard.ventasMensuales.map(d => d.ventas));
                const altura = maxVentas > 0 ? (dato.ventas / maxVentas) * 100 : 0;

                return (
                  <div key={index} className="chart-bar-group">
                    <div
                      className="chart-bar"
                      style={{ height: `${altura}%` }}
                      title={`${dato.nombreMes}: ${formatCurrency(dato.ventas)}`}
                    >
                      <span className="bar-value">{formatCurrency(dato.ventas)}</span>
                    </div>
                    <span className="chart-label">{dato.nombreMes}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Resumen de Performance */}
          <div className="performance-grid">
            <div className="performance-card">
              <h3>
                <span className="material-icons-outlined">star</span>
                Ranking
              </h3>
              <div className="performance-content">
                <div className="rank-badge">
                  <span className="rank-number">#{dashboard.performance.ranking}</span>
                  <span className="rank-label">de {dashboard.performance.totalVendedores} vendedores</span>
                </div>
              </div>
            </div>

            <div className="performance-card">
              <h3>
                <span className="material-icons-outlined">schedule</span>
                Último Pedido
              </h3>
              <div className="performance-content">
                <p className="last-order">
                  {dashboard.performance.diasUltimoPedido !== null
                    ? `Hace ${dashboard.performance.diasUltimoPedido} días`
                    : 'Sin pedidos'}
                </p>
              </div>
            </div>

            <div className="performance-card">
              <h3>
                <span className="material-icons-outlined">local_fire_department</span>
                Racha Activa
              </h3>
              <div className="performance-content">
                <p className="streak">{dashboard.performance.rachaActivaDias} días consecutivos</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardVendedorPage;
