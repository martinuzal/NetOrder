import api from './api';
import type {
  Devolucion,
  DevolucionDetalleItem,
  DevolucionDetalleCompleto,
  DevolucionFilterDto,
  DevolucionFilterResponse,
} from '../types';

export const devolucionService = {
  // Obtener devoluciones filtradas con paginación
  getFiltered: async (filter: DevolucionFilterDto): Promise<DevolucionFilterResponse> => {
    const response = await api.post<DevolucionFilterResponse>('/devoluciones/filter', filter);
    return response.data;
  },

  // Obtener una devolución por código e instalación
  getById: async (codDevolucion: number, codInstalacion: number): Promise<Devolucion> => {
    const response = await api.get<Devolucion>(`/devoluciones/${codDevolucion}/${codInstalacion}`);
    return response.data;
  },

  // Obtener detalle completo de una devolución
  getDetalle: async (codDevolucion: number, codInstalacion: number): Promise<DevolucionDetalleCompleto> => {
    const response = await api.get<DevolucionDetalleCompleto>(`/devoluciones/${codDevolucion}/${codInstalacion}/detalle`);
    return response.data;
  },

  // Obtener detalles de una devolución
  getDetalles: async (codDevolucion: number, codInstalacion: number): Promise<DevolucionDetalleItem[]> => {
    const response = await api.get<DevolucionDetalleItem[]>(`/devoluciones/${codDevolucion}/${codInstalacion}/detalles`);
    return response.data;
  },

  // Exportar devoluciones a Excel
  exportarExcel: async (filter: DevolucionFilterDto): Promise<void> => {
    const response = await api.post('/devoluciones/export-excel', filter, {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Devoluciones_${new Date().toISOString().split('T')[0]}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default devolucionService;
