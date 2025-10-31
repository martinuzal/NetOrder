import api from './api';
import type { Laboratorio } from '../types';

export const laboratorioService = {
  // Obtener todos los laboratorios
  getAll: async (): Promise<Laboratorio[]> => {
    const response = await api.get<Laboratorio[]>('/laboratorios');
    return response.data;
  },

  // Obtener un laboratorio por código
  getById: async (codLaboratorio: string): Promise<Laboratorio> => {
    const response = await api.get<Laboratorio>(`/laboratorios/${codLaboratorio}`);
    return response.data;
  },
};

export default laboratorioService;
