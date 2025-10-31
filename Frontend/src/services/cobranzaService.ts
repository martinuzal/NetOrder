import { api } from './api';
import type {
  Cobranza,
  CobranzaFilterDto,
  CobranzaFilterResponse,
} from '../types/operaciones';

const cobranzaService = {
  /**
   * Get filtered cobranzas with pagination
   */
  getFiltered: async (filter: CobranzaFilterDto): Promise<CobranzaFilterResponse> => {
    const response = await api.post<CobranzaFilterResponse>('/Cobranzas/filter', filter);
    return response.data;
  },
};

export default cobranzaService;
