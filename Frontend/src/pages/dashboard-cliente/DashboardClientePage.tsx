import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './DashboardClientePage.css';

interface DashboardData {
  cliente: {
    codCliente: string;
    nombre: string;
    direccion: string;
    telefono: string;
    email: string;
    vendedor: string;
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
    ultimoPedido: string;
  };
  compras: {
    totalCompras: number;
    promedioMensual: number;
    mesActual: number;
    mesAnterior: number;
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

const DashboardClientePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clienteFromUrl = searchParams.get('cliente');
  const nombreClienteFromUrl = searchParams.get('nombreCliente');

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (clienteFromUrl) {
      loadDashboardData();
    }
  }, [clienteFromUrl]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/clientes/${clienteFromUrl}/dashboard`);
      if (!response.ok) throw new Error('Error al cargar dashboard');
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      setError('Error al cargar el dashboard del cliente');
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
    return new Date(dateString).toLocaleDateString('es-GT');
  };

  if (!clienteFromUrl) {
    return (
      <div className="dashboard-cliente-page">
        <div className="error-message">
          <span className="material-icons-outlined">info</span>
          <p>Seleccione un cliente desde el menú lateral</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard-cliente-page">
        <div className="loading">Cargando dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-cliente-page">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!dashboardData) return null;

  const porcentajeCredito = dashboardData.resumenFinanciero.limiteCredito > 0
    ? Math.round((dashboardData.resumenFinanciero.creditoDisponible / dashboardData.resumenFinanciero.limiteCredito) * 100)
    : 0;

  return (
    <div className="dashboard-cliente-page">
      <div className="page-header">
        <div>
          <h1>Dashboard del Cliente</h1>
          <p className="page-subtitle">{nombreClienteFromUrl || dashboardData.cliente.nombre}</p>
        </div>
      </div>

      {/* Información del Cliente */}
      <div className="cliente-info-card">
        <h2>
          <span className="material-icons-outlined">person</span>
          Información del Cliente
        </h2>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Código</span>
            <span className="info-value">{dashboardData.cliente.codCliente}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Dirección</span>
            <span className="info-value">{dashboardData.cliente.direccion || '-'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Teléfono</span>
            <span className="info-value">{dashboardData.cliente.telefono || '-'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Email</span>
            <span className="info-value">{dashboardData.cliente.email || '-'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Vendedor</span>
            <span className="info-value">{dashboardData.cliente.vendedor || '-'}</span>
          </div>
        </div>
      </div>

      {/* Resumen Financiero */}
      <div className="section-header">
        <h2>
          <span className="material-icons-outlined">account_balance_wallet</span>
          Resumen Financiero
        </h2>
      </div>
      <ScorecardsGrid>
        <Scorecard
          label="Total Deuda"
          value={formatCurrency(dashboardData.resumenFinanciero.totalDeuda)}
          icon="payments"
          color="blue"
          subtitle="Deuda total actual"
        />
        <Scorecard
          label="Total Vencido"
          value={formatCurrency(dashboardData.resumenFinanciero.totalVencido)}
          icon="warning"
          color="red"
          subtitle="Pagos atrasados"
        />
        <Scorecard
          label="Total a Vencer"
          value={formatCurrency(dashboardData.resumenFinanciero.totalAVencer)}
          icon="event"
          color="green"
          subtitle="Pagos pendientes"
        />
        <Scorecard
          label="Límite de Crédito"
          value={formatCurrency(dashboardData.resumenFinanciero.limiteCredito)}
          icon="credit_card"
          color="purple"
          subtitle="Crédito autorizado"
        />
        <Scorecard
          label="Crédito Disponible"
          value={formatCurrency(dashboardData.resumenFinanciero.creditoDisponible)}
          icon="account_balance"
          color={porcentajeCredito > 50 ? 'green' : porcentajeCredito > 20 ? 'orange' : 'red'}
          subtitle={`${porcentajeCredito}% disponible`}
        />
      </ScorecardsGrid>

      {/* Pedidos y Compras */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h2>
            <span className="material-icons-outlined">shopping_cart</span>
            Pedidos
          </h2>
          <div className="card-content">
            <div className="stat-row">
              <span className="stat-label">Total de Pedidos</span>
              <span className="stat-value primary">{dashboardData.pedidos.totalPedidos}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Pedidos Pendientes</span>
              <span className="stat-value warning">{dashboardData.pedidos.pedidosPendientes}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Pedidos Entregados</span>
              <span className="stat-value success">{dashboardData.pedidos.pedidosEntregados}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Último Pedido</span>
              <span className="stat-value">{formatDate(dashboardData.pedidos.ultimoPedido)}</span>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <h2>
            <span className="material-icons-outlined">trending_up</span>
            Compras
          </h2>
          <div className="card-content">
            <div className="stat-row">
              <span className="stat-label">Total Compras (Año)</span>
              <span className="stat-value primary">{formatCurrency(dashboardData.compras.totalCompras)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Promedio Mensual</span>
              <span className="stat-value">{formatCurrency(dashboardData.compras.promedioMensual)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Mes Actual</span>
              <span className="stat-value success">{formatCurrency(dashboardData.compras.mesActual)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Mes Anterior</span>
              <span className="stat-value">{formatCurrency(dashboardData.compras.mesAnterior)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Acciones Rápidas */}
      <div className="quick-actions">
        <h2>
          <span className="material-icons-outlined">flash_on</span>
          Acciones Rápidas
        </h2>
        <div className="actions-grid">
          <button
            className="action-btn"
            onClick={() => navigate(`/carga-pedidos?cliente=${clienteFromUrl}&nombreCliente=${nombreClienteFromUrl}`)}
          >
            <span className="material-icons-outlined">add_shopping_cart</span>
            <span>Crear Pedido</span>
          </button>
          <button
            className="action-btn"
            onClick={() => navigate(`/cliente/cuenta-corriente?cliente=${clienteFromUrl}&nombreCliente=${nombreClienteFromUrl}`)}
          >
            <span className="material-icons-outlined">account_balance_wallet</span>
            <span>Ver Cuenta Corriente</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardClientePage;
