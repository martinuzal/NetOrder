import { useState, useEffect } from 'react';
import { canalService } from '../../services/canalService';
import type { Canal, CanalCreate, CanalUpdate } from '../../types/canal';
import './CanalesPage.css';

function CanalesPage() {
  const [canales, setCanales] = useState<Canal[]>([]);
  const [filteredCanales, setFilteredCanales] = useState<Canal[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingCanal, setEditingCanal] = useState<Canal | null>(null);
  const [formData, setFormData] = useState<CanalCreate>({
    codCanal: '',
    descripcion: '',
    modiPrecio: false,
    modiCantBonif: false,
    precio: '',
    descuento: '',
    bonificacion: '',
  });

  useEffect(() => {
    loadCanales();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredCanales(canales);
    } else {
      const filtered = canales.filter((canal) =>
        canal.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCanales(filtered);
    }
  }, [searchTerm, canales]);

  const loadCanales = async () => {
    try {
      setLoading(true);
      const data = await canalService.getAll();
      setCanales(data);
      setFilteredCanales(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar canales');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (canal?: Canal) => {
    if (canal) {
      setEditingCanal(canal);
      setFormData({
        codCanal: canal.codCanal,
        descripcion: canal.descripcion || '',
        modiPrecio: canal.modiPrecio || false,
        modiCantBonif: canal.modiCantBonif || false,
        precio: canal.precio || '',
        descuento: canal.descuento || '',
        bonificacion: canal.bonificacion || '',
      });
    } else {
      setEditingCanal(null);
      setFormData({
        codCanal: '',
        descripcion: '',
        modiPrecio: false,
        modiCantBonif: false,
        precio: '',
        descuento: '',
        bonificacion: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCanal(null);
    setFormData({
      codCanal: '',
      descripcion: '',
      modiPrecio: false,
      modiCantBonif: false,
      precio: '',
      descuento: '',
      bonificacion: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCanal) {
        const updateData: CanalUpdate = {
          descripcion: formData.descripcion,
          modiPrecio: formData.modiPrecio,
          modiCantBonif: formData.modiCantBonif,
          precio: formData.precio,
          descuento: formData.descuento,
          bonificacion: formData.bonificacion,
        };
        await canalService.update(editingCanal.codCanal, updateData);
      } else {
        await canalService.create(formData);
      }
      await loadCanales();
      handleCloseModal();
    } catch (err) {
      setError(editingCanal ? 'Error al actualizar canal' : 'Error al crear canal');
      console.error(err);
    }
  };

  const handleDelete = async (code: string) => {
    if (!window.confirm('¿Está seguro de eliminar este canal?')) return;

    try {
      await canalService.delete(code);
      await loadCanales();
    } catch (err) {
      setError('Error al eliminar canal');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="loading">Cargando canales...</div>;
  }

  return (
    <div className="canales-page">
      <div className="canales-header">
        <div>
          <h1>Canales</h1>
          <p className="canales-subtitle">{filteredCanales.length} canal{filteredCanales.length !== 1 ? 'es' : ''} {searchTerm ? 'encontrado' : 'registrado'}{filteredCanales.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <span className="material-icons-outlined">add</span>
          Nuevo Canal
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

      {canales.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">layers</span>
          <p>No hay canales registrados</p>
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <span className="material-icons-outlined">add</span>
            Crear Primer Canal
          </button>
        </div>
      ) : filteredCanales.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons-outlined">search_off</span>
          <p>No se encontraron canales con "{searchTerm}"</p>
          <button className="btn btn-secondary" onClick={() => setSearchTerm('')}>
            Limpiar búsqueda
          </button>
        </div>
      ) : (
        <div className="canales-grid">
          {filteredCanales.map((canal) => (
            <div key={canal.codCanal} className="canal-card">
              <div className="canal-card-header">
                <div className="canal-icon">
                  <span className="material-icons-outlined">layers</span>
                </div>
                <div className="canal-info">
                  <h3>{canal.descripcion || 'Sin descripción'}</h3>
                  <p className="canal-code">Código: {canal.codCanal}</p>
                </div>
              </div>
              <div className="canal-card-body">
                <div className="canal-detail">
                  <span className="material-icons-outlined">sell</span>
                  <div>
                    <label>Precio</label>
                    <span>{canal.precio || '-'}</span>
                  </div>
                </div>
                <div className="canal-detail">
                  <span className="material-icons-outlined">local_offer</span>
                  <div>
                    <label>Descuento</label>
                    <span>{canal.descuento || '-'}</span>
                  </div>
                </div>
                <div className="canal-detail">
                  <span className="material-icons-outlined">card_giftcard</span>
                  <div>
                    <label>Bonificación</label>
                    <span>{canal.bonificacion || '-'}</span>
                  </div>
                </div>
                <div className="canal-badges">
                  {canal.modiPrecio && (
                    <span className="badge badge-success">
                      <span className="material-icons-outlined">check_circle</span>
                      Modif. Precio
                    </span>
                  )}
                  {canal.modiCantBonif && (
                    <span className="badge badge-info">
                      <span className="material-icons-outlined">check_circle</span>
                      Modif. Bonif.
                    </span>
                  )}
                </div>
              </div>
              <div className="canal-card-actions">
                <button
                  className="btn-icon"
                  onClick={() => handleOpenModal(canal)}
                  title="Editar"
                >
                  <span className="material-icons-outlined">edit</span>
                </button>
                <button
                  className="btn-icon btn-icon-danger"
                  onClick={() => handleDelete(canal.codCanal)}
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
              <h2>{editingCanal ? 'Editar Canal' : 'Nuevo Canal'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                <span className="material-icons-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="codCanal">
                    <span className="material-icons-outlined">tag</span>
                    Código
                  </label>
                  <input
                    type="text"
                    id="codCanal"
                    value={formData.codCanal}
                    onChange={(e) => setFormData({ ...formData, codCanal: e.target.value })}
                    required
                    maxLength={3}
                    disabled={!!editingCanal}
                    className="form-control"
                    placeholder="Ej: 001"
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
                    maxLength={50}
                    className="form-control"
                    placeholder="Nombre del canal"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group-check">
                  <input
                    type="checkbox"
                    id="modiPrecio"
                    checked={formData.modiPrecio}
                    onChange={(e) => setFormData({ ...formData, modiPrecio: e.target.checked })}
                    className="form-check"
                  />
                  <label htmlFor="modiPrecio">Modificar Precio</label>
                </div>
                <div className="form-group-check">
                  <input
                    type="checkbox"
                    id="modiCantBonif"
                    checked={formData.modiCantBonif}
                    onChange={(e) => setFormData({ ...formData, modiCantBonif: e.target.checked })}
                    className="form-check"
                  />
                  <label htmlFor="modiCantBonif">Modificar Cantidad/Bonif.</label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="precio">
                    <span className="material-icons-outlined">sell</span>
                    Precio
                  </label>
                  <input
                    type="text"
                    id="precio"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                    maxLength={255}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="descuento">
                    <span className="material-icons-outlined">local_offer</span>
                    Descuento
                  </label>
                  <input
                    type="text"
                    id="descuento"
                    value={formData.descuento}
                    onChange={(e) => setFormData({ ...formData, descuento: e.target.value })}
                    maxLength={255}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="bonificacion">
                  <span className="material-icons-outlined">card_giftcard</span>
                  Bonificación
                </label>
                <input
                  type="text"
                  id="bonificacion"
                  value={formData.bonificacion}
                  onChange={(e) => setFormData({ ...formData, bonificacion: e.target.value })}
                  maxLength={255}
                  className="form-control"
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <span className="material-icons-outlined">{editingCanal ? 'save' : 'add'}</span>
                  {editingCanal ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CanalesPage;
