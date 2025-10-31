import type {
  Tarea,
  CreateTarea,
  UpdateTarea,
  TareaFiltros,
  TareaEstadisticas,
  TareaResponse
} from '../types/tarea';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

class TareaService {
  // Obtener tareas con filtros
  async getTareas(filtros: TareaFiltros): Promise<TareaResponse> {
    try {
      const params = new URLSearchParams();

      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.prioridad) params.append('prioridad', filtros.prioridad);
      if (filtros.tipo) params.append('tipo', filtros.tipo);
      if (filtros.codCliente) params.append('codCliente', filtros.codCliente);
      if (filtros.codVendedor) params.append('codVendedor', filtros.codVendedor);
      if (filtros.asignadoA) params.append('asignadoA', filtros.asignadoA);
      if (filtros.fechaDesde) params.append('fechaDesde', filtros.fechaDesde.toISOString());
      if (filtros.fechaHasta) params.append('fechaHasta', filtros.fechaHasta.toISOString());
      if (filtros.vencidas !== undefined) params.append('vencidas', String(filtros.vencidas));
      params.append('pageNumber', String(filtros.pageNumber));
      params.append('pageSize', String(filtros.pageSize));

      const response = await fetch(`${API_URL}/tareas?${params}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al obtener tareas: ${response.statusText}`);
      }

      const data = await response.json();

      // Convertir fechas string a Date
      return {
        ...data,
        tareas: data.tareas.map((t: any) => this.parseTarea(t))
      };
    } catch (error) {
      console.error('Error obteniendo tareas:', error);
      throw error;
    }
  }

  // Obtener una tarea por ID
  async getTarea(id: number): Promise<Tarea> {
    try {
      const response = await fetch(`${API_URL}/tareas/${id}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al obtener tarea: ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseTarea(data);
    } catch (error) {
      console.error('Error obteniendo tarea:', error);
      throw error;
    }
  }

  // Crear nueva tarea
  async createTarea(tarea: CreateTarea): Promise<Tarea> {
    try {
      const response = await fetch(`${API_URL}/tareas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tarea),
      });

      if (!response.ok) {
        throw new Error(`Error al crear tarea: ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseTarea(data);
    } catch (error) {
      console.error('Error creando tarea:', error);
      throw error;
    }
  }

  // Actualizar tarea
  async updateTarea(id: number, tarea: UpdateTarea): Promise<Tarea> {
    try {
      const response = await fetch(`${API_URL}/tareas/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tarea),
      });

      if (!response.ok) {
        throw new Error(`Error al actualizar tarea: ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseTarea(data);
    } catch (error) {
      console.error('Error actualizando tarea:', error);
      throw error;
    }
  }

  // Eliminar tarea (soft delete)
  async deleteTarea(id: number): Promise<void> {
    try {
      const response = await fetch(`${API_URL}/tareas/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al eliminar tarea: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error eliminando tarea:', error);
      throw error;
    }
  }

  // Obtener estadísticas
  async getEstadisticas(codVendedor?: string): Promise<TareaEstadisticas> {
    try {
      const params = new URLSearchParams();
      if (codVendedor) params.append('codVendedor', codVendedor);

      const response = await fetch(`${API_URL}/tareas/estadisticas?${params}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al obtener estadísticas: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      throw error;
    }
  }

  // Convertir fechas string a Date
  private parseTarea(data: any): Tarea {
    return {
      ...data,
      fechaCreacion: new Date(data.fechaCreacion),
      fechaVencimiento: data.fechaVencimiento ? new Date(data.fechaVencimiento) : undefined,
      fechaCompletada: data.fechaCompletada ? new Date(data.fechaCompletada) : undefined,
      dates: new Date(data.dates),
    };
  }
}

export default new TareaService();
