import api from './api';
import type { Canal, CanalCreate, CanalUpdate } from '../types/canal';

export const canalService = {
  getAll: async (): Promise<Canal[]> => {
    const response = await api.get<Canal[]>('/canales');
    return response.data;
  },

  getById: async (id: string): Promise<Canal> => {
    const response = await api.get<Canal>(`/canales/${id}`);
    return response.data;
  },

  create: async (canal: CanalCreate): Promise<Canal> => {
    const response = await api.post<Canal>('/canales', canal);
    return response.data;
  },

  update: async (id: string, canal: CanalUpdate): Promise<void> => {
    await api.put(`/canales/${id}`, canal);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/canales/${id}`);
  },
};
