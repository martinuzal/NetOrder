import { useState, useEffect } from 'react';
import type { PolComPrecios } from '../../types/polCom';
import type { Cliente } from '../../types';
import clienteService from '../../services/clienteService';
import './PrecioModal.css';

interface PrecioModalProps {
  precio?: PolComPrecios | null;
  codProducto: string;
  onSave: (precio: Partial<PolComPrecios>) => Promise<void>;
  onClose: () => void;
}

type TipoPrecio = 'general' | 'cliente' | 'grupo';

const PrecioModal = ({ precio, codProducto, onSave, onClose }: PrecioModalProps) => {
  const [tipoPrecio, setTipoPrecio] = useState<TipoPrecio>('general');
  const [formData, setFormData] = useState({
    codCliente: '',
    cliPrecioGpoCod: '',
    precAplicaDesde: '',
    precAplicaHasta: '',
    cantDesde: 0,
    cantHasta: 0,
    moneda: 'GTQ',
    unDePrecio: 1,
    precioTotal: 0,
  });

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (precio) {
      setFormData({
        codCliente: precio.codCliente || '',
        cliPrecioGpoCod: precio.cliPrecioGpoCod || '',
        precAplicaDesde: precio.precAplicaDesde ? precio.precAplicaDesde.split('T')[0] : '',
        precAplicaHasta: precio.precAplicaHasta ? precio.precAplicaHasta.split('T')[0] : '',
        cantDesde: precio.cantDesde || 0,
        cantHasta: precio.cantHasta || 0,
        moneda: precio.moneda || 'GTQ',
        unDePrecio: precio.unDePrecio || 1,
        precioTotal: precio.precioTotal || 0,
      });

      // Determinar tipo de precio
      if (precio.codCliente) {
        setTipoPrecio('cliente');
      } else if (precio.cliPrecioGpoCod) {
        setTipoPrecio('grupo');
      } else {
        setTipoPrecio('general');
      }
    }
  }, [precio]);

  const loadData = async () => {
    try {
      console.log('PrecioModal: Loading clientes...');
      const clientesData = await clienteService.getFiltered({ pageNumber: 1, pageSize: 1000 });
      console.log('PrecioModal: Clientes loaded:', clientesData.clientes.length);
      setClientes(clientesData.clientes);
    } catch (err) {
      console.error('PrecioModal: Error loading clientes:', err);
      setError('Error al cargar los clientes. Por favor, intenta de nuevo.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('prec') || name.includes('cant') || name === 'unDePrecio'
        ? parseFloat(value) || 0
        : value
    }));
  };

  const handleTipoPrecioChange = (tipo: TipoPrecio) => {
    setTipoPrecio(tipo);
    setFormData(prev => ({
      ...prev,
      codCliente: tipo === 'cliente' ? prev.codCliente : '',
      cliPrecioGpoCod: tipo === 'grupo' ? prev.cliPrecioGpoCod : '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const precioData: Partial<PolComPrecios> = {
        codProducto,
        codCliente: tipoPrecio === 'cliente' ? formData.codCliente : null,
        cliPrecioGpoCod: tipoPrecio === 'grupo' ? formData.cliPrecioGpoCod : null,
        precAplicaDesde: formData.precAplicaDesde,
        precAplicaHasta: formData.precAplicaHasta,
        cantDesde: formData.cantDesde,
        cantHasta: formData.cantHasta,
        moneda: formData.moneda,
        unDePrecio: formData.unDePrecio,
        precioTotal: formData.precioTotal,
      };

      if (precio) {
        precioData.recordID = precio.recordID;
      }

      await onSave(precioData);
      onClose();
    } catch (err: any) {
      setError(err.response?.data || 'Error al guardar el precio');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <span className="material-icons-outlined">sell</span>
            {precio ? 'Editar Precio' : 'Nuevo Precio'}
          </h2>
          <button className="btn-close" onClick={onClose}>
            <span className="material-icons-outlined">close</span>
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-section">
            <h3>Tipo de Precio</h3>
            <div className="tipo-precio-buttons">
              <button
                type="button"
                className={`tipo-btn ${tipoPrecio === 'general' ? 'active' : ''}`}
                onClick={() => handleTipoPrecioChange('general')}
              >
                <span className="material-icons-outlined">public</span>
                General (Todos)
              </button>
              <button
                type="button"
                className={`tipo-btn ${tipoPrecio === 'cliente' ? 'active' : ''}`}
                onClick={() => handleTipoPrecioChange('cliente')}
              >
                <span className="material-icons-outlined">person</span>
                Por Cliente
              </button>
              <button
                type="button"
                className={`tipo-btn ${tipoPrecio === 'grupo' ? 'active' : ''}`}
                onClick={() => handleTipoPrecioChange('grupo')}
              >
                <span className="material-icons-outlined">group</span>
                Por Grupo
              </button>
            </div>
          </div>

          {tipoPrecio === 'cliente' && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="codCliente">Cliente *</label>
                <select
                  id="codCliente"
                  name="codCliente"
                  value={formData.codCliente}
                  onChange={handleChange}
                  required
                  className="form-control"
                >
                  <option value="">Seleccione un cliente</option>
                  {clientes.map(cliente => (
                    <option key={cliente.codCliente} value={cliente.codCliente}>
                      {cliente.nombre} ({cliente.codCliente})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {tipoPrecio === 'grupo' && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cliPrecioGpoCod">Grupo de Precio *</label>
                <input
                  type="text"
                  id="cliPrecioGpoCod"
                  name="cliPrecioGpoCod"
                  value={formData.cliPrecioGpoCod}
                  onChange={handleChange}
                  required
                  className="form-control"
                  placeholder="Código del grupo de precio"
                  maxLength={40}
                />
              </div>
            </div>
          )}

          <div className="form-section">
            <h3>Vigencia</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="precAplicaDesde">Desde *</label>
                <input
                  type="date"
                  id="precAplicaDesde"
                  name="precAplicaDesde"
                  value={formData.precAplicaDesde}
                  onChange={handleChange}
                  required
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label htmlFor="precAplicaHasta">Hasta *</label>
                <input
                  type="date"
                  id="precAplicaHasta"
                  name="precAplicaHasta"
                  value={formData.precAplicaHasta}
                  onChange={handleChange}
                  required
                  className="form-control"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Cantidades</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cantDesde">Cantidad Desde</label>
                <input
                  type="number"
                  id="cantDesde"
                  name="cantDesde"
                  value={formData.cantDesde}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label htmlFor="cantHasta">Cantidad Hasta</label>
                <input
                  type="number"
                  id="cantHasta"
                  name="cantHasta"
                  value={formData.cantHasta}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="form-control"
                  placeholder="0 = ilimitado"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Precio</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="moneda">Moneda</label>
                <select
                  id="moneda"
                  name="moneda"
                  value={formData.moneda}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="GTQ">GTQ - Quetzal</option>
                  <option value="USD">USD - Dólar</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="unDePrecio">Unidad de Precio</label>
                <input
                  type="number"
                  id="unDePrecio"
                  name="unDePrecio"
                  value={formData.unDePrecio}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  className="form-control"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="precioTotal">Precio Total *</label>
                <input
                  type="number"
                  id="precioTotal"
                  name="precioTotal"
                  value={formData.precioTotal}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="form-control precio-total-input"
                />
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn-save" disabled={loading}>
              <span className="material-icons-outlined">save</span>
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" className="btn-cancel" onClick={onClose}>
              <span className="material-icons-outlined">close</span>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrecioModal;
