import api from './api';
import type { Banco, BancoCreate, BancoUpdate } from '../types/banco';

export const bancoService = {
  getAll: async (): Promise<Banco[]> => {
    const response = await api.get<Banco[]>('/bancos');
    return response.data;
  },

  getById: async (id: string): Promise<Banco> => {
    const response = await api.get<Banco>(`/bancos/${id}`);
    return response.data;
  },

  create: async (banco: BancoCreate): Promise<Banco> => {
    const response = await api.post<Banco>('/bancos', banco);
    return response.data;
  },

  update: async (id: string, banco: BancoUpdate): Promise<void> => {
    await api.put(`/bancos/${id}`, banco);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/bancos/${id}`);
  },
};
