import { useState, useEffect, useCallback } from 'react';
import type { Producto, ProductoCreateDto, ProductoUpdateDto, Laboratorio } from '../../types';
import productoService from '../../services/productoService';
import laboratorioService from '../../services/laboratorioService';
import { polComService } from '../../services/polComService';
import type { PolComPrecios, PolComBonifica, PolComDescuento } from '../../types/polCom';
import PrecioModal from './PrecioModal';
import './ProductoFormImproved.css';

interface ProductoFormProps {
  producto?: Producto | null;
  onSave: () => void;
  onCancel: () => void;
}

interface ValidationErrors {
  [key: string]: string;
}

type TabType = 'general' | 'precios' | 'bonificaciones' | 'descuentos' | 'info';

const ProductoFormImproved = ({ producto, onSave, onCancel }: ProductoFormProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [formData, setFormData] = useState<ProductoCreateDto>({
    codProducto: '',
    descripcion: '',
    codLaboratorio: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [modifiedFields, setModifiedFields] = useState<Set<string>>(new Set());

  // Políticas comerciales
  const [precios, setPrecios] = useState<PolComPrecios[]>([]);
  const [bonificaciones, setBonificaciones] = useState<PolComBonifica[]>([]);
  const [descuentos, setDescuentos] = useState<PolComDescuento[]>([]);
  const [loadingPolicies, setLoadingPolicies] = useState(false);

  // Modales
  const [showPrecioModal, setShowPrecioModal] = useState(false);
  const [selectedPrecio, setSelectedPrecio] = useState<PolComPrecios | null>(null);

  // Load initial data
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

  // Load producto data
  useEffect(() => {
    if (producto) {
      setFormData({
        codProducto: producto.codProducto,
        descripcion: producto.descripcion || '',
        codLaboratorio: producto.codLaboratorio || '',
      });

      // Load políticas comerciales
      loadPoliticasComerciales(producto.codProducto);
    }
  }, [producto]);

  // Load commercial policies for product
  const loadPoliticasComerciales = async (codProducto: string) => {
    setLoadingPolicies(true);
    try {
      const [preciosData, bonificacionesData, descuentosData] = await Promise.all([
        polComService.getPrecios(undefined, codProducto),
        polComService.getBonificaciones(undefined, codProducto),
        polComService.getDescuentos(undefined, codProducto)
      ]);

      console.log('DEBUG: Precios loaded:', preciosData.length, 'records');
      if (preciosData.length > 0) {
        console.log('DEBUG: First precio:', preciosData[0]);
      }

      setPrecios(preciosData);
      setBonificaciones(bonificacionesData);
      setDescuentos(descuentosData);
    } catch (err) {
      console.error('Error loading políticas comerciales:', err);
    } finally {
      setLoadingPolicies(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSubmit(e as any);
      }
      if (e.key === 'Escape') {
        handleCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [formData]);

  // Validation
  const validateField = useCallback((name: string, value: any): string => {
    switch (name) {
      case 'codProducto':
        if (!value) {
          return 'Código de producto es requerido';
        }
        if (value.length > 15) {
          return 'Código no puede exceder 15 caracteres';
        }
        break;
      case 'descripcion':
        if (value && value.length > 255) {
          return 'Descripción no puede exceder 255 caracteres';
        }
        break;
    }
    return '';
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({ ...prev, [name]: value }));
    setIsDirty(true);

    // Track modified fields
    setModifiedFields(prev => new Set([...prev, name]));

    // Validate field
    const error = validateField(name, value);
    setValidationErrors(prev => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[name] = error;
      } else {
        delete newErrors[name];
      }
      return newErrors;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const errors: ValidationErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key as keyof ProductoCreateDto]);
      if (error) errors[key] = error;
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (producto) {
        const updateData: ProductoUpdateDto = { ...formData };
        delete (updateData as any).codProducto;
        await productoService.update(producto.codProducto, updateData);
      } else {
        await productoService.create(formData);
      }

      setIsDirty(false);
      setModifiedFields(new Set());
      onSave();
    } catch (err: any) {
      setError(err.response?.data || 'Error al guardar el producto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm('¿Descartar cambios sin guardar?')) {
        onCancel();
      }
    } else {
      onCancel();
    }
  };

  const getFieldClassName = (fieldName: string) => {
    let className = 'form-control';
    if (validationErrors[fieldName]) className += ' error';
    if (modifiedFields.has(fieldName) && !validationErrors[fieldName]) className += ' modified';
    return className;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-GT');
  };

  const formatCurrency = (value?: number) => {
    if (value === null || value === undefined) return '-';
    return `Q ${value.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Handlers para políticas comerciales
  const handleNewPrecio = () => {
    setSelectedPrecio(null);
    setShowPrecioModal(true);
  };

  const handleEditPrecio = (precio: PolComPrecios) => {
    setSelectedPrecio(precio);
    setShowPrecioModal(true);
  };

  const handleSavePrecio = async (precioData: Partial<PolComPrecios>) => {
    if (selectedPrecio) {
      await polComService.updatePrecio(selectedPrecio.recordID, precioData);
    } else {
      await polComService.createPrecio(precioData);
    }
    // Reload prices
    if (producto) {
      const preciosData = await polComService.getPrecios(undefined, producto.codProducto);
      setPrecios(preciosData);
    }
  };

  const handleDeletePrecio = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar este precio?')) {
      await polComService.deletePrecio(id);
      // Reload prices
      if (producto) {
        const preciosData = await polComService.getPrecios(undefined, producto.codProducto);
        setPrecios(preciosData);
      }
    }
  };

  return (
    <div className="producto-form-improved">
      <div className="form-header">
        <div>
          <h2>{producto ? 'Editar Producto' : 'Nuevo Producto'}</h2>
          {producto && (
            <p className="form-subtitle">Código: {producto.codProducto}</p>
          )}
        </div>
        <div className="keyboard-hints">
          <span><kbd>Ctrl</kbd> + <kbd>S</kbd> Guardar</span>
          <span><kbd>Esc</kbd> Cancelar</span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Tabs Navigation */}
      <div className="form-tabs">
        <button
          type="button"
          className={`tab-button ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          <span className="material-icons-outlined">inventory_2</span>
          Información General
        </button>
        {producto && (
          <>
            <button
              type="button"
              className={`tab-button ${activeTab === 'precios' ? 'active' : ''}`}
              onClick={() => setActiveTab('precios')}
            >
              <span className="material-icons-outlined">sell</span>
              Precios ({precios.length})
            </button>
            <button
              type="button"
              className={`tab-button ${activeTab === 'bonificaciones' ? 'active' : ''}`}
              onClick={() => setActiveTab('bonificaciones')}
            >
              <span className="material-icons-outlined">card_giftcard</span>
              Bonificaciones ({bonificaciones.length})
            </button>
            <button
              type="button"
              className={`tab-button ${activeTab === 'descuentos' ? 'active' : ''}`}
              onClick={() => setActiveTab('descuentos')}
            >
              <span className="material-icons-outlined">local_offer</span>
              Descuentos ({descuentos.length})
            </button>
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} className="producto-form">
        {/* General Tab */}
        {activeTab === 'general' && (
          <div className="tab-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="codProducto">Código Producto *</label>
                <input
                  type="text"
                  id="codProducto"
                  name="codProducto"
                  value={formData.codProducto}
                  onChange={handleChange}
                  className={getFieldClassName('codProducto')}
                  disabled={!!producto}
                  required
                  maxLength={15}
                />
                {validationErrors.codProducto && (
                  <span className="field-error">{validationErrors.codProducto}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="descripcion">Descripción</label>
                <input
                  type="text"
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  className={getFieldClassName('descripcion')}
                  maxLength={255}
                />
                {validationErrors.descripcion && (
                  <span className="field-error">{validationErrors.descripcion}</span>
                )}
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
                  className={getFieldClassName('codLaboratorio')}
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
          </div>
        )}

        {/* Precios Tab */}
        {activeTab === 'precios' && producto && (
          <div className="tab-content">
            <div className="policies-header">
              <h3>
                <span className="material-icons-outlined">sell</span>
                Políticas de Precios
              </h3>
              <div className="policies-header-actions">
                <span className="policy-count">{precios.length} registros</span>
                <button
                  type="button"
                  className="btn-new-policy"
                  onClick={handleNewPrecio}
                >
                  <span className="material-icons-outlined">add</span>
                  Nuevo Precio
                </button>
              </div>
            </div>

            {loadingPolicies ? (
              <div className="loading-policies">Cargando políticas...</div>
            ) : precios.length > 0 ? (
              <div className="policies-list">
                {precios.map((precio) => (
                  <div key={precio.recordID} className="policy-card precios">
                    <div className="policy-header">
                      <div className="policy-icon">
                        <span className="material-icons-outlined">sell</span>
                      </div>
                      <div className="policy-info">
                        <h4>{precio.cliDescripcion || precio.codCliente || (precio.cliPrecioGpoCod ? `Grupo: ${precio.cliPrecioGpoCod}` : 'General')}</h4>
                        <p className="policy-code">
                          {precio.codCliente ? `Cliente: ${precio.codCliente}` : precio.cliPrecioGpoCod ? `Grupo: ${precio.cliPrecioGpoCod}` : 'Precio General'}
                        </p>
                      </div>
                      <div className="policy-price">
                        {formatCurrency(precio.precioTotal)}
                      </div>
                      <div className="policy-actions">
                        <button
                          type="button"
                          className="btn-icon-action"
                          onClick={() => handleEditPrecio(precio)}
                          title="Editar"
                        >
                          <span className="material-icons-outlined">edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn-icon-action danger"
                          onClick={() => handleDeletePrecio(precio.recordID)}
                          title="Eliminar"
                        >
                          <span className="material-icons-outlined">delete</span>
                        </button>
                      </div>
                    </div>
                    <div className="policy-details">
                      <div className="policy-detail">
                        <span className="material-icons-outlined">event</span>
                        <div>
                          <label>Vigencia</label>
                          <span>{formatDate(precio.precAplicaDesde)} - {formatDate(precio.precAplicaHasta)}</span>
                        </div>
                      </div>
                      <div className="policy-detail">
                        <span className="material-icons-outlined">inventory</span>
                        <div>
                          <label>Cantidad</label>
                          <span>{precio.cantDesde || 0} - {precio.cantHasta || '∞'}</span>
                        </div>
                      </div>
                      <div className="policy-detail">
                        <span className="material-icons-outlined">payments</span>
                        <div>
                          <label>Moneda</label>
                          <span>{precio.moneda || 'GTQ'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-icons-outlined">sell</span>
                <p>No hay políticas de precios definidas para este producto</p>
              </div>
            )}
          </div>
        )}

        {/* Bonificaciones Tab */}
        {activeTab === 'bonificaciones' && producto && (
          <div className="tab-content">
            <div className="policies-header">
              <h3>
                <span className="material-icons-outlined">card_giftcard</span>
                Políticas de Bonificación
              </h3>
              <span className="policy-count">{bonificaciones.length} registros</span>
            </div>

            {loadingPolicies ? (
              <div className="loading-policies">Cargando políticas...</div>
            ) : bonificaciones.length > 0 ? (
              <div className="policies-list">
                {bonificaciones.map((bon) => (
                  <div key={bon.recordID} className="policy-card bonificaciones">
                    <div className="policy-header">
                      <div className="policy-icon">
                        <span className="material-icons-outlined">card_giftcard</span>
                      </div>
                      <div className="policy-info">
                        <h4>{bon.cliDescripcion || bon.codCliente || 'General'}</h4>
                        <p className="policy-code">Cliente: {bon.codCliente || 'Todos'}</p>
                      </div>
                      <div className="policy-bonus">
                        <span className="material-icons-outlined">redeem</span>
                        {bon.bonProdCant || 0}
                      </div>
                    </div>
                    <div className="policy-details">
                      <div className="policy-detail">
                        <span className="material-icons-outlined">event</span>
                        <div>
                          <label>Vigencia</label>
                          <span>{formatDate(bon.bonAplicaDesde)} - {formatDate(bon.bonAplicaHasta)}</span>
                        </div>
                      </div>
                      <div className="policy-detail">
                        <span className="material-icons-outlined">inventory</span>
                        <div>
                          <label>Cant. Mínima</label>
                          <span>{bon.cantMinima || 0}</span>
                        </div>
                      </div>
                      <div className="policy-detail">
                        <span className="material-icons-outlined">shopping_basket</span>
                        <div>
                          <label>Producto Bonificado</label>
                          <span>{bon.bonProdDesc || bon.bonProdCode || '-'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-icons-outlined">card_giftcard</span>
                <p>No hay políticas de bonificación definidas para este producto</p>
              </div>
            )}
          </div>
        )}

        {/* Descuentos Tab */}
        {activeTab === 'descuentos' && producto && (
          <div className="tab-content">
            <div className="policies-header">
              <h3>
                <span className="material-icons-outlined">local_offer</span>
                Políticas de Descuento
              </h3>
              <span className="policy-count">{descuentos.length} registros</span>
            </div>

            {loadingPolicies ? (
              <div className="loading-policies">Cargando políticas...</div>
            ) : descuentos.length > 0 ? (
              <div className="policies-list">
                {descuentos.map((desc) => (
                  <div key={desc.recordID} className="policy-card descuentos">
                    <div className="policy-header">
                      <div className="policy-icon">
                        <span className="material-icons-outlined">local_offer</span>
                      </div>
                      <div className="policy-info">
                        <h4>{desc.cliDescripcion || desc.codCliente || 'General'}</h4>
                        <p className="policy-code">Cliente: {desc.codCliente || 'Todos'}</p>
                      </div>
                      <div className="policy-discount">
                        {formatCurrency(desc.descTotal)}
                      </div>
                    </div>
                    <div className="policy-details">
                      <div className="policy-detail">
                        <span className="material-icons-outlined">event</span>
                        <div>
                          <label>Vigencia</label>
                          <span>{formatDate(desc.descAplicaDesde)} - {formatDate(desc.descAplicaHasta)}</span>
                        </div>
                      </div>
                      <div className="policy-detail">
                        <span className="material-icons-outlined">inventory</span>
                        <div>
                          <label>Cantidad</label>
                          <span>{desc.cantDesde || 0} - {desc.cantHasta || '∞'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-icons-outlined">local_offer</span>
                <p>No hay políticas de descuento definidas para este producto</p>
              </div>
            )}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={loading || Object.keys(validationErrors).length > 0}>
            <span className="material-icons-outlined">save</span>
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
          <button type="button" className="btn-cancel" onClick={handleCancel}>
            <span className="material-icons-outlined">close</span>
            Cancelar
          </button>
        </div>
      </form>

      {/* Modales */}
      {showPrecioModal && producto && (
        <PrecioModal
          precio={selectedPrecio}
          codProducto={producto.codProducto}
          onSave={handleSavePrecio}
          onClose={() => setShowPrecioModal(false)}
        />
      )}
    </div>
  );
};

export default ProductoFormImproved;
