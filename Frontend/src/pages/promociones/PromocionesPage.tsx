import { useState } from 'react';
import type { Promocion } from '../../types/promocion';
import PromocionList from '../../components/promociones/PromocionList';
import PromocionForm from '../../components/promociones/PromocionForm';
import './PromocionesPage.css';

const PromocionesPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedPromocion, setSelectedPromocion] = useState<Promocion | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNew = () => {
    setSelectedPromocion(undefined);
    setShowForm(true);
  };

  const handleEdit = (promocion: Promocion) => {
    setSelectedPromocion(promocion);
    setShowForm(true);
  };

  const handleSuccess = () => {
    setShowForm(false);
    setSelectedPromocion(undefined);
    setRefreshKey(prev => prev + 1);
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedPromocion(undefined);
  };

  const handleDelete = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="promociones-page">
      <div className="page-header">
        <div>
          <h1>Gestión de Promociones</h1>
          <p className="page-description">
            Administra las promociones y descuentos especiales para productos
          </p>
        </div>
        <button className="btn-new" onClick={handleNew}>
          + Nueva Promoción
        </button>
      </div>

      <div className="page-content">
        <PromocionList
          key={refreshKey}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {showForm && (
        <PromocionForm
          promocion={selectedPromocion}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
};

export default PromocionesPage;
