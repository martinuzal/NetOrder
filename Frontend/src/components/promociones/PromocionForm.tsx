import { useState, useEffect } from 'react';
import type { Promocion, CreatePromocionDto, UpdatePromocionDto } from '../../types/promocion';
import promocionService from '../../services/promocionService';
import { useNotifications } from '../../contexts/NotificationContext';
import './PromocionForm.css';

interface PromocionFormProps {
  promocion?: Promocion;
  onSuccess: () => void;
  onCancel: () => void;
}

const PromocionForm = ({ promocion, onSuccess, onCancel }: PromocionFormProps) => {
  const { addNotification } = useNotifications();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    codPromocion: '',
    descripcion: '',
    mensajeProm: '',
    codProducto: '',
    codBonificacion: '',
    precio: '',
    status: false
  });

  useEffect(() => {
    if (promocion) {
      setFormData({
        codPromocion: promocion.codPromocion,
        descripcion: promocion.descripcion || '',
        mensajeProm: promocion.mensajeProm || '',
        codProducto: promocion.codProducto || '',
        codBonificacion: promocion.codBonificacion || '',
        precio: promocion.precio?.toString() || '',
        status: promocion.status || false
      });
    }
  }, [promocion]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.codPromocion.trim()) {
      addNotification({
        title: 'Error',
        message: 'El código de promoción es requerido',
        type: 'error',
        category: 'promocion'
      });
      return;
    }

    try {
      setLoading(true);

      if (promocion) {
        // Actualizar
        const updateDto: UpdatePromocionDto = {
          descripcion: formData.descripcion || undefined,
          mensajeProm: formData.mensajeProm || undefined,
          codProducto: formData.codProducto || undefined,
          codBonificacion: formData.codBonificacion || undefined,
          precio: formData.precio ? parseFloat(formData.precio) : undefined,
          status: formData.status
        };

        await promocionService.updatePromocion(promocion.codPromocion, updateDto);

        addNotification({
          title: 'Éxito',
          message: 'Promoción actualizada exitosamente',
          type: 'success',
          category: 'promocion'
        });
      } else {
        // Crear
        const createDto: CreatePromocionDto = {
          codPromocion: formData.codPromocion,
          descripcion: formData.descripcion || undefined,
          mensajeProm: formData.mensajeProm || undefined,
          codProducto: formData.codProducto || undefined,
          codBonificacion: formData.codBonificacion || undefined,
          precio: formData.precio ? parseFloat(formData.precio) : undefined
        };

        await promocionService.createPromocion(createDto);

        addNotification({
          title: 'Éxito',
          message: 'Promoción creada exitosamente',
          type: 'success',
          category: 'promocion'
        });
      }

      onSuccess();
    } catch (error: any) {
      addNotification({
        title: 'Error',
        message: error.response?.data || 'Error al guardar la promoción',
        type: 'error',
        category: 'promocion'
      });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="promocion-form-overlay">
      <div className="promocion-form-container">
        <div className="promocion-form-header">
          <h2>{promocion ? 'Editar Promoción' : 'Nueva Promoción'}</h2>
          <button className="btn-close" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="promocion-form">
          <div className="form-grid">
            <div className="form-group">
              <label>
                Código Promoción <span className="required">*</span>
              </label>
              <input
                type="text"
                name="codPromocion"
                value={formData.codPromocion}
                onChange={handleChange}
                disabled={!!promocion}
                maxLength={20}
                required
              />
            </div>

            <div className="form-group">
              <label>Descripción</label>
              <input
                type="text"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                maxLength={30}
              />
            </div>

            <div className="form-group form-group-full">
              <label>Mensaje Promocional</label>
              <textarea
                name="mensajeProm"
                value={formData.mensajeProm}
                onChange={handleChange}
                maxLength={80}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>Código Producto</label>
              <input
                type="text"
                name="codProducto"
                value={formData.codProducto}
                onChange={handleChange}
                maxLength={30}
              />
            </div>

            <div className="form-group">
              <label>Código Bonificación</label>
              <input
                type="text"
                name="codBonificacion"
                value={formData.codBonificacion}
                onChange={handleChange}
                maxLength={50}
              />
            </div>

            <div className="form-group">
              <label>Precio</label>
              <input
                type="number"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                step="0.01"
                min="0"
              />
            </div>

            {promocion && (
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="status"
                    checked={formData.status}
                    onChange={handleChange}
                  />
                  Inactiva
                </label>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="btn-cancel"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              {loading ? 'Guardando...' : promocion ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PromocionForm;
