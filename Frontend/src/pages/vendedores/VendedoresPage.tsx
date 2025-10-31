import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import vendedorService from '../../services/vendedorService';
import type { Vendedor } from '../../types/administracion';
import { Scorecard, ScorecardsGrid } from '../../components/common';
import './VendedoresPage.css';

const VendedoresPage = () => {
  const navigate = useNavigate();
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [loading, setLoading] = useState(false);
  const [editando, setEditando] = useState<Vendedor | null>(null);
  const [form, setForm] = useState({ codVendedor: '', nombre: '', codLab: '', telefono: '', email: '' });
  const [showForm, setShowForm] = useState(false);
  const [objetivosPorVendedor, setObjetivosPorVendedor] = useState<Record<string, number>>({});

  useEffect(() => { loadVendedores(); }, []);

  // Generar objetivos aleatorios cuando cambien los vendedores
  useEffect(() => {
    const nuevosObjetivos: Record<string, number> = {};
    vendedores.forEach(v => {
      if (!objetivosPorVendedor[v.codVendedor]) {
        nuevosObjetivos[v.codVendedor] = Math.floor(Math.random() * 40 + 60); // 60-100%
      } else {
        nuevosObjetivos[v.codVendedor] = objetivosPorVendedor[v.codVendedor];
      }
    });
    setObjetivosPorVendedor(nuevosObjetivos);
  }, [vendedores]);

  const loadVendedores = async () => {
    setLoading(true);
    try {
      setVendedores(await vendedorService.getAll());
    } catch (err: any) {
      alert('Error: ' + (err.message || 'Error desconocido'));
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editando) {
        await vendedorService.update(editando.codVendedor, { nombre: form.nombre, codLab: form.codLab, telefono: form.telefono, email: form.email });
      } else {
        await vendedorService.create(form);
      }
      setForm({ codVendedor: '', nombre: '', codLab: '', telefono: '', email: '' });
      setEditando(null);
      setShowForm(false);
      loadVendedores();
    } catch (err: any) {
      alert('Error al guardar: ' + (err.message || 'Error desconocido'));
    }
  };

  const handleEdit = (v: Vendedor) => {
    setEditando(v);
    setForm({ codVendedor: v.codVendedor, nombre: v.nombre || '', codLab: v.codLab || '', telefono: v.telefono || '', email: v.email || '' });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar vendedor?')) {
      try {
        await vendedorService.delete(id);
        loadVendedores();
      } catch (err: any) {
        alert('Error al eliminar');
      }
    }
  };

  const handleNuevo = () => {
    setEditando(null);
    setForm({ codVendedor: '', nombre: '', codLab: '', telefono: '', email: '' });
    setShowForm(true);
  };

  const handleCancelar = () => {
    setEditando(null);
    setForm({ codVendedor: '', nombre: '', codLab: '', telefono: '', email: '' });
    setShowForm(false);
  };

  const handleVerPedidos = (codVendedor: string, nombreVendedor: string) => {
    navigate(`/pedidos?vendedor=${codVendedor}&nombreVendedor=${encodeURIComponent(nombreVendedor)}`);
  };

  const handleVerDashboard = (codVendedor: string) => {
    navigate(`/dashboard-vendedor?vendedor=${codVendedor}`);
  };

  // Calcular estadísticas para scorecards
  const calcularEstadisticas = () => {
    const totalVendedores = vendedores.length;
    const conEmail = vendedores.filter(v => v.email && v.email.trim() !== '').length;
    const conTelefono = vendedores.filter(v => v.telefono && v.telefono.trim() !== '').length;
    const activos = vendedores.filter(v => !v.status || v.status === false).length;
    const inactivos = vendedores.filter(v => v.status === true).length;

    return {
      totalVendedores,
      conEmail,
      conTelefono,
      activos,
      inactivos
    };
  };

  const stats = calcularEstadisticas();

  if (loading) return <div className="loading">Cargando vendedores...</div>;

  return (
    <div className="vendedores-page">
      <div className="vendedores-header">
        <div>
          <h1>Vendedores</h1>
          <p className="vendedores-subtitle">{stats.totalVendedores} vendedores registrados</p>
        </div>
        <button className="btn btn-primary" onClick={handleNuevo}>
          + Nuevo
        </button>
      </div>

      {/* Scorecards */}
      <ScorecardsGrid>
        <Scorecard
          label="Total Vendedores"
          value={stats.totalVendedores}
          icon="badge"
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

      {/* Formulario Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={handleCancelar}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editando ? 'Editar Vendedor' : 'Nuevo Vendedor'}</h2>
              <button className="modal-close" onClick={handleCancelar}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Código Vendedor</label>
                  <input
                    type="text"
                    value={form.codVendedor}
                    onChange={e => setForm({...form, codVendedor: e.target.value})}
                    placeholder="Código"
                    disabled={!!editando}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Nombre</label>
                  <input
                    type="text"
                    value={form.nombre}
                    onChange={e => setForm({...form, nombre: e.target.value})}
                    placeholder="Nombre completo"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={form.telefono}
                    onChange={e => setForm({...form, telefono: e.target.value})}
                    placeholder="Número de teléfono"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCancelar}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de Vendedores */}
      <div className="vendedores-list">
        {vendedores.map((vendedor) => (
          <div key={vendedor.codVendedor} className="vendedor-item">
            <div className="vendedor-avatar-small">
              <span className="material-icons-outlined">person</span>
            </div>

            <div className="vendedor-info">
              <div className="vendedor-nombre-row">
                <h3>{vendedor.nombre || 'Sin nombre'}</h3>
                {!vendedor.status || vendedor.status === false ? (
                  <span className="badge badge-success">Activo</span>
                ) : (
                  <span className="badge badge-inactive">Inactivo</span>
                )}
              </div>
              <p className="vendedor-codigo">Código: {vendedor.codVendedor}</p>
            </div>

            <div className="vendedor-detalles">
              <div className="detalle-item">
                <span className="material-icons-outlined">email</span>
                <span>{vendedor.email || 'No registrado'}</span>
              </div>
              <div className="detalle-item">
                <span className="material-icons-outlined">phone</span>
                <span>{vendedor.telefono || 'No registrado'}</span>
              </div>
              <div className="detalle-item">
                <span className="material-icons-outlined">science</span>
                <span>{vendedor.codLab || 'Sin laboratorio'}</span>
              </div>
            </div>

            <div className="vendedor-acciones">
              <button
                className="btn-icon btn-icon-dashboard"
                onClick={() => handleVerDashboard(vendedor.codVendedor)}
                title="Ver Dashboard"
              >
                <span className="material-icons-outlined">analytics</span>
              </button>
              <button
                className="btn-icon btn-icon-view"
                onClick={() => handleVerPedidos(vendedor.codVendedor, vendedor.nombre || vendedor.codVendedor)}
                title="Ver Pedidos"
              >
                <span className="material-icons-outlined">description</span>
              </button>
              <button
                className="btn-icon btn-icon-edit"
                onClick={() => handleEdit(vendedor)}
                title="Editar"
              >
                <span className="material-icons-outlined">edit</span>
              </button>
              <button
                className="btn-icon btn-icon-delete"
                onClick={() => handleDelete(vendedor.codVendedor)}
                title="Eliminar"
              >
                <span className="material-icons-outlined">delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {vendedores.length === 0 && (
        <div className="empty-state">
          <p>No hay vendedores registrados</p>
          <button className="btn btn-primary" onClick={handleNuevo}>
            + Agregar primer vendedor
          </button>
        </div>
      )}
    </div>
  );
};

export default VendedoresPage;
