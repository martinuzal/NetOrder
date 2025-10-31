import api from './api';
import type { PolComPrecios, PolComBonifica, PolComDescuento, PolComSummary, PagedPolComPreciosResponse } from '../types/polCom';

export const polComService = {
  getSummary: async (): Promise<PolComSummary> => {
    const response = await api.get<PolComSummary>('/polcom/summary');
    return response.data;
  },

  getPrecios: async (cliente?: string, producto?: string, page = 1, pageSize = 50): Promise<PagedPolComPreciosResponse> => {
    const params = new URLSearchParams();
    if (cliente) params.append('cliente', cliente);
    if (producto) params.append('producto', producto);
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    const response = await api.get<PagedPolComPreciosResponse>(`/polcom/precios?${params.toString()}`);
    return response.data;
  },

  getBonificaciones: async (cliente?: string, producto?: string, page = 1, pageSize = 50): Promise<PolComBonifica[]> => {
    const params = new URLSearchParams();
    if (cliente) params.append('cliente', cliente);
    if (producto) params.append('producto', producto);
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    const response = await api.get<PolComBonifica[]>(`/polcom/bonificaciones?${params.toString()}`);
    return response.data;
  },

  getDescuentos: async (cliente?: string, producto?: string, page = 1, pageSize = 50): Promise<PolComDescuento[]> => {
    const params = new URLSearchParams();
    if (cliente) params.append('cliente', cliente);
    if (producto) params.append('producto', producto);
    params.append('page', page.toString());
    params.append('pageSize', pageSize.toString());

    const response = await api.get<PolComDescuento[]>(`/polcom/descuentos?${params.toString()}`);
    return response.data;
  },

  // Create, Update, Delete methods
  createPrecio: async (precio: Partial<PolComPrecios>): Promise<PolComPrecios> => {
    const response = await api.post<PolComPrecios>('/polcom/precios', precio);
    return response.data;
  },

  updatePrecio: async (id: number, precio: Partial<PolComPrecios>): Promise<void> => {
    await api.put(`/polcom/precios/${id}`, precio);
  },

  deletePrecio: async (id: number): Promise<void> => {
    await api.delete(`/polcom/precios/${id}`);
  },

  // Import method
  importar: async (formData: FormData): Promise<{
    success: boolean;
    totalRegistros: number;
    registrosProcesados: number;
    registrosConError: number;
    errores: string[];
    mensaje: string;
  }> => {
    const response = await api.post('/polcom/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
