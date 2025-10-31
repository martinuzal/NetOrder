import { useState, useEffect } from 'react';
import type { Producto, ProductoCreateDto, ProductoUpdateDto, Laboratorio } from '../../types';
import productoService from '../../services/productoService';
import laboratorioService from '../../services/laboratorioService';
import './ProductoForm.css';

interface ProductoFormProps {
  producto?: Producto | null;
  onSave: () => void;
  onCancel: () => void;
}

const ProductoForm = ({ producto, onSave, onCancel }: ProductoFormProps) => {
  const [formData, setFormData] = useState<ProductoCreateDto>({
    codProducto: '',
    descripcion: '',
    codLaboratorio: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const labsData = await laboratorioService.getAll();
        setLaboratorios(labsData);
      } catch (err) {
        console.error('Error loading form data:', err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (producto) {
      setFormData({
        codProducto: producto.codProducto,
        descripcion: producto.descripcion || '',
        codLaboratorio: producto.codLaboratorio || '',
      });
    }
  }, [producto]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (producto) {
        // Actualizar producto existente
        const updateData: ProductoUpdateDto = { ...formData };
        delete (updateData as any).codProducto; // No se puede actualizar el código
        await productoService.update(producto.codProducto, updateData);
      } else {
        // Crear nuevo producto
        await productoService.create(formData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data || 'Error al guardar el producto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="producto-form-container">
      <h2>{producto ? 'Editar Producto' : 'Nuevo Producto'}</h2>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="producto-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="codProducto">Código Producto *</label>
            <input
              type="text"
              id="codProducto"
              name="codProducto"
              value={formData.codProducto}
              onChange={handleChange}
              disabled={!!producto}
              required
              maxLength={15}
            />
          </div>

          <div className="form-group">
            <label htmlFor="descripcion">Descripción</label>
            <input
              type="text"
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              maxLength={255}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="codLaboratorio">Laboratorio</label>
            <select
              id="codLaboratorio"
              name="codLaboratorio"
              value={formData.codLaboratorio}
              onChange={handleChange}
            >
              <option value="">Seleccione un laboratorio</option>
              {laboratorios.map((lab) => (
                <option key={lab.codLaboratorio} value={lab.codLaboratorio}>
                  {lab.descripcion || lab.codLaboratorio}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <button type="button" className="btn-cancel" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductoForm;
