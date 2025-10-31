import axios from 'axios';
import type {
  Promocion,
  CreatePromocionDto,
  UpdatePromocionDto,
  PromocionFiltros,
  PromocionesResponse
} from '../types/promocion';

const API_BASE_URL = 'http://localhost:5285/api';

const promocionService = {
  async getPromociones(filtros: PromocionFiltros): Promise<PromocionesResponse> {
    const params = new URLSearchParams();

    if (filtros.buscar) params.append('buscar', filtros.buscar);
    if (filtros.codProducto) params.append('codProducto', filtros.codProducto);
    if (filtros.soloActivas !== undefined) params.append('soloActivas', filtros.soloActivas.toString());
    params.append('pageNumber', filtros.pageNumber.toString());
    params.append('pageSize', filtros.pageSize.toString());

    const response = await axios.get(`${API_BASE_URL}/promociones?${params.toString()}`);
    return response.data;
  },

  async getPromocion(codPromocion: string): Promise<Promocion> {
    const response = await axios.get(`${API_BASE_URL}/promociones/${codPromocion}`);
    return response.data;
  },

  async createPromocion(promocion: CreatePromocionDto): Promise<Promocion> {
    const response = await axios.post(`${API_BASE_URL}/promociones`, promocion);
    return response.data;
  },

  async updatePromocion(codPromocion: string, promocion: UpdatePromocionDto): Promise<Promocion> {
    const response = await axios.put(`${API_BASE_URL}/promociones/${codPromocion}`, promocion);
    return response.data;
  },

  async deletePromocion(codPromocion: string): Promise<void> {
    await axios.delete(`${API_BASE_URL}/promociones/${codPromocion}`);
  },

  async getPromocionesActivas(): Promise<Promocion[]> {
    const response = await axios.get(`${API_BASE_URL}/promociones/activas`);
    return response.data;
  }
};

export default promocionService;
