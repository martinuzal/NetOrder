import { useState, useEffect } from 'react';
import { bancoService } from '../../services/bancoService';
import type { Banco, BancoCreate, BancoUpdate } from '../../types/banco';
import './BancosPage.css';

function BancosPage() {
  const [bancos, setBancos] = useState<Banco[]>([]);
  const [filteredBancos, setFilteredBancos] = useState<Banco[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBanco, setEditingBanco] = useState<Banco | null>(null);
  const [formData, setFormData] = useState<BancoCreate>({
    code: '',
    description: '',
  });

  useEffect(() => {
    loadBancos();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredBancos(bancos);
    } else {
      const filtered = bancos.filter((banco) =>
        banco.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredBancos(filtered);
    }
  }, [searchTerm, bancos]);

  const loadBancos = async () => {
    try {
      setLoading(true);
      const data = await bancoService.getAll();
      setBancos(data);
      setFilteredBancos(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar bancos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (banco?: Banco) => {
    if (banco) {
      setEditingBanco(banco);
      setFormData({ code: banco.code, description: banco.description });
    } else {
      setEditingBanco(null);
      setFormData({ code: '', description: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBanco(null);
    setFormData({ code: '', description: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBanco) {
        const updateData: BancoUpdate = { description: formData.description };
        await bancoService.update(editingBanco.code, updateData);
      } else {
        await bancoService.create(formData);
      }
      await loadBancos();
      handleCloseModal();
    } catch (err) {
      setError(editingBanco ? 'Error al actualizar banco' : 'Error al crear banco');
      console.error(err);
    }
  };

  const handleDelete = async (code: string) => {
    if (!window.confirm('¿Está seguro de eliminar este banco?')) return;

    try {
      await bancoService.delete(code);
      await loadBancos();
    } catch (err) {
      setError('Error al eliminar banco');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="loading">Cargando bancos...</div>;
  }

  return (
    <div className="bancos-page">
      <div className="bancos-header">
        <div>
          <h1>Bancos</h1>
          <p className="bancos-subtitle">{filteredBancos.length} banco{filteredBancos.length !== 1 ? 's' : ''} {searchTerm ? 'encontrado' : 'registrado'}{filteredBancos.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <span className="material-icons-outlined">add</span>
          Nuevo Banco
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="search-bar">
        <span className="material-icons-outlined">search</span>
        <input
          type="text"
          placeholder="Buscar por descripción..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        {searchTerm && (
          <button className="search-clear" onClick={() => setSearchTerm('')}>
            <span className="material-icons-outlined">close</span>
          </button>
        )}
      </div>

      {bancos.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">account_balance</span>
          <p>No hay bancos registrados</p>
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <span className="material-icons-outlined">add</span>
            Crear Primer Banco
          </button>
        </div>
      ) : filteredBancos.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">search_off</span>
          <p>No se encontraron bancos con "{searchTerm}"</p>
          <button className="btn btn-secondary" onClick={() => setSearchTerm('')}>
            Limpiar búsqueda
          </button>
        </div>
      ) : (
        <div className="bancos-grid">
          {filteredBancos.map((banco) => (
            <div key={banco.code} className="banco-card">
              <div className="banco-card-header">
                <div className="banco-icon">
                  <span className="material-icons-outlined">account_balance</span>
                </div>
                <div className="banco-info">
                  <h3>{banco.description}</h3>
                  <p className="banco-code">Código: {banco.code}</p>
                </div>
              </div>
              <div className="banco-card-actions">
                <button
                  className="btn-icon"
                  onClick={() => handleOpenModal(banco)}
                  title="Editar"
                >
                  <span className="material-icons-outlined">edit</span>
                </button>
                <button
                  className="btn-icon btn-icon-danger"
                  onClick={() => handleDelete(banco.code)}
                  title="Eliminar"
                >
                  <span className="material-icons-outlined">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingBanco ? 'Editar Banco' : 'Nuevo Banco'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                <span className="material-icons-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label htmlFor="code">
                  <span className="material-icons-outlined">tag</span>
                  Código
                </label>
                <input
                  type="text"
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  maxLength={5}
                  disabled={!!editingBanco}
                  className="form-control"
                  placeholder="Ej: 001"
                />
              </div>
              <div className="form-group">
                <label htmlFor="description">
                  <span className="material-icons-outlined">description</span>
                  Descripción
                </label>
                <input
                  type="text"
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  maxLength={30}
                  className="form-control"
                  placeholder="Ej: Banco Nacional"
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <span className="material-icons-outlined">{editingBanco ? 'save' : 'add'}</span>
                  {editingBanco ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BancosPage;
