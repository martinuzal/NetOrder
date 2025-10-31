import { useState, useEffect } from 'react';
import type { Producto, ProductoFilterDto } from '../../types';
import productoService from '../../services/productoService';
import ProductoFilters from './ProductoFilters';
import './ProductoList.css';

interface ProductoListProps {
  onEdit: (producto: Producto) => void;
  onDelete: (codProducto: string) => void;
}

const ProductoList = ({ onEdit, onDelete }: ProductoListProps) => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState<ProductoFilterDto>({
    pageNumber: 1,
    pageSize: 10,
  });

  const loadProductos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await productoService.getFiltered(filters);
      setProductos(response.data);
      setTotalCount(response.totalCount);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError('Error al cargar los productos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductos();
  }, [filters]);

  const handleFilterChange = (newFilters: Partial<ProductoFilterDto>) => {
    setFilters({ ...filters, ...newFilters, pageNumber: 1 });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({ ...filters, pageNumber: newPage });
  };

  const handleDelete = async (codProducto: string) => {
    if (window.confirm('¿Está seguro de que desea eliminar este producto?')) {
      try {
        await productoService.delete(codProducto);
        loadProductos();
      } catch (err) {
        alert('Error al eliminar el producto');
        console.error(err);
      }
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="producto-list">
      <ProductoFilters onFilterChange={handleFilterChange} />

      <div className="table-container">
        <table className="producto-table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Descripción</th>
              <th>Laboratorio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={producto.codProducto}>
                <td>{producto.codProducto}</td>
                <td>{producto.descripcion}</td>
                <td>{producto.nombreLaboratorio || producto.codLaboratorio}</td>
                <td className="actions">
                  <button
                    className="btn-edit"
                    onClick={() => onEdit(producto)}
                    title="Editar"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(producto.codProducto)}
                    title="Eliminar"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <div className="pagination-info">
          Mostrando {productos.length} de {totalCount} productos
        </div>
        <div className="pagination-controls">
          <button
            disabled={filters.pageNumber === 1}
            onClick={() => handlePageChange(filters.pageNumber! - 1)}
          >
            Anterior
          </button>
          <span>
            Página {filters.pageNumber} de {totalPages}
          </span>
          <button
            disabled={filters.pageNumber === totalPages}
            onClick={() => handlePageChange(filters.pageNumber! + 1)}
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductoList;
