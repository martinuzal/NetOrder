import axios from 'axios';
import type { Vendedor, VendedorCreateDto, VendedorUpdateDto } from '../types/administracion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

const vendedorService = {
  getAll: async (): Promise<Vendedor[]> => {
    const response = await axios.get(`${API_URL}/vendedores`);
    return response.data;
  },

  getById: async (id: string): Promise<Vendedor> => {
    const response = await axios.get(`${API_URL}/vendedores/${id}`);
    return response.data;
  },

  create: async (vendedor: VendedorCreateDto): Promise<Vendedor> => {
    const response = await axios.post(`${API_URL}/vendedores`, vendedor);
    return response.data;
  },

  update: async (id: string, vendedor: VendedorUpdateDto): Promise<void> => {
    await axios.put(`${API_URL}/vendedores/${id}`, vendedor);
  },

  delete: async (id: string): Promise<void> => {
    await axios.delete(`${API_URL}/vendedores/${id}`);
  }
};

export default vendedorService;
