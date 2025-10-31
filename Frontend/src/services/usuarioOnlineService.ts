import api from './api';
import type { UsuarioOnline, UsuarioOnlineCreate, UsuarioOnlineUpdate } from '../types/usuarioOnline';

export const usuarioOnlineService = {
  getAll: async (): Promise<UsuarioOnline[]> => {
    const response = await api.get<UsuarioOnline[]>('/usuariosonline');
    return response.data;
  },

  getById: async (id: number): Promise<UsuarioOnline> => {
    const response = await api.get<UsuarioOnline>(`/usuariosonline/${id}`);
    return response.data;
  },

  create: async (usuario: UsuarioOnlineCreate): Promise<UsuarioOnline> => {
    const response = await api.post<UsuarioOnline>('/usuariosonline', usuario);
    return response.data;
  },

  update: async (id: number, usuario: UsuarioOnlineUpdate): Promise<void> => {
    await api.put(`/usuariosonline/${id}`, usuario);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/usuariosonline/${id}`);
  },
};
