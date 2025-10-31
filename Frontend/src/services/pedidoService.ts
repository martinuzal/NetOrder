import { api } from './api';
import type {
  PedidoFilterDto,
  PedidoFilterResponse,
  Pedido,
  PedidoDetalle,
  CreatePedidoDto,
  CreatePedidoResponseDto,
  ProductoDisponible,
  ClienteDireccion,
  ProductoPrecioRequest
} from '../types/pedido';

const pedidoService = {
  /**
   * Get filtered pedidos with pagination
   */
  getFiltered: async (filter: PedidoFilterDto): Promise<PedidoFilterResponse> => {
    const response = await api.post<PedidoFilterResponse>('/pedidos/filter', filter);
    return response.data;
  },

  /**
   * Get a specific pedido by UserID and CodPedido
   */
  getById: async (userId: number, codPedido: number): Promise<Pedido> => {
    const response = await api.get<Pedido>(`/pedidos/${userId}/${codPedido}`);
    return response.data;
  },

  /**
   * Get pedido details (line items)
   */
  getDetalle: async (userId: number, codPedido: number): Promise<PedidoDetalle[]> => {
    const response = await api.get<PedidoDetalle[]>(`/pedidos/${userId}/${codPedido}/detalles`);
    return response.data;
  },

  /**
   * Export pedidos to Excel
   */
  exportarExcel: async (filter: PedidoFilterDto): Promise<void> => {
    const response = await api.post('/pedidos/export-excel', filter, {
      responseType: 'blob',
    });

    // Create a download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Pedidos_${new Date().toISOString().split('T')[0]}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  /**
   * Get available products for ordering
   */
  getProductosDisponibles: async (busqueda?: string, page: number = 1, pageSize: number = 50): Promise<ProductoDisponible[]> => {
    const params: Record<string, any> = { page, pageSize };
    if (busqueda) {
      params.busqueda = busqueda;
    }
    const response = await api.get<ProductoDisponible[]>('/pedidos/productos-disponibles', { params });
    return response.data;
  },

  /**
   * Create a new pedido
   */
  crear: async (pedido: CreatePedidoDto): Promise<CreatePedidoResponseDto> => {
    const response = await api.post<CreatePedidoResponseDto>('/pedidos/crear', pedido);
    return response.data;
  },

  /**
   * Get client delivery addresses
   */
  getClienteDirecciones: async (codCliente: string): Promise<ClienteDireccion[]> => {
    const response = await api.get<ClienteDireccion[]>(`/pedidos/clientes/${codCliente}/direcciones`);
    return response.data;
  },

  /**
   * Get product pricing and bonification info for a specific client
   */
  getProductoInfo: async (request: ProductoPrecioRequest): Promise<ProductoDisponible> => {
    const response = await api.post<ProductoDisponible>('/pedidos/producto-info', request);
    return response.data;
  },
};

export default pedidoService;
