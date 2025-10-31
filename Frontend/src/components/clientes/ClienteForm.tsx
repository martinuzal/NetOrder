import { useState, useEffect } from 'react';
import type { Cliente, ClienteCreateDto, ClienteUpdateDto, ClienteDireccion } from '../../types';
import clienteService from '../../services/clienteService';
import vendedorService, { type Vendedor } from '../../services/vendedorService';
import './ClienteForm.css';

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
}

const ClienteForm = ({ cliente, onSave, onCancel }: ClienteFormProps) => {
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
  const [direcciones, setDirecciones] = useState<DireccionForm[]>([]);
  const [showAddressMap, setShowAddressMap] = useState(false);

  useEffect(() => {
    const loadVendedores = async () => {
      try {
        const data = await vendedorService.getAll();
        setVendedores(data);
      } catch (err) {
        console.error('Error loading vendedores:', err);
      }
    };
    loadVendedores();
  }, []);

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

      // Cargar direcciones del cliente
      if (cliente.direcciones) {
        setDirecciones(
          cliente.direcciones.map((d: ClienteDireccion) => ({
            codDireccion: d.codDireccion,
            direccion: d.direccion || '',
          }))
        );
      }
    }
  }, [cliente]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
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
    setDirecciones([...direcciones, { codDireccion: newCodigo, direccion: '' }]);
  };

  const handleDireccionChange = (index: number, value: string) => {
    const newDirecciones = [...direcciones];
    newDirecciones[index].direccion = value;
    setDirecciones(newDirecciones);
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
      alert(`Dirección georeferenciada: ${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`);
    } else {
      alert('No se pudo georeferenciar la dirección');
    }
  };

  const handleRemoveDireccion = (index: number) => {
    setDirecciones(direcciones.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (cliente) {
        // Actualizar cliente existente
        const updateData: ClienteUpdateDto = { ...formData };
        delete (updateData as any).codCliente; // No se puede actualizar el código
        await clienteService.update(cliente.codCliente, updateData);
      } else {
        // Crear nuevo cliente
        await clienteService.create(formData);
      }
      onSave();
    } catch (err: any) {
      setError(err.response?.data || 'Error al guardar el cliente');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cliente-form-container">
      <h2>{cliente ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="cliente-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="codCliente">Código Cliente *</label>
            <input
              type="text"
              id="codCliente"
              name="codCliente"
              value={formData.codCliente}
              onChange={handleChange}
              disabled={!!cliente}
              required
              maxLength={10}
            />
          </div>

          <div className="form-group">
            <label htmlFor="nombre">Nombre *</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
              maxLength={100}
            />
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
              maxLength={50}
            />
          </div>

          <div className="form-group">
            <label htmlFor="telefono">Teléfono</label>
            <input
              type="text"
              id="telefono"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              maxLength={50}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mail">Email</label>
            <input
              type="email"
              id="mail"
              name="mail"
              value={formData.mail}
              onChange={handleChange}
              maxLength={250}
            />
          </div>

          <div className="form-group">
            <label htmlFor="calleNum">Dirección</label>
            <input
              type="text"
              id="calleNum"
              name="calleNum"
              value={formData.calleNum}
              onChange={handleChange}
              maxLength={50}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="localidad">Localidad</label>
            <input
              type="text"
              id="localidad"
              name="localidad"
              value={formData.localidad}
              onChange={handleChange}
              maxLength={50}
            />
          </div>

          <div className="form-group">
            <label htmlFor="provincia">Provincia</label>
            <input
              type="text"
              id="provincia"
              name="provincia"
              value={formData.provincia}
              onChange={handleChange}
              maxLength={50}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="codVendedor">Vendedor</label>
            <select
              id="codVendedor"
              name="codVendedor"
              value={formData.codVendedor}
              onChange={handleChange}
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
            <label htmlFor="codCanal">Código Canal</label>
            <input
              type="text"
              id="codCanal"
              name="codCanal"
              value={formData.codCanal}
              onChange={handleChange}
              maxLength={3}
            />
          </div>
        </div>

        {cliente && (
          <>
            <h3>Direcciones</h3>
            <div className="direcciones-section">
              {direcciones.map((dir, index) => (
                <div key={dir.codDireccion} className="direccion-item">
                  <div className="form-group">
                    <label htmlFor={`direccion-${index}`}>Dirección {index + 1}</label>
                    <div className="direccion-input-group">
                      <input
                        type="text"
                        id={`direccion-${index}`}
                        value={dir.direccion}
                        onChange={(e) => handleDireccionChange(index, e.target.value)}
                        placeholder="Ingrese la dirección"
                      />
                      <button
                        type="button"
                        className="btn-geocode"
                        onClick={() => handleGeocodeClick(index)}
                        title="Georeferenciar dirección"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                          <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="btn-remove-dir"
                        onClick={() => handleRemoveDireccion(index)}
                        title="Eliminar dirección"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                    {dir.latitud && dir.longitud && (
                      <div className="geocode-result">
                        Coordenadas: {dir.latitud.toFixed(6)}, {dir.longitud.toFixed(6)}
                        <a
                          href={`https://www.google.com/maps?q=${dir.latitud},${dir.longitud}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="map-link"
                        >
                          Ver en mapa
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="btn-add-direccion"
                onClick={handleAddDireccion}
              >
                + Agregar Dirección
              </button>
            </div>
          </>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="sucursal">Sucursal</label>
            <input
              type="text"
              id="sucursal"
              name="sucursal"
              value={formData.sucursal}
              onChange={handleChange}
              maxLength={3}
            />
          </div>

          <div className="form-group">
            <label htmlFor="descuentoCabecera">Descuento Cabecera</label>
            <input
              type="number"
              id="descuentoCabecera"
              name="descuentoCabecera"
              value={formData.descuentoCabecera}
              onChange={handleChange}
            />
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

export default ClienteForm;
