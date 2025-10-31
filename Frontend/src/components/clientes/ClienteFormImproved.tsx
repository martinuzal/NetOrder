import { useState, useEffect, useCallback } from 'react';
import type { Cliente, ClienteCreateDto, ClienteUpdateDto, ClienteDireccion } from '../../types';
import clienteService from '../../services/clienteService';
import vendedorService, { type Vendedor } from '../../services/vendedorService';
import { canalService } from '../../services/canalService';
import type { Canal } from '../../types/canal';
import pedidoService from '../../services/pedidoService';
import './ClienteFormImproved.css';

interface ClienteFormProps {
  cliente?: Cliente | null;
  onSave: () => void;
  onCancel: () => void;
}

interface DireccionForm {
  codDireccion: string;
  direccion: string;
  latitud?: number;
  longitud?: number;
  isPrincipal?: boolean;
}

interface ValidationErrors {
  [key: string]: string;
}

type TabType = 'general' | 'contacto' | 'ubicacion' | 'comercial' | 'direcciones' | 'info';

const DEPARTAMENTOS_GUATEMALA = [
  'Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula',
  'El Progreso', 'Escuintla', 'Guatemala', 'Huehuetenango',
  'Izabal', 'Jalapa', 'Jutiapa', 'Petén',
  'Quetzaltenango', 'Quiché', 'Retalhuleu', 'Sacatepéquez',
  'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez',
  'Totonicapán', 'Zacapa'
];

