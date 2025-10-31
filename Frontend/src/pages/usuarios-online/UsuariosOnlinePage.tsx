import { useState, useEffect } from 'react';
import { usuarioOnlineService } from '../../services/usuarioOnlineService';
import type { UsuarioOnline, UsuarioOnlineCreate, UsuarioOnlineUpdate } from '../../types/usuarioOnline';
import '../bancos/BancosPage.css';

function UsuariosOnlinePage() {
  const [usuarios, setUsuarios] = useState<UsuarioOnline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<UsuarioOnline | null>(null);
  const [formData, setFormData] = useState<UsuarioOnlineCreate>({
    name: '',
    password: '',
    mail: '',
  });

  useEffect(() => {
    loadUsuarios();
  }, []);

  const loadUsuarios = async () => {
    try {
      setLoading(true);
      const data = await usuarioOnlineService.getAll();
      setUsuarios(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar usuarios online');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (usuario?: UsuarioOnline) => {
    if (usuario) {
      setEditingUsuario(usuario);
      setFormData({
        name: usuario.name || '',
        password: '',
        mail: usuario.mail || '',
      });
    } else {
      setEditingUsuario(null);
      setFormData({ name: '', password: '', mail: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUsuario(null);
    setFormData({ name: '', password: '', mail: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUsuario) {
        const updateData: UsuarioOnlineUpdate = {
          name: formData.name,
          mail: formData.mail,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await usuarioOnlineService.update(editingUsuario.code, updateData);
      } else {
        await usuarioOnlineService.create(formData);
      }
      await loadUsuarios();
      handleCloseModal();
    } catch (err) {
      setError(editingUsuario ? 'Error al actualizar usuario' : 'Error al crear usuario');
      console.error(err);
    }
  };

  const handleDelete = async (code: number) => {
    if (!window.confirm('¿Está seguro de eliminar este usuario?')) return;

    try {
      await usuarioOnlineService.delete(code);
      await loadUsuarios();
    } catch (err) {
      setError('Error al eliminar usuario');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="loading">Cargando usuarios online...</div>;
  }

  return (
    <div className="bancos-page">
      <div className="page-header">
        <h1>Usuarios Online</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          Nuevo Usuario
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="bancos-table-container">
        <table className="bancos-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan={4} className="no-data">
                  No hay usuarios online registrados
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario.code}>
                  <td>{usuario.code}</td>
                  <td>{usuario.name}</td>
                  <td>{usuario.mail}</td>
                  <td className="actions">
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleOpenModal(usuario)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(usuario.code)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUsuario ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Nombre</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  maxLength={50}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">
                  Contraseña {editingUsuario && '(dejar en blanco para no cambiar)'}
                </label>
                <input
                  type="password"
                  id="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUsuario}
                  maxLength={50}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label htmlFor="mail">Email</label>
                <input
                  type="email"
                  id="mail"
                  value={formData.mail}
                  onChange={(e) => setFormData({ ...formData, mail: e.target.value })}
                  maxLength={50}
                  className="form-control"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUsuario ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsuariosOnlinePage;
