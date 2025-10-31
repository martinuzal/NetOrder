import { useState, useEffect } from 'react';
import type { Promocion, PromocionFiltros } from '../../types/promocion';
import promocionService from '../../services/promocionService';
import { useNotifications } from '../../contexts/NotificationContext';
import './PromocionList.css';

interface PromocionListProps {
  onEdit: (promocion: Promocion) => void;
  onDelete: () => void;
}

const PromocionList = ({ onEdit, onDelete }: PromocionListProps) => {
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPromociones, setTotalPromociones] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const { addNotification } = useNotifications();

  const [filtros, setFiltros] = useState<PromocionFiltros>({
    pageNumber: 1,
    pageSize: 20
  });

  useEffect(() => {
    loadPromociones();
  }, [filtros]);

  const loadPromociones = async () => {
    try {
      setLoading(true);
      const response = await promocionService.getPromociones(filtros);
      setPromociones(response.promociones);
      setTotalPromociones(response.totalPromociones);
      setTotalPaginas(response.totalPaginas);
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Error al cargar las promociones',
        type: 'error',
        category: 'promocion'
      });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (codPromocion: string) => {
    if (!confirm('¿Está seguro de eliminar esta promoción?')) return;

    try {
      await promocionService.deletePromocion(codPromocion);
      addNotification({
        title: 'Éxito',
        message: 'Promoción eliminada exitosamente',
        type: 'success',
        category: 'promocion'
      });
      onDelete();
      loadPromociones();
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Error al eliminar la promoción',
        type: 'error',
        category: 'promocion'
      });
      console.error('Error:', error);
    }
  };

  const handleFilterChange = (key: keyof PromocionFiltros, value: any) => {
    setFiltros(prev => ({
      ...prev,
      [key]: value,
      pageNumber: 1
    }));
  };

  const clearFilters = () => {
    setFiltros({
      pageNumber: 1,
      pageSize: 20
    });
  };

  const formatDate = (date?: Date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-GT');
  };

  const formatPrice = (price?: number) => {
    if (!price) return '-';
    return new Intl.NumberFormat('es-GT', {
      style: 'currency',
      currency: 'GTQ'
    }).format(price);
  };

  if (loading) {
    return <div className="loading">Cargando promociones...</div>;
  }

  return (
    <div className="promocion-list-container">
      <div className="filters-section">
        <h3>Filtros</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Buscar</label>
            <input
              type="text"
              placeholder="Código, descripción o mensaje..."
              value={filtros.buscar || ''}
              onChange={(e) => handleFilterChange('buscar', e.target.value || undefined)}
            />
          </div>

          <div className="filter-group">
            <label>Código Producto</label>
            <input
              type="text"
              placeholder="Código del producto..."
              value={filtros.codProducto || ''}
              onChange={(e) => handleFilterChange('codProducto', e.target.value || undefined)}
            />
          </div>

          <div className="filter-group">
            <label>
              <input
                type="checkbox"
                checked={filtros.soloActivas || false}
                onChange={(e) => handleFilterChange('soloActivas', e.target.checked || undefined)}
              />
              Solo promociones activas
            </label>
          </div>

          <div className="filter-actions">
            <button onClick={clearFilters} className="btn-clear-filters">
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      <div className="results-summary">
        <p>Mostrando {promociones.length} de {totalPromociones} promociones</p>
      </div>

      <div className="promocion-table-wrapper">
        <table className="promocion-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Descripción</th>
              <th>Mensaje</th>
              <th>Producto</th>
              <th>Bonificación</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {promociones.length === 0 ? (
              <tr>
                <td colSpan={9} className="no-data">
                  No se encontraron promociones
                </td>
              </tr>
            ) : (
              promociones.map((promocion) => (
                <tr key={promocion.codPromocion}>
                  <td className="codigo-cell">{promocion.codPromocion}</td>
                  <td>{promocion.descripcion || '-'}</td>
                  <td className="mensaje-cell">{promocion.mensajeProm || '-'}</td>
                  <td>
                    {promocion.codProducto && (
                      <div>
                        <div className="producto-codigo">{promocion.codProducto}</div>
                        <div className="producto-nombre">{promocion.nombreProducto || '-'}</div>
                      </div>
                    )}
                    {!promocion.codProducto && '-'}
                  </td>
                  <td>{promocion.codBonificacion || '-'}</td>
                  <td className="precio-cell">{formatPrice(promocion.precio)}</td>
                  <td>
                    <span className={`badge ${promocion.status ? 'badge-inactiva' : 'badge-activa'}`}>
                      {promocion.status ? 'Inactiva' : 'Activa'}
                    </span>
                  </td>
                  <td>{formatDate(promocion.dates)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => onEdit(promocion)}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => handleDelete(promocion.codPromocion)}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPaginas > 1 && (
        <div className="pagination">
          <button
            onClick={() => handleFilterChange('pageNumber', filtros.pageNumber - 1)}
            disabled={filtros.pageNumber === 1}
            className="btn-pagination"
          >
            Anterior
          </button>
          <span className="pagination-info">
            Página {filtros.pageNumber} de {totalPaginas}
          </span>
          <button
            onClick={() => handleFilterChange('pageNumber', filtros.pageNumber + 1)}
            disabled={filtros.pageNumber === totalPaginas}
            className="btn-pagination"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

export default PromocionList;
