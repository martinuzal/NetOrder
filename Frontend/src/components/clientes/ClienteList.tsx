import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Cliente, ClienteFilterDto } from '../../types';
import clienteService from '../../services/clienteService';
import ClienteFilters from './ClienteFilters';
import { Scorecard, ScorecardsGrid } from '../common';
import './ClienteList.css';

interface ClienteListProps {
  onEdit: (cliente: Cliente) => void;
  onViewCuentaCorriente: (codCliente: string) => void;
  onDelete: (codCliente: string) => void;
}

const ClienteList = ({ onEdit, onViewCuentaCorriente, onDelete }: ClienteListProps) => {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<Cliente[]>([]); // Clientes de la página actual
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState<ClienteFilterDto>({
    pageNumber: 1,
    pageSize: 20,
  });

  // Estado para el valor del input de búsqueda (no aplicado aún)
  const [busquedaValue, setBusquedaValue] = useState('');

  const handleBusquedaChange = useCallback((value: string) => {
    setBusquedaValue(value);
  }, []);

  // Cargar clientes del backend con paginación y aplicar filtros client-side
  const loadClientes = async () => {
    setLoading(true);
    setError(null);
    try {
      // Crear filtros para el backend (sin _clientFilters)
      const backendFilters: ClienteFilterDto = {
        pageNumber: filters.pageNumber,
        pageSize: filters.pageSize,
        codVendedor: filters.codVendedor,
      };

      const response = await clienteService.getFiltered(backendFilters);
      let clientesFiltrados = response.data;

      // Aplicar filtros client-side si existen
      const clientFilters = (filters as any)._clientFilters;
      if (clientFilters) {
        clientesFiltrados = clientesFiltrados.filter(cliente => {
          // Filtro por búsqueda (código, nombre o razón social)
          if (clientFilters.busqueda && clientFilters.busqueda.trim() !== '') {
            const busquedaLower = clientFilters.busqueda.toLowerCase();
            const codigo = (cliente.codCliente || '').toLowerCase();
            const nombre = (cliente.nombre || '').toLowerCase();
            const razonSocial = (cliente.razonSocial || '').toLowerCase();

            const coincide = codigo.includes(busquedaLower) ||
                            nombre.includes(busquedaLower) ||
                            razonSocial.includes(busquedaLower);

            if (!coincide) return false;
          }

          // Filtro por zona
          if (clientFilters.zona && clientFilters.zona.trim() !== '') {
            const zonaCliente = cliente.zona || '';
            if (!zonaCliente.toLowerCase().includes(clientFilters.zona.toLowerCase())) {
              return false;
            }
          }

          // Filtro por estado
          if (clientFilters.estado) {
            if (clientFilters.estado === 'activo') {
              if (cliente.status === true) return false;
            } else if (clientFilters.estado === 'inactivo') {
              if (!cliente.status || cliente.status === false) return false;
            }
          }

          // Filtro por email
          if (clientFilters.tieneEmail) {
            const tieneEmailCliente = cliente.mail && cliente.mail.trim() !== '';
            if (clientFilters.tieneEmail === 'si' && !tieneEmailCliente) return false;
            if (clientFilters.tieneEmail === 'no' && tieneEmailCliente) return false;
          }

          // Filtro por teléfono
          if (clientFilters.tieneTelefono) {
            const tieneTelefonoCliente = cliente.telefono && cliente.telefono.trim() !== '';
            if (clientFilters.tieneTelefono === 'si' && !tieneTelefonoCliente) return false;
            if (clientFilters.tieneTelefono === 'no' && tieneTelefonoCliente) return false;
          }

          return true;
        });
      }

      setClientes(clientesFiltrados);
      setTotalCount(response.totalCount);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError('Error al cargar los clientes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar clientes cuando cambian los filtros (incluyendo _clientFilters que contiene la búsqueda aplicada)
  useEffect(() => {
    loadClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters)]);

  const handleFilterChange = useCallback((newFilters: Partial<ClienteFilterDto>) => {
    setFilters(prevFilters => ({ ...prevFilters, ...newFilters, pageNumber: 1 }));
  }, []);

  const handlePageChange = (newPage: number) => {
    setFilters(prevFilters => ({ ...prevFilters, pageNumber: newPage }));
  };

  const handleDelete = async (codCliente: string) => {
    if (window.confirm('¿Está seguro de que desea eliminar este cliente?')) {
      try {
        await clienteService.delete(codCliente);
        loadClientes();
      } catch (err) {
        alert('Error al eliminar el cliente');
        console.error(err);
      }
    }
  };

  const handleVerPedidos = (codCliente: string, nombreCliente: string) => {
    navigate(`/pedidos?cliente=${codCliente}&nombreCliente=${encodeURIComponent(nombreCliente)}`);
  };

  const handleCargarPedido = (codCliente: string, nombreCliente: string) => {
    navigate(`/carga-pedidos?cliente=${codCliente}&nombreCliente=${encodeURIComponent(nombreCliente)}`);
  };

  const handleVerDashboard = (codCliente: string) => {
    navigate(`/dashboard-cliente-gerencial?cliente=${codCliente}`);
  };

  const handleSeleccionarCliente = (cliente: Cliente) => {
    const clienteData = {
      codCliente: cliente.codCliente,
      nombre: cliente.razonSocial || cliente.nombre || cliente.codCliente
    };
    localStorage.setItem('clienteSeleccionado', JSON.stringify(clienteData));
    // Disparar evento para que el Sidebar se entere del cambio
    window.dispatchEvent(new Event('clienteSeleccionado'));
    // Mostrar mensaje de confirmación
    alert(`Cliente "${clienteData.nombre}" seleccionado correctamente para operaciones`);
  };

  // Calcular estadísticas para scorecards (basadas en todos los clientes, no solo la página actual)
  const calcularEstadisticas = () => {
    // Usar totalCount del backend para estadísticas generales
    const totalClientes = totalCount;
    const conEmail = clientes.filter(c => c.mail && c.mail.trim() !== '').length;
    const conTelefono = clientes.filter(c => c.telefono && c.telefono.trim() !== '').length;
    const activos = clientes.filter(c => !c.status || c.status === false).length;
    const inactivos = clientes.filter(c => c.status === true).length;

    return {
      totalClientes,
      conEmail,
      conTelefono,
      activos,
      inactivos
    };
  };

  const stats = calcularEstadisticas();

  if (loading) return <div className="loading">Cargando clientes...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="cliente-list">
      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Total Clientes"
          value={stats.totalClientes}
          icon="people"
          color="blue"
          subtitle="registrados"
        />
        <Scorecard
          label="Activos"
          value={stats.activos}
          icon="check_circle"
          color="green"
          subtitle="en operación"
        />
        <Scorecard
          label="Con Email"
          value={stats.conEmail}
          icon="email"
          color="orange"
          subtitle="configurados"
        />
        <Scorecard
          label="Con Teléfono"
          value={stats.conTelefono}
          icon="phone"
          color="purple"
          subtitle="registrados"
        />
        <Scorecard
          label="Inactivos"
          value={stats.inactivos}
          icon="pause_circle"
          color="red"
          subtitle="suspendidos"
        />
      </ScorecardsGrid>

      <ClienteFilters
        onFilterChange={handleFilterChange}
        busquedaValue={busquedaValue}
        onBusquedaChange={handleBusquedaChange}
      />

      {/* Lista de Clientes en Cards */}
      <div className="clientes-grid">
        {clientes.map((cliente) => (
          <div key={cliente.codCliente} className="cliente-card">
            <div className="cliente-card-header">
              <div>
                <h3>{cliente.razonSocial || cliente.nombre || 'Sin nombre'}</h3>
                <p className="cliente-codigo">Código: {cliente.codCliente}</p>
              </div>
              <div className="cliente-status">
                {!cliente.status || cliente.status === false ? (
                  <span className="badge badge-success">Activo</span>
                ) : (
                  <span className="badge badge-inactive">Inactivo</span>
                )}
              </div>
            </div>

            <div className="cliente-card-body">
              <div className="cliente-info-row">
                <div className="cliente-info-item">
                  <span className="info-label">Nombre</span>
                  <span className="info-value">{cliente.nombre || '-'}</span>
                </div>
                <div className="cliente-info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">{cliente.mail || 'No registrado'}</span>
                </div>
                <div className="cliente-info-item">
                  <span className="info-label">Teléfono</span>
                  <span className="info-value">{cliente.telefono || 'No registrado'}</span>
                </div>
                <div className="cliente-info-item">
                  <span className="info-label">Vendedor</span>
                  <span className="info-value">{cliente.nombreVendedor || cliente.codVendedor || '-'}</span>
                </div>
                <div className="cliente-info-item cliente-actions">
                  <button
                    className="btn btn-icon btn-select"
                    onClick={() => handleSeleccionarCliente(cliente)}
                    title="Seleccionar para operaciones"
                  >
                    <span className="material-icons-outlined">person_pin</span>
                  </button>
                  <button
                    className="btn btn-icon btn-cargar-pedido"
                    onClick={() => handleCargarPedido(cliente.codCliente, cliente.razonSocial || cliente.nombre || cliente.codCliente)}
                    title="Cargar Pedido"
                  >
                    <span className="material-icons-outlined">add_shopping_cart</span>
                  </button>
                  <button
                    className="btn btn-icon btn-view-pedidos"
                    onClick={() => handleVerPedidos(cliente.codCliente, cliente.razonSocial || cliente.nombre || cliente.codCliente)}
                    title="Ver Pedidos"
                  >
                    <span className="material-icons-outlined">description</span>
                  </button>
                  <button
                    className="btn btn-icon btn-dashboard"
                    onClick={() => handleVerDashboard(cliente.codCliente)}
                    title="Ver Dashboard"
                  >
                    <span className="material-icons-outlined">analytics</span>
                  </button>
                  <button
                    className="btn btn-icon btn-cuenta"
                    onClick={() => onViewCuentaCorriente(cliente.codCliente)}
                    title="Cuenta Corriente"
                  >
                    <span className="material-icons-outlined">account_balance_wallet</span>
                  </button>
                  <button
                    className="btn btn-icon btn-edit"
                    onClick={() => onEdit(cliente)}
                    title="Editar"
                  >
                    <span className="material-icons-outlined">edit</span>
                  </button>
                  <button
                    className="btn btn-icon btn-delete"
                    onClick={() => handleDelete(cliente.codCliente)}
                    title="Eliminar"
                  >
                    <span className="material-icons-outlined">delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {clientes.length === 0 && !loading && (
        <div className="empty-state">
          <p>No se encontraron clientes</p>
        </div>
      )}

      <div className="pagination">
        <button
          className="btn btn-secondary"
          disabled={filters.pageNumber === 1}
          onClick={() => handlePageChange(filters.pageNumber! - 1)}
        >
          ← Anterior
        </button>
        <span className="pagination-info">
          Página {filters.pageNumber} de {totalPages} ({totalCount} clientes)
        </span>
        <button
          className="btn btn-secondary"
          disabled={filters.pageNumber === totalPages}
          onClick={() => handlePageChange(filters.pageNumber! + 1)}
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
};

export default ClienteList;
