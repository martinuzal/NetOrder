import api from './api';
import type {
  Cliente,
  ClienteCreateDto,
  ClienteUpdateDto,
  ClienteFilterDto,
  ClienteFilterResponse,
  CuentaCorriente,
  ClienteConDeuda,
} from '../types';
import type { EficienciaData, EficienciaFilter } from '../types/eficiencia';

export const clienteService = {
  // Obtener todos los clientes
  getAll: async (): Promise<Cliente[]> => {
    const response = await api.get<Cliente[]>('/clientes');
    return response.data;
  },

  // Obtener clientes filtrados con paginación
  getFiltered: async (filter: ClienteFilterDto): Promise<ClienteFilterResponse> => {
    const response = await api.post<ClienteFilterResponse>('/clientes/filter', filter);
    return response.data;
  },

  // Obtener un cliente por código
  getById: async (codCliente: string): Promise<Cliente> => {
    const response = await api.get<Cliente>(`/clientes/${codCliente}`);
    return response.data;
  },

  // Crear un nuevo cliente
  create: async (cliente: ClienteCreateDto): Promise<Cliente> => {
    const response = await api.post<Cliente>('/clientes', cliente);
    return response.data;
  },

  // Actualizar un cliente
  update: async (codCliente: string, cliente: ClienteUpdateDto): Promise<Cliente> => {
    const response = await api.put<Cliente>(`/clientes/${codCliente}`, cliente);
    return response.data;
  },

  // Eliminar un cliente
  delete: async (codCliente: string): Promise<void> => {
    await api.delete(`/clientes/${codCliente}`);
  },

  // Obtener cuenta corriente
  getCuentaCorriente: async (codCliente: string): Promise<CuentaCorriente> => {
    const response = await api.get<CuentaCorriente>(`/clientes/${codCliente}/cuenta-corriente`);
    return response.data;
  },

  // Obtener clientes con deuda ordenados de mayor a menor
  getClientesConDeuda: async (pageNumber: number = 1, pageSize: number = 20): Promise<{ data: ClienteConDeuda[]; totalCount: number; totalPages: number }> => {
    const response = await api.get<{ data: ClienteConDeuda[]; totalCount: number; totalPages: number }>(`/clientes/con-deuda?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    return response.data;
  },

  // Obtener datos de eficiencia (georreferenciados)
  getEfficiencyData: async (filter: EficienciaFilter): Promise<EficienciaData[]> => {
    const params = new URLSearchParams();
    if (filter.entityTypeCode !== undefined) params.append('entityTypeCode', filter.entityTypeCode.toString());
    if (filter.installCode) params.append('installCode', filter.installCode.toString());
    if (filter.clientCode) params.append('clientCode', filter.clientCode);
    if (filter.sellerCode) params.append('sellerCode', filter.sellerCode);
    if (filter.maxRows) params.append('maxRows', filter.maxRows.toString());
    if (filter.dateFrom) params.append('dateFrom', filter.dateFrom);
    if (filter.dateTo) params.append('dateTo', filter.dateTo);
    if (filter.webUserCode) params.append('webUserCode', filter.webUserCode.toString());

    const response = await api.get<EficienciaData[]>(`/clientes/eficiencia?${params}`);
    return response.data;
  },
};

export default clienteService;
