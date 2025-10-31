import { useState, useEffect } from 'react';
import { devoMotivoService } from '../../services/devoMotivoService';
import type { DevoMotivo, DevoMotivoCreate, DevoMotivoUpdate } from '../../types/devoMotivo';
import './DevoMotivosPage.css';

function DevoMotivosPage() {
  const [motivos, setMotivos] = useState<DevoMotivo[]>([]);
  const [filteredMotivos, setFilteredMotivos] = useState<DevoMotivo[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingMotivo, setEditingMotivo] = useState<DevoMotivo | null>(null);
  const [formData, setFormData] = useState<DevoMotivoCreate>({
    codMotivo: '',
    descripcion: '',
    vendible: false,
  });

  useEffect(() => {
    loadMotivos();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredMotivos(motivos);
    } else {
      const filtered = motivos.filter((motivo) =>
        motivo.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMotivos(filtered);
    }
  }, [searchTerm, motivos]);

  const loadMotivos = async () => {
    try {
      setLoading(true);
      const data = await devoMotivoService.getAll();
      setMotivos(data);
      setFilteredMotivos(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar motivos de devolución');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (motivo?: DevoMotivo) => {
    if (motivo) {
      setEditingMotivo(motivo);
      setFormData({
        codMotivo: motivo.codMotivo,
        descripcion: motivo.descripcion || '',
        vendible: motivo.vendible || false
      });
    } else {
      setEditingMotivo(null);
      setFormData({ codMotivo: '', descripcion: '', vendible: false });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingMotivo(null);
    setFormData({ codMotivo: '', descripcion: '', vendible: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMotivo) {
        const updateData: DevoMotivoUpdate = {
          descripcion: formData.descripcion,
          vendible: formData.vendible
        };
        await devoMotivoService.update(editingMotivo.codMotivo, updateData);
      } else {
        await devoMotivoService.create(formData);
      }
      await loadMotivos();
      handleCloseModal();
    } catch (err) {
      setError(editingMotivo ? 'Error al actualizar motivo' : 'Error al crear motivo');
      console.error(err);
    }
  };

  const handleDelete = async (code: string) => {
    if (!window.confirm('¿Está seguro de eliminar este motivo de devolución?')) return;

    try {
      await devoMotivoService.delete(code);
      await loadMotivos();
    } catch (err) {
      setError('Error al eliminar motivo');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="loading">Cargando motivos de devolución...</div>;
  }

  return (
    <div className="devomotivos-page">
      <div className="devomotivos-header">
        <div>
          <h1>Motivos de Devolución</h1>
          <p className="devomotivos-subtitle">{filteredMotivos.length} motivo{filteredMotivos.length !== 1 ? 's' : ''} {searchTerm ? 'encontrado' : 'registrado'}{filteredMotivos.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <span className="material-icons-outlined">add</span>
          Nuevo Motivo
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

      {motivos.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">assignment_return</span>
          <p>No hay motivos de devolución registrados</p>
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <span className="material-icons-outlined">add</span>
            Crear Primer Motivo
          </button>
        </div>
      ) : filteredMotivos.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">search_off</span>
          <p>No se encontraron motivos con "{searchTerm}"</p>
          <button className="btn btn-secondary" onClick={() => setSearchTerm('')}>
            Limpiar búsqueda
          </button>
        </div>
      ) : (
        <div className="devomotivos-grid">
          {filteredMotivos.map((motivo) => (
            <div key={motivo.codMotivo} className="devomotivo-card">
              <div className="devomotivo-card-header">
                <div className="devomotivo-icon">
                  <span className="material-icons-outlined">assignment_return</span>
                </div>
                <div className="devomotivo-info">
                  <h3>{motivo.descripcion || 'Sin descripción'}</h3>
                  <p className="devomotivo-code">Código: {motivo.codMotivo}</p>
                </div>
              </div>
              <div className="devomotivo-card-body">
                {motivo.vendible && (
                  <div className="devomotivo-badge">
                    <span className="material-icons-outlined">check_circle</span>
                    <span>Vendible</span>
                  </div>
                )}
              </div>
              <div className="devomotivo-card-actions">
                <button
                  className="btn-icon"
                  onClick={() => handleOpenModal(motivo)}
                  title="Editar"
                >
                  <span className="material-icons-outlined">edit</span>
                </button>
                <button
                  className="btn-icon btn-icon-danger"
                  onClick={() => handleDelete(motivo.codMotivo)}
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
              <h2>{editingMotivo ? 'Editar Motivo' : 'Nuevo Motivo'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                <span className="material-icons-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label htmlFor="codMotivo">
                  <span className="material-icons-outlined">tag</span>
                  Código
                </label>
                <input
                  type="text"
                  id="codMotivo"
                  value={formData.codMotivo}
                  onChange={(e) => setFormData({ ...formData, codMotivo: e.target.value })}
                  required
                  maxLength={6}
                  disabled={!!editingMotivo}
                  className="form-control"
                  placeholder="Ej: MOT001"
                />
              </div>
              <div className="form-group">
                <label htmlFor="descripcion">
                  <span className="material-icons-outlined">description</span>
                  Descripción
                </label>
                <input
                  type="text"
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  maxLength={30}
                  className="form-control"
                  placeholder="Descripción del motivo"
                />
              </div>
              <div className="form-group-check">
                <input
                  type="checkbox"
                  id="vendible"
                  checked={formData.vendible}
                  onChange={(e) => setFormData({ ...formData, vendible: e.target.checked })}
                  className="form-check"
                />
                <label htmlFor="vendible">Vendible</label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <span className="material-icons-outlined">{editingMotivo ? 'save' : 'add'}</span>
                  {editingMotivo ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DevoMotivosPage;
