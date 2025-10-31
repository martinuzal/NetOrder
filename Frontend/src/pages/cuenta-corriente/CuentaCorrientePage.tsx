import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { ClienteConDeuda } from '../../types';
import clienteService from '../../services/clienteService';
import CuentaCorrienteView from '../../components/clientes/CuentaCorriente';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './CuentaCorrientePage.css';

const CuentaCorrientePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clienteFromUrl = searchParams.get('cliente');
  const nombreClienteFromUrl = searchParams.get('nombreCliente');

  const [clientes, setClientes] = useState<ClienteConDeuda[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCliente, setSelectedCliente] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const pageSize = 20;

  useEffect(() => {
    // Si viene un cliente desde la URL, no cargar la lista
    if (!clienteFromUrl) {
      loadClientes();
    }
  }, [pageNumber, clienteFromUrl]);

  const loadClientes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await clienteService.getClientesConDeuda(pageNumber, pageSize);
      setClientes(response.data);
      setTotalPages(response.totalPages);
      setTotalRecords(response.totalCount);
    } catch (err: any) {
      setError('Error al cargar clientes: ' + (err.message || 'Error desconocido'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerDetalle = (codCliente: string) => {
    setSelectedCliente(codCliente);
  };

  const handleVerPedidos = (codCliente: string, nombreCliente: string) => {
    navigate(`/pedidos?cliente=${codCliente}&nombreCliente=${encodeURIComponent(nombreCliente || '')}`);
  };

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return 'Q 0.00';
    return value.toLocaleString('es-GT', {
      style: 'currency',
      currency: 'GTQ',
    });
  };

  // Calcular estadísticas globales
  const calcularEstadisticasGlobales = () => {
    const totalDeudaGeneral = clientes.reduce((sum, c) => sum + c.totalDeuda, 0);
    const totalVencidoGeneral = clientes.reduce((sum, c) => sum + c.totalVencido, 0);
    const clientesConMora = clientes.filter(c => c.totalVencido > 0).length;
    const clientesCriticos = clientes.filter(c => c.diasPromedioVencido > 60).length;

    return {
      totalClientes: totalRecords,
      clientesActivos: clientes.filter(c => c.status).length,
      conDeuda: totalRecords,
      clientesConMora,
      clientesCriticos,
      totalDeudaGeneral,
      totalVencidoGeneral
    };
  };

  const stats = calcularEstadisticasGlobales();

  // Si viene un cliente desde la URL, mostrar solo el detalle
  if (clienteFromUrl) {
    return (
      <div className="cuenta-corriente-page cuenta-corriente-single">
        <div className="page-header">
          <div>
            <h1>Cuenta Corriente</h1>
            <p className="page-subtitle">{nombreClienteFromUrl || clienteFromUrl}</p>
          </div>
        </div>
        <CuentaCorrienteView
          codCliente={clienteFromUrl}
          onClose={() => navigate(-1)}
          isFullPage={true}
        />
      </div>
    );
  }

  if (loading && clientes.length === 0) {
    return <div className="loading">Cargando cuenta corriente...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="cuenta-corriente-page">
      <div className="page-header">
        <div>
          <h1>Cuenta Corriente</h1>
          <p className="page-subtitle">Estado de cuentas de todos los clientes</p>
        </div>
      </div>

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Total Clientes"
          value={stats.totalClientes}
          icon="people"
          color="blue"
          subtitle="en el sistema"
        />
        <Scorecard
          label="Clientes Activos"
          value={stats.clientesActivos}
          icon="check_circle"
          color="green"
          subtitle="con movimientos"
        />
        <Scorecard
          label="Con Deuda"
          value={stats.conDeuda}
          icon="payments"
          color="orange"
          subtitle="clientes con saldo"
        />
        <Scorecard
          label="Con Mora"
          value={stats.clientesConMora}
          icon="warning"
          color="purple"
          subtitle="requieren atención"
        />
        <Scorecard
          label="Críticos"
          value={stats.clientesCriticos}
          icon="schedule"
          color="red"
          subtitle="mora +60 días"
        />
      </ScorecardsGrid>

      {/* Lista de clientes */}
      <div className="clientes-grid">
        {clientes.map((cliente) => (
          <div key={cliente.codCliente} className="cliente-card">
            <div className="cliente-card-header">
              <h3>{cliente.nombre}</h3>
              <p className="cliente-codigo">Código: {cliente.codCliente}</p>
              <div className="cliente-status">
                <span className={`badge ${cliente.activo ? 'badge-success' : 'badge-inactive'}`}>
                  {cliente.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>

            <div className="cliente-card-body">
              <div className="cliente-info-row">
                <div className="cliente-info-item">
                  <span className="info-label">Total Deuda</span>
                  <span className="info-value deuda-total">{formatCurrency(cliente.totalDeuda)}</span>
                </div>

                <div className="cliente-info-item">
                  <span className="info-label">Vencido</span>
                  <span className="info-value deuda-vencida">{formatCurrency(cliente.totalVencido)}</span>
                </div>

                <div className="cliente-info-item">
                  <span className="info-label">A Vencer</span>
                  <span className="info-value deuda-vigente">{formatCurrency(cliente.totalAVencer)}</span>
                </div>

                <div className="cliente-info-item">
                  <span className="info-label">Documentos</span>
                  <span className="info-value">{cliente.cantidadDocumentos}</span>
                </div>

                <div className="cliente-info-item">
                  <span className="info-label">Días Vencido (Prom.)</span>
                  <span className="info-value dias-vencido">{cliente.diasPromedioVencido > 0 ? `${cliente.diasPromedioVencido} días` : '-'}</span>
                </div>

                <div className="cliente-info-item cliente-actions">
                  <button
                    className="btn btn-view-detalle"
                    onClick={() => handleVerDetalle(cliente.codCliente)}
                  >
                    <span className="material-icons-outlined">account_balance_wallet</span> Ver Cta. Cte.
                  </button>
                  <button
                    className="btn btn-view-pedidos"
                    onClick={() => handleVerPedidos(cliente.codCliente, cliente.nombre || '')}
                  >
                    <span className="material-icons-outlined">description</span> Ver Pedidos
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary"
            onClick={() => setPageNumber(pageNumber - 1)}
            disabled={pageNumber === 1}
          >
            ← Anterior
          </button>
          <span className="pagination-info">
            Página {pageNumber} de {totalPages} ({totalRecords} clientes)
          </span>
          <button
            className="btn btn-secondary"
            onClick={() => setPageNumber(pageNumber + 1)}
            disabled={pageNumber === totalPages}
          >
            Siguiente →
          </button>
        </div>
      )}

      {/* Modal de detalle de cuenta corriente */}
      {selectedCliente && (
        <CuentaCorrienteView
          codCliente={selectedCliente}
          onClose={() => setSelectedCliente(null)}
        />
      )}
    </div>
  );
};

export default CuentaCorrientePage;
