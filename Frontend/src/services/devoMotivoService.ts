import api from './api';
import type { DevoMotivo, DevoMotivoCreate, DevoMotivoUpdate } from '../types/devoMotivo';

export const devoMotivoService = {
  getAll: async (): Promise<DevoMotivo[]> => {
    const response = await api.get<DevoMotivo[]>('/devomotivos');
    return response.data;
  },

  getById: async (id: string): Promise<DevoMotivo> => {
    const response = await api.get<DevoMotivo>(`/devomotivos/${id}`);
    return response.data;
  },

  create: async (devoMotivo: DevoMotivoCreate): Promise<DevoMotivo> => {
    const response = await api.post<DevoMotivo>('/devomotivos', devoMotivo);
    return response.data;
  },

  update: async (id: string, devoMotivo: DevoMotivoUpdate): Promise<void> => {
    await api.put(`/devomotivos/${id}`, devoMotivo);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/devomotivos/${id}`);
  },
};
