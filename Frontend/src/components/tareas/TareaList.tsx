import { useState, useEffect } from 'react';
import type { Tarea, TareaFiltros, TareaEstado, TareaPrioridad, TareaTipo } from '../../types/tarea';
import tareaService from '../../services/tareaService';
import { useNotifications } from '../../contexts/NotificationContext';
import './TareaList.css';

interface TareaListProps {
  onEdit: (tarea: Tarea) => void;
  onDelete: () => void;
}

const TareaList = ({ onEdit, onDelete }: TareaListProps) => {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalTareas, setTotalTareas] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const { addNotification } = useNotifications();

  const [filtros, setFiltros] = useState<TareaFiltros>({
    pageNumber: 1,
    pageSize: 20
  });

  useEffect(() => {
    loadTareas();
  }, [filtros]);

  const loadTareas = async () => {
    try {
      setLoading(true);
      const response = await tareaService.getTareas(filtros);
      setTareas(response.tareas);
      setTotalTareas(response.totalTareas);
      setTotalPaginas(response.totalPaginas);
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Error al cargar las tareas',
        type: 'error',
        category: 'tarea'
      });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta tarea?')) return;

    try {
      await tareaService.deleteTarea(id);
      addNotification({
        title: 'Éxito',
        message: 'Tarea eliminada exitosamente',
        type: 'success',
        category: 'tarea'
      });
      onDelete();
      loadTareas();
    } catch (error) {
      addNotification({
        title: 'Error',
        message: 'Error al eliminar la tarea',
        type: 'error',
        category: 'tarea'
      });
      console.error('Error:', error);
    }
  };

  const handleFilterChange = (key: keyof TareaFiltros, value: any) => {
    setFiltros(prev => ({
      ...prev,
      [key]: value,
      pageNumber: 1 // Reset to first page on filter change
    }));
  };

  const clearFilters = () => {
    setFiltros({
      pageNumber: 1,
      pageSize: 20
    });
  };

  const getPrioridadClass = (prioridad: TareaPrioridad) => {
    const classes: Record<TareaPrioridad, string> = {
      'Baja': 'prioridad-baja',
      'Media': 'prioridad-media',
      'Alta': 'prioridad-alta',
      'Urgente': 'prioridad-urgente'
    };
    return classes[prioridad] || '';
  };

  const getEstadoClass = (estado: TareaEstado) => {
    const classes: Record<TareaEstado, string> = {
      'Pendiente': 'estado-pendiente',
      'EnProgreso': 'estado-en-progreso',
      'Completada': 'estado-completada',
      'Cancelada': 'estado-cancelada'
    };
    return classes[estado] || '';
  };

  const formatDate = (date?: Date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-GT');
  };

  const isVencida = (tarea: Tarea) => {
    if (!tarea.fechaVencimiento || tarea.estado === 'Completada') return false;
    return new Date(tarea.fechaVencimiento) < new Date();
  };

  if (loading) {
    return <div className="loading">Cargando tareas...</div>;
  }

  return (
    <div className="tarea-list-container">
      <div className="filters-section">
        <h3>Filtros</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Estado</label>
            <select
              value={filtros.estado || ''}
              onChange={(e) => handleFilterChange('estado', e.target.value || undefined)}
            >
              <option value="">Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="EnProgreso">En Progreso</option>
              <option value="Completada">Completada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Prioridad</label>
            <select
              value={filtros.prioridad || ''}
              onChange={(e) => handleFilterChange('prioridad', e.target.value || undefined)}
            >
              <option value="">Todas</option>
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Tipo</label>
            <select
              value={filtros.tipo || ''}
              onChange={(e) => handleFilterChange('tipo', e.target.value || undefined)}
            >
              <option value="">Todos</option>
              <option value="Seguimiento">Seguimiento</option>
              <option value="Visita">Visita</option>
              <option value="Llamada">Llamada</option>
              <option value="Email">Email</option>
              <option value="Reunion">Reunión</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="filter-group">
            <label>
              <input
                type="checkbox"
                checked={filtros.vencidas || false}
                onChange={(e) => handleFilterChange('vencidas', e.target.checked || undefined)}
              />
              Solo vencidas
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
        <p>Mostrando {tareas.length} de {totalTareas} tareas</p>
      </div>

      <div className="tarea-table-wrapper">
        <table className="tarea-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Cliente</th>
              <th>Vendedor</th>
              <th>Estado</th>
              <th>Prioridad</th>
              <th>Tipo</th>
              <th>Fecha Creación</th>
              <th>Vencimiento</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tareas.length === 0 ? (
              <tr>
                <td colSpan={9} className="no-data">
                  No se encontraron tareas
                </td>
              </tr>
            ) : (
              tareas.map((tarea) => (
                <tr key={tarea.id} className={isVencida(tarea) ? 'tarea-vencida' : ''}>
                  <td>
                    <div className="tarea-titulo">
                      {tarea.titulo}
                      {isVencida(tarea) && <span className="badge-vencida">Vencida</span>}
                    </div>
                  </td>
                  <td>{tarea.nombreCliente || '-'}</td>
                  <td>{tarea.nombreVendedor || '-'}</td>
                  <td>
                    <span className={`badge ${getEstadoClass(tarea.estado)}`}>
                      {tarea.estado === 'EnProgreso' ? 'En Progreso' : tarea.estado}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getPrioridadClass(tarea.prioridad)}`}>
                      {tarea.prioridad}
                    </span>
                  </td>
                  <td>{tarea.tipo || '-'}</td>
                  <td>{formatDate(tarea.fechaCreacion)}</td>
                  <td>{formatDate(tarea.fechaVencimiento)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-action btn-edit"
                        onClick={() => onEdit(tarea)}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-action btn-delete"
                        onClick={() => handleDelete(tarea.id)}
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

export default TareaList;