const ClienteFormImproved = ({ cliente, onSave, onCancel }: ClienteFormProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [formData, setFormData] = useState<ClienteCreateDto>({
    codCliente: '',
    nombre: '',
    razonSocial: '',
    calleNum: '',
    localidad: '',
    provincia: '',
    telefono: '',
    mail: '',
    codVendedor: '',
    codCanal: '',
    sucursal: '',
    precio: '',
    descuento: '',
    bonificacion: '',
    descuentoCabecera: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [canales, setCanales] = useState<Canal[]>([]);
  const [direcciones, setDirecciones] = useState<DireccionForm[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [clientBalance, setClientBalance] = useState<number>(0);
  const [modifiedFields, setModifiedFields] = useState<Set<string>>(new Set());

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [vendedoresData, canalesData] = await Promise.all([
          vendedorService.getAll(),
          canalService.getAll()
        ]);
        setVendedores(vendedoresData);
        setCanales(canalesData);
      } catch (err) {
        console.error('Error loading data:', err);
      }
    };
    loadData();
  }, []);

  // Load cliente data
  useEffect(() => {
    if (cliente) {
      setFormData({
        codCliente: cliente.codCliente,
        nombre: cliente.nombre || '',
        razonSocial: cliente.razonSocial || '',
        calleNum: cliente.calleNum || '',
        localidad: cliente.localidad || '',
        provincia: cliente.provincia || '',
        telefono: cliente.telefono || '',
        mail: cliente.mail || '',
        codVendedor: cliente.codVendedor || '',
        codCanal: cliente.codCanal || '',
        sucursal: cliente.sucursal || '',
        precio: cliente.precio || '',
        descuento: cliente.descuento || '',
        bonificacion: cliente.bonificacion || '',
        descuentoCabecera: cliente.descuentoCabecera || 0,
      });

      if (cliente.direcciones) {
        setDirecciones(
          cliente.direcciones.map((d: ClienteDireccion, index: number) => ({
            codDireccion: d.codDireccion,
            direccion: d.direccion || '',
            isPrincipal: index === 0
          }))
        );
      }

      // Load recent orders
      loadRecentOrders(cliente.codCliente);
    }
  }, [cliente]);

  // Load recent orders for existing cliente
  const loadRecentOrders = async (codCliente: string) => {
    try {
      const response = await pedidoService.getFiltered({
        codCliente,
        pageNumber: 1,
        pageSize: 5
      });
      setRecentOrders(response.pedidos || []);
    } catch (err) {
      console.error('Error loading recent orders:', err);
    }
  };

  // Auto-save draft
  useEffect(() => {
    if (isDirty && cliente) {
      const timer = setTimeout(() => {
        saveDraft();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [formData, isDirty]);

  const saveDraft = () => {
    localStorage.setItem(`cliente-draft-${cliente?.codCliente}`, JSON.stringify(formData));
    setLastSaved(new Date());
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
      case 'mail':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Email inválido';
        }
        break;
      case 'telefono':
        if (value && !/^\d{8,}$/.test(value.replace(/[\s-]/g, ''))) {
          return 'Teléfono debe tener al menos 8 dígitos';
        }
        break;
      case 'codCliente':
        if (!value) {
          return 'Código de cliente es requerido';
        }
        if (value.length > 10) {
          return 'Código no puede exceder 10 caracteres';
        }
        break;
      case 'nombre':
        if (!value) {
          return 'Nombre es requerido';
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

  // Auto-generate codigo from nombre
  const generateCodigo = () => {
    if (!formData.nombre || cliente) return;

    const codigo = formData.nombre
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 10);

    setFormData(prev => ({ ...prev, codCliente: codigo }));
  };

  const geocodeAddress = async (direccion: string): Promise<{ lat: number; lng: number } | null> => {
    try {
      const fullAddress = `${direccion}, ${formData.localidad}, ${formData.provincia}, Guatemala`;
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
    } catch (err) {
      console.error('Error geocoding address:', err);
    }
    return null;
  };

  const handleAddDireccion = () => {
    const newCodigo = `DIR${(direcciones.length + 1).toString().padStart(3, '0')}`;
    setDirecciones([...direcciones, {
      codDireccion: newCodigo,
      direccion: '',
      isPrincipal: direcciones.length === 0
    }]);
  };

  const handleDireccionChange = (index: number, value: string) => {
    const newDirecciones = [...direcciones];
    newDirecciones[index].direccion = value;
    setDirecciones(newDirecciones);
    setIsDirty(true);
  };

  const handleSetPrincipal = (index: number) => {
    const newDirecciones = direcciones.map((dir, i) => ({
      ...dir,
      isPrincipal: i === index
    }));
    setDirecciones(newDirecciones);
    setIsDirty(true);
  };

  const handleGeocodeClick = async (index: number) => {
    const direccion = direcciones[index];
    if (!direccion.direccion) {
      alert('Por favor ingrese una dirección primero');
      return;
    }

    const coords = await geocodeAddress(direccion.direccion);
    if (coords) {
      const newDirecciones = [...direcciones];
      newDirecciones[index].latitud = coords.lat;
      newDirecciones[index].longitud = coords.lng;
      setDirecciones(newDirecciones);
    } else {
      alert('No se pudo georeferenciar la dirección');
    }
  };

  const handleRemoveDireccion = (index: number) => {
    setDirecciones(direcciones.filter((_, i) => i !== index));
    setIsDirty(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const errors: ValidationErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key as keyof ClienteCreateDto]);
      if (error) errors[key] = error;
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (cliente) {
        const updateData: ClienteUpdateDto = { ...formData };
        delete (updateData as any).codCliente;
        await clienteService.update(cliente.codCliente, updateData);
      } else {
        await clienteService.create(formData);
      }

      setIsDirty(false);
      setModifiedFields(new Set());
      localStorage.removeItem(`cliente-draft-${cliente?.codCliente}`);
      onSave();
    } catch (err: any) {
      setError(err.response?.data || 'Error al guardar el cliente');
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

  return (
    <div className="cliente-form-improved">
      <div className="form-header">
        <div>
          <h2>{cliente ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
          {lastSaved && (
            <span className="auto-save-indicator">
              Guardado automáticamente {lastSaved.toLocaleTimeString()}
            </span>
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
          <span className="material-icons-outlined">person</span>
          Información General
        </button>
        <button
          type="button"
          className={`tab-button ${activeTab === 'contacto' ? 'active' : ''}`}
          onClick={() => setActiveTab('contacto')}
        >
          <span className="material-icons-outlined">contact_mail</span>
          Contacto
        </button>
        <button
          type="button"
          className={`tab-button ${activeTab === 'ubicacion' ? 'active' : ''}`}
          onClick={() => setActiveTab('ubicacion')}
        >
          <span className="material-icons-outlined">location_on</span>
          Ubicación
        </button>
        <button
          type="button"
          className={`tab-button ${activeTab === 'comercial' ? 'active' : ''}`}
          onClick={() => setActiveTab('comercial')}
        >
          <span className="material-icons-outlined">business_center</span>
          Condiciones Comerciales
        </button>
        {cliente && (
          <>
            <button
              type="button"
              className={`tab-button ${activeTab === 'direcciones' ? 'active' : ''}`}
              onClick={() => setActiveTab('direcciones')}
            >
              <span className="material-icons-outlined">map</span>
              Direcciones ({direcciones.length})
            </button>
            <button
              type="button"
              className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
              onClick={() => setActiveTab('info')}
            >
              <span className="material-icons-outlined">info</span>
              Información Adicional
            </button>
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} className="cliente-form">
        {/* General Tab */}
        {activeTab === 'general' && (
          <div className="tab-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="codCliente">
                  Código Cliente *
                  {!cliente && formData.nombre && (
                    <button
                      type="button"
                      className="btn-generate"
                      onClick={generateCodigo}
                      title="Generar código desde nombre"
                    >
                      <span className="material-icons-outlined">auto_awesome</span>
                    </button>
                  )}
                </label>
                <input
                  type="text"
                  id="codCliente"
                  name="codCliente"
                  value={formData.codCliente}
                  onChange={handleChange}
                  className={getFieldClassName('codCliente')}
                  disabled={!!cliente}
                  required
                  maxLength={10}
                />
                {validationErrors.codCliente && (
                  <span className="field-error">{validationErrors.codCliente}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="nombre">Nombre *</label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  className={getFieldClassName('nombre')}
                  required
                  maxLength={100}
                />
                {validationErrors.nombre && (
                  <span className="field-error">{validationErrors.nombre}</span>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="razonSocial">Razón Social</label>
                <input
                  type="text"
                  id="razonSocial"
                  name="razonSocial"
                  value={formData.razonSocial}
                  onChange={handleChange}
                  className={getFieldClassName('razonSocial')}
                  maxLength={50}
                />
              </div>
            </div>
          </div>
        )}

        {/* Contacto Tab */}
        {activeTab === 'contacto' && (
          <div className="tab-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="telefono">
                  <span className="material-icons-outlined">phone</span>
                  Teléfono
                </label>
                <input
                  type="text"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  className={getFieldClassName('telefono')}
                  maxLength={50}
                  placeholder="12345678"
                />
                {validationErrors.telefono && (
                  <span className="field-error">{validationErrors.telefono}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="mail">
                  <span className="material-icons-outlined">email</span>
                  Email
                </label>
                <input
                  type="email"
                  id="mail"
                  name="mail"
                  value={formData.mail}
                  onChange={handleChange}
                  className={getFieldClassName('mail')}
                  maxLength={250}
                  placeholder="cliente@ejemplo.com"
                />
                {validationErrors.mail && (
                  <span className="field-error">{validationErrors.mail}</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Ubicación Tab */}
        {activeTab === 'ubicacion' && (
          <div className="tab-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="calleNum">Dirección Principal</label>
                <input
                  type="text"
                  id="calleNum"
                  name="calleNum"
                  value={formData.calleNum}
                  onChange={handleChange}
                  className={getFieldClassName('calleNum')}
                  maxLength={50}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="provincia">Departamento</label>
                <select
                  id="provincia"
                  name="provincia"
                  value={formData.provincia}
                  onChange={handleChange}
                  className={getFieldClassName('provincia')}
                >
                  <option value="">Seleccione un departamento</option>
                  {DEPARTAMENTOS_GUATEMALA.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="localidad">Municipio/Localidad</label>
                <input
                  type="text"
                  id="localidad"
                  name="localidad"
                  value={formData.localidad}
                  onChange={handleChange}
                  className={getFieldClassName('localidad')}
                  maxLength={50}
                />
              </div>
            </div>
          </div>
        )}

        {/* Comercial Tab */}
        {activeTab === 'comercial' && (
          <div className="tab-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="codVendedor">Vendedor Asignado</label>
                <select
                  id="codVendedor"
                  name="codVendedor"
                  value={formData.codVendedor}
                  onChange={handleChange}
                  className={getFieldClassName('codVendedor')}
                >
                  <option value="">Seleccione un vendedor</option>
                  {vendedores.map((vendedor) => (
                    <option key={vendedor.codVendedor} value={vendedor.codVendedor}>
                      {vendedor.nombre} ({vendedor.codVendedor})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="codCanal">Canal de Venta</label>
                <select
                  id="codCanal"
                  name="codCanal"
                  value={formData.codCanal}
                  onChange={handleChange}
                  className={getFieldClassName('codCanal')}
                >
                  <option value="">Seleccione un canal</option>
                  {canales.map((canal) => (
                    <option key={canal.code} value={canal.code}>
                      {canal.description} ({canal.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="sucursal">Sucursal</label>
                <input
                  type="text"
                  id="sucursal"
                  name="sucursal"
                  value={formData.sucursal}
                  onChange={handleChange}
                  className={getFieldClassName('sucursal')}
                  maxLength={3}
                />
              </div>

              <div className="form-group">
                <label htmlFor="descuentoCabecera">Descuento Cabecera (%)</label>
                <input
                  type="number"
                  id="descuentoCabecera"
                  name="descuentoCabecera"
                  value={formData.descuentoCabecera}
                  onChange={handleChange}
                  className={getFieldClassName('descuentoCabecera')}
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="precio">Lista de Precios</label>
                <input
                  type="text"
                  id="precio"
                  name="precio"
                  value={formData.precio}
                  onChange={handleChange}
                  className={getFieldClassName('precio')}
                  maxLength={3}
                />
              </div>

              <div className="form-group">
                <label htmlFor="descuento">Código Descuento</label>
                <input
                  type="text"
                  id="descuento"
                  name="descuento"
                  value={formData.descuento}
                  onChange={handleChange}
                  className={getFieldClassName('descuento')}
                  maxLength={3}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="bonificacion">Código Bonificación</label>
                <input
                  type="text"
                  id="bonificacion"
                  name="bonificacion"
                  value={formData.bonificacion}
                  onChange={handleChange}
                  className={getFieldClassName('bonificacion')}
                  maxLength={3}
                />
              </div>
            </div>
          </div>
        )}

        {/* Direcciones Tab */}
        {activeTab === 'direcciones' && cliente && (
          <div className="tab-content">
            <div className="direcciones-header">
              <h3>Gestión de Direcciones</h3>
              <button
                type="button"
                className="btn-add-direccion"
                onClick={handleAddDireccion}
              >
                <span className="material-icons-outlined">add</span>
                Agregar Dirección
              </button>
            </div>

            <div className="direcciones-list">
              {direcciones.map((dir, index) => (
                <div key={dir.codDireccion} className={`direccion-card ${dir.isPrincipal ? 'principal' : ''}`}>
                  <div className="direccion-header">
                    <span className="direccion-badge">
                      {dir.isPrincipal && <span className="material-icons-outlined">star</span>}
                      Dirección {index + 1}
                    </span>
                    <div className="direccion-actions">
                      {!dir.isPrincipal && (
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => handleSetPrincipal(index)}
                          title="Marcar como principal"
                        >
                          <span className="material-icons-outlined">star_border</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleGeocodeClick(index)}
                        title="Georeferenciar"
                      >
                        <span className="material-icons-outlined">location_searching</span>
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => handleRemoveDireccion(index)}
                        title="Eliminar"
                      >
                        <span className="material-icons-outlined">delete</span>
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={dir.direccion}
                    onChange={(e) => handleDireccionChange(index, e.target.value)}
                    placeholder="Ingrese la dirección completa"
                    className="direccion-input"
                  />

                  {dir.latitud && dir.longitud && (
                    <div className="geocode-result">
                      <span className="material-icons-outlined">check_circle</span>
                      <span>Georeferenciado: {dir.latitud.toFixed(6)}, {dir.longitud.toFixed(6)}</span>
                      <a
                        href={`https://www.google.com/maps?q=${dir.latitud},${dir.longitud}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="map-link"
                      >
                        <span className="material-icons-outlined">open_in_new</span>
                        Ver en mapa
                      </a>
                    </div>
                  )}
                </div>
              ))}

              {direcciones.length === 0 && (
                <div className="empty-state">
                  <span className="material-icons-outlined">location_off</span>
                  <p>No hay direcciones adicionales registradas</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Info Tab */}
        {activeTab === 'info' && cliente && (
          <div className="tab-content">
            <div className="info-section">
              <h3>
                <span className="material-icons-outlined">shopping_cart</span>
                Últimos Pedidos
              </h3>
              {recentOrders.length > 0 ? (
                <div className="recent-orders">
                  {recentOrders.map((order) => (
                    <div key={`${order.userID}-${order.codPedido}`} className="order-item">
                      <div className="order-info">
                        <span className="order-number">Pedido #{order.codPedido}</span>
                        <span className="order-date">
                          {new Date(order.dates).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="order-total">
                        Q {order.totalPedido?.toFixed(2) || '0.00'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-data">No hay pedidos registrados</p>
              )}
            </div>

            <div className="info-section">
              <h3>
                <span className="material-icons-outlined">account_balance_wallet</span>
                Estado de Cuenta
              </h3>
              <div className="balance-card">
                <div className="balance-item">
                  <span className="balance-label">Saldo Actual</span>
                  <span className={`balance-value ${clientBalance >= 0 ? 'positive' : 'negative'}`}>
                    Q {Math.abs(clientBalance).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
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
    </div>
  );
};

export default ClienteFormImproved;
