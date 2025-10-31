import { api } from './api';
import type { LiquidacionFilterDto, LiquidacionFilterResponse, LiquidacionDetalle } from '../types/liquidacion';

const liquidacionService = {
  /**
   * Get filtered liquidaciones with pagination
   */
  getFiltered: async (filter: LiquidacionFilterDto): Promise<LiquidacionFilterResponse> => {
    const response = await api.post<LiquidacionFilterResponse>('/liquidaciones/filter', filter);
    return response.data;
  },

  /**
   * Get detalle of a specific liquidación
   */
  getDetalle: async (codRendicion: number): Promise<LiquidacionDetalle> => {
    const response = await api.get<LiquidacionDetalle>(`/liquidaciones/${codRendicion}`);
    return response.data;
  },

  /**
   * Export liquidaciones to Excel
   */
  exportarExcel: async (filter: LiquidacionFilterDto): Promise<void> => {
    const response = await api.post('/liquidaciones/export-excel', filter, {
      responseType: 'blob',
    });

    // Create a download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Liquidaciones_${new Date().toISOString().split('T')[0]}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default liquidacionService;
