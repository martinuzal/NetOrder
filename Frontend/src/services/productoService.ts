import api from './api';
import type {
  Producto,
  ProductoCreateDto,
  ProductoUpdateDto,
  ProductoFilterDto,
  ProductoFilterResponse,
} from '../types';

export const productoService = {
  // Obtener todos los productos
  getAll: async (): Promise<Producto[]> => {
    const response = await api.get<Producto[]>('/productos');
    return response.data;
  },

  // Obtener productos filtrados con paginación
  getFiltered: async (filter: ProductoFilterDto): Promise<ProductoFilterResponse> => {
    const response = await api.post<ProductoFilterResponse>('/productos/filter', filter);
    return response.data;
  },

  // Obtener un producto por código
  getById: async (codProducto: string): Promise<Producto> => {
    const response = await api.get<Producto>(`/productos/${codProducto}`);
    return response.data;
  },

  // Crear un nuevo producto
  create: async (producto: ProductoCreateDto): Promise<Producto> => {
    const response = await api.post<Producto>('/productos', producto);
    return response.data;
  },

  // Actualizar un producto
  update: async (codProducto: string, producto: ProductoUpdateDto): Promise<Producto> => {
    const response = await api.put<Producto>(`/productos/${codProducto}`, producto);
    return response.data;
  },

  // Eliminar un producto
  delete: async (codProducto: string): Promise<void> => {
    await api.delete(`/productos/${codProducto}`);
  },
};

export default productoService;
