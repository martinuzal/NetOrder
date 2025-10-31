import { useState, useEffect } from 'react';
import type { Tarea, CreateTarea, UpdateTarea, TareaEstado, TareaPrioridad, TareaTipo } from '../../types/tarea';
import tareaService from '../../services/tareaService';
import { useNotifications } from '../../contexts/NotificationContext';
import './TareaForm.css';

interface TareaFormProps {
  tarea: Tarea | null;
  onSave: () => void;
  onCancel: () => void;
}

const TareaForm = ({ tarea, onSave, onCancel }: TareaFormProps) => {
  const { addNotification } = useNotifications();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    estado: 'Pendiente' as TareaEstado,
    prioridad: 'Media' as TareaPrioridad,
    tipo: '' as TareaTipo | '',
    codCliente: '',
    codVendedor: '',
    asignadoA: '',
    fechaVencimiento: '',
    creadoPor: '',
    notas: ''
  });

  useEffect(() => {
    if (tarea) {
      setFormData({
        titulo: tarea.titulo,
        descripcion: tarea.descripcion || '',
        estado: tarea.estado,
        prioridad: tarea.prioridad,
        tipo: tarea.tipo || '',
        codCliente: tarea.codCliente || '',
        codVendedor: tarea.codVendedor || '',
        asignadoA: tarea.asignadoA || '',
        fechaVencimiento: tarea.fechaVencimiento ?
          new Date(tarea.fechaVencimiento).toISOString().split('T')[0] : '',
        creadoPor: tarea.creadoPor || '',
        notas: tarea.notas || ''
      });
    }
  }, [tarea]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.titulo.trim()) {
      addNotification({
        title: 'Error',
        message: 'El título es obligatorio',
        type: 'error',
        category: 'tarea'
      });
      return;
    }

    try {
      setLoading(true);

      if (tarea) {
        // Actualizar
        const updateData: UpdateTarea = {
          titulo: formData.titulo,
          descripcion: formData.descripcion || undefined,
          estado: formData.estado,
          prioridad: formData.prioridad,
          tipo: formData.tipo || undefined,
          codCliente: formData.codCliente || undefined,
          codVendedor: formData.codVendedor || undefined,
          asignadoA: formData.asignadoA || undefined,
          fechaVencimiento: formData.fechaVencimiento ? new Date(formData.fechaVencimiento) : undefined,
          notas: formData.notas || undefined
        };
        await tareaService.updateTarea(tarea.id, updateData);
        addNotification({
          title: 'Éxito',
          message: 'Tarea actualizada exitosamente',
          type: 'success',
          category: 'tarea'
        });
      } else {
        // Crear
        const createData: CreateTarea = {
          titulo: formData.titulo,
          descripcion: formData.descripcion || undefined,
          estado: formData.estado,
          prioridad: formData.prioridad,
          tipo: formData.tipo || undefined,
          codCliente: formData.codCliente || undefined,
          codVendedor: formData.codVendedor || undefined,
          asignadoA: formData.asignadoA || undefined,
          fechaVencimiento: formData.fechaVencimiento ? new Date(formData.fechaVencimiento) : undefined,
          creadoPor: formData.creadoPor || undefined,
          notas: formData.notas || undefined
        };
        await tareaService.createTarea(createData);
        addNotification({
          title: 'Éxito',
          message: 'Tarea creada exitosamente',
          type: 'success',
          category: 'tarea'
        });
      }

      onSave();
    } catch (error) {
      addNotification({
        title: 'Error',
        message: `Error al ${tarea ? 'actualizar' : 'crear'} la tarea`,
        type: 'error',
        category: 'tarea'
      });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tarea-form-container">
      <div className="form-header">
        <h2>{tarea ? 'Editar Tarea' : 'Nueva Tarea'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="tarea-form">
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="titulo">
              Título <span className="required">*</span>
            </label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              value={formData.titulo}
              onChange={handleChange}
              required
              maxLength={200}
              placeholder="Ingrese el título de la tarea"
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              placeholder="Descripción detallada de la tarea"
            />
          </div>

          <div className="form-group">
            <label htmlFor="estado">
              Estado <span className="required">*</span>
            </label>
            <select
              id="estado"
              name="estado"
              value={formData.estado}
              onChange={handleChange}
              required
            >
              <option value="Pendiente">Pendiente</option>
              <option value="EnProgreso">En Progreso</option>
              <option value="Completada">Completada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="prioridad">
              Prioridad <span className="required">*</span>
            </label>
            <select
              id="prioridad"
              name="prioridad"
              value={formData.prioridad}
              onChange={handleChange}
              required
            >
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tipo">Tipo</label>
            <select
              id="tipo"
              name="tipo"
              value={formData.tipo}
              onChange={handleChange}
            >
              <option value="">Seleccione...</option>
              <option value="Seguimiento">Seguimiento</option>
              <option value="Visita">Visita</option>
              <option value="Llamada">Llamada</option>
              <option value="Email">Email</option>
              <option value="Reunion">Reunión</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="fechaVencimiento">Fecha de Vencimiento</label>
            <input
              type="date"
              id="fechaVencimiento"
              name="fechaVencimiento"
              value={formData.fechaVencimiento}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="codCliente">Código de Cliente</label>
            <input
              type="text"
              id="codCliente"
              name="codCliente"
              value={formData.codCliente}
              onChange={handleChange}
              maxLength={10}
              placeholder="Ej: CLI001"
            />
          </div>

          <div className="form-group">
            <label htmlFor="codVendedor">Código de Vendedor</label>
            <input
              type="text"
              id="codVendedor"
              name="codVendedor"
              value={formData.codVendedor}
              onChange={handleChange}
              maxLength={10}
              placeholder="Ej: VEN001"
            />
          </div>

          <div className="form-group">
            <label htmlFor="asignadoA">Asignado A</label>
            <input
              type="text"
              id="asignadoA"
              name="asignadoA"
              value={formData.asignadoA}
              onChange={handleChange}
              maxLength={50}
              placeholder="Nombre del responsable"
            />
          </div>

          {!tarea && (
            <div className="form-group">
              <label htmlFor="creadoPor">Creado Por</label>
              <input
                type="text"
                id="creadoPor"
                name="creadoPor"
                value={formData.creadoPor}
                onChange={handleChange}
                maxLength={50}
                placeholder="Nombre del creador"
              />
            </div>
          )}

          <div className="form-group full-width">
            <label htmlFor="notas">Notas</label>
            <textarea
              id="notas"
              name="notas"
              value={formData.notas}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              placeholder="Notas adicionales sobre la tarea"
            />
          </div>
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
            className="btn-save"
            disabled={loading}
          >
            {loading ? 'Guardando...' : tarea ? 'Actualizar' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TareaForm;
