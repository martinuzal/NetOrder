import api from './api';
import type {
  Visita,
  VisitaFilterDto,
  VisitaFilterResponse,
} from '../types';

export const visitaService = {
  // Obtener todas las visitas
  getAll: async (): Promise<Visita[]> => {
    const response = await api.get<Visita[]>('/visitas');
    return response.data;
  },

  // Obtener visitas filtradas con paginación
  getFiltered: async (filter: VisitaFilterDto): Promise<VisitaFilterResponse> => {
    const response = await api.post<VisitaFilterResponse>('/Visitas/filter', filter);
    return response.data;
  },

  // Obtener una visita por ID
  getById: async (id: number): Promise<Visita> => {
    const response = await api.get<Visita>(`/visitas/${id}`);
    return response.data;
  },
};

export default visitaService;
