import { useState } from 'react';
import type { Producto } from '../../types';
import ProductoList from '../../components/productos/ProductoList';
import ProductoFormImproved from '../../components/productos/ProductoFormImproved';
import './ProductosPage.css';

const ProductosPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNew = () => {
    setSelectedProducto(null);
    setShowForm(true);
  };

  const handleEdit = (producto: Producto) => {
    setSelectedProducto(producto);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    setSelectedProducto(null);
    setRefreshKey(refreshKey + 1); // Forzar recarga de la lista
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedProducto(null);
  };

  const handleDelete = () => {
    setRefreshKey(refreshKey + 1); // Forzar recarga de la lista
  };

  return (
    <div className="productos-page">
      <div className="page-header">
        <h1>Gestión de Productos</h1>
        {!showForm && (
          <button className="btn-new" onClick={handleNew}>
            + Nuevo Producto
          </button>
        )}
      </div>

      {showForm ? (
        <ProductoFormImproved
          producto={selectedProducto}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      ) : (
        <ProductoList
          key={refreshKey}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default ProductosPage;
