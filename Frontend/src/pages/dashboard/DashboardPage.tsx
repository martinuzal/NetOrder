import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import dashboardService from '../../services/dashboardService';
import type { DashboardData } from '../../types/dashboard';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './DashboardPage.css';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await dashboardService.getDashboardData();
      setDashboardData(data);
    } catch (err) {
      setError('Error al cargar los datos del dashboard');
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('es-GT').format(value);
  };

  const COLORS = ['#4f46e5', '#059669', '#dc2626', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return <div className="dashboard-page"><div className="loading">Cargando dashboard...</div></div>;
  }

  if (error) {
    return <div className="dashboard-page"><div className="error">{error}</div></div>;
  }

  if (!dashboardData) {
    return <div className="dashboard-page"><div className="error">No hay datos disponibles</div></div>;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Dashboard de Ventas</h1>
        <p className="dashboard-subtitle">Análisis de performance y métricas clave</p>
      </div>

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Ventas Totales"
          value={formatCurrency(dashboardData.stats.totalSalesAmount)}
          icon="point_of_sale"
          color="blue"
          subtitle={`${formatNumber(dashboardData.stats.totalOrders)} pedidos`}
        />
        <Scorecard
          label="Valor Promedio"
          value={formatCurrency(dashboardData.stats.averageOrderValue)}
          icon="shopping_cart"
          color="green"
          subtitle="por pedido"
        />
        <Scorecard
          label="Tasa de Conversión"
          value={`${dashboardData.stats.conversionRate.toFixed(1)}%`}
          icon="trending_up"
          color="purple"
          subtitle={`${formatNumber(dashboardData.stats.totalVisits)} visitas`}
        />
        <Scorecard
          label="Cobranzas"
          value={formatCurrency(dashboardData.stats.totalCollections)}
          icon="payments"
          color="orange"
          subtitle="recaudado"
        />
        <Scorecard
          label="Devoluciones"
          value={formatNumber(dashboardData.stats.totalReturns)}
          icon="assignment_return"
          color="red"
          subtitle="registradas"
        />
      </ScorecardsGrid>

      {/* Charts */}
      <div className="charts-grid">
        {/* Ventas y Pedidos por Mes - 2/3 Width */}
        <div className="chart-card chart-two-thirds">
          <h2 className="chart-title">Evolución de Ventas y Pedidos</h2>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={dashboardData.salesByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="monthName"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                yAxisId="left"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="totalAmount"
                stroke="#4f46e5"
                strokeWidth={3}
                dot={{ fill: '#4f46e5', r: 4 }}
                activeDot={{ r: 6 }}
                name="Ventas (GTQ)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="totalOrders"
                stroke="#059669"
                strokeWidth={3}
                dot={{ fill: '#059669', r: 4 }}
                activeDot={{ r: 6 }}
                name="Pedidos"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Evolución Ticket Promedio - 1/3 Width */}
        <div className="chart-card chart-one-third">
          <h2 className="chart-title">Evolución del Ticket Promedio</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={dashboardData.salesByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="monthName"
                stroke="#64748b"
                style={{ fontSize: '10px' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                stroke="#64748b"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const avgTicket = payload[0].value as number;
                    return (
                      <div className="custom-tooltip">
                        <p className="label">{label}</p>
                        <p style={{ color: '#8b5cf6' }}>
                          Ticket Promedio: {formatCurrency(avgTicket)}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey={(data) => data.totalAmount / (data.totalOrders || 1)}
                fill="#8b5cf6"
                radius={[8, 8, 0, 0]}
                name="Ticket Promedio"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top 10 Vendedores - Full Width */}
        <div className="chart-card chart-full-width">
          <h2 className="chart-title">Top 10 Vendedores</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={dashboardData.salesByVendor.slice(0, 10)}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                type="number"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
              />
              <YAxis
                type="category"
                dataKey="nombreVendedor"
                stroke="#64748b"
                style={{ fontSize: '11px' }}
                width={90}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar
                dataKey="totalAmount"
                fill="#059669"
                radius={[0, 4, 4, 0]}
                name="Ventas"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top 10 Productos - 1/2 Width */}
        <div className="chart-card chart-half-width">
          <h2 className="chart-title">Top 10 Productos</h2>
          {dashboardData.topProducts && dashboardData.topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={dashboardData.topProducts.slice(0, 10)}
                margin={{ top: 5, right: 20, left: 10, bottom: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="category"
                  dataKey="descripcion"
                  stroke="#64748b"
                  style={{ fontSize: '9px' }}
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                />
                <YAxis
                  type="number"
                  stroke="#64748b"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="custom-tooltip">
                          <p className="label">{data.descripcion}</p>
                          <p style={{ color: '#059669' }}>
                            Ventas: {formatCurrency(data.totalAmount)}
                          </p>
                          <p style={{ color: '#64748b', fontSize: '12px' }}>
                            Cantidad: {formatNumber(data.totalQuantity)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="totalAmount"
                  fill="#059669"
                  radius={[8, 8, 0, 0]}
                  name="Ventas"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data-message">
              <p>No hay datos de productos disponibles</p>
            </div>
          )}
        </div>

        {/* Top 10 Clientes con Mayor Deuda - 1/2 Width */}
        <div className="chart-card chart-half-width">
          <h2 className="chart-title">Top 10 Clientes - Mayor Deuda</h2>
          {dashboardData.topClientesDeuda && dashboardData.topClientesDeuda.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={dashboardData.topClientesDeuda.slice(0, 10)}
                layout="horizontal"
                margin={{ top: 5, right: 20, left: 10, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="category"
                  dataKey="nombreCliente"
                  stroke="#64748b"
                  style={{ fontSize: '10px' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  type="number"
                  stroke="#64748b"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="custom-tooltip">
                          <p className="label">{data.nombreCliente}</p>
                          <p style={{ color: '#dc2626' }}>
                            Deuda: {formatCurrency(data.deudaTotal)}
                          </p>
                          <p style={{ color: '#64748b', fontSize: '12px' }}>
                            Días vencidos: {data.diasVencimiento}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="deudaTotal"
                  fill="#dc2626"
                  radius={[8, 8, 0, 0]}
                  name="Deuda"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data-message">
              <p>No hay datos de deuda disponibles</p>
            </div>
          )}
        </div>

        {/* Top 10 Clientes con Mayor Venta - 1/2 Width */}
        <div className="chart-card chart-half-width">
          <h2 className="chart-title">Top 10 Clientes - Mayor Venta</h2>
          {dashboardData.topClientesVenta && dashboardData.topClientesVenta.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={dashboardData.topClientesVenta.slice(0, 10)}
                layout="horizontal"
                margin={{ top: 5, right: 20, left: 10, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="category"
                  dataKey="nombreCliente"
                  stroke="#64748b"
                  style={{ fontSize: '10px' }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  type="number"
                  stroke="#64748b"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="custom-tooltip">
                          <p className="label">{data.nombreCliente}</p>
                          <p style={{ color: '#4f46e5' }}>
                            Ventas: {formatCurrency(data.totalVentas)}
                          </p>
                          <p style={{ color: '#64748b', fontSize: '12px' }}>
                            Pedidos: {formatNumber(data.cantidadPedidos)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="totalVentas"
                  fill="#4f46e5"
                  radius={[8, 8, 0, 0]}
                  name="Ventas"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data-message">
              <p>No hay datos de ventas por cliente disponibles</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
