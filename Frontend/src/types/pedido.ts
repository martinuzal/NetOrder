export interface Pedido {
  userID: number;
  codPedido: number;
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  fechaAlta: string;
  fechaModificacion?: string;
  fechaEnviado?: string;
  descuento: number;
  numeroOC?: string;
  tipoPedido?: string;
  observaciones?: string;
  totalItems: number;
  totalImporte: number;
  exported: boolean;
  pendienteAprobacion: boolean;
}

export interface PedidoDetalle {
  codProducto: string;
  descripcionProducto: string;
  cantidad: number;
  cantBonif: number;
  precioLista: number;
  precioVenta: number;
  descuento: number;
  subtotal: number;
}

export interface PedidoFilterDto {
  codCliente?: string;
  codVendedor?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  numeroOC?: string;
  tipoPedido?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface PedidoFilterResponse {
  data: Pedido[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  stats: PedidoStats;
}

export interface PedidoStats {
  totalPedidos: number;
  totalItems: number;
  importeTotal: number;
  ticketPromedio: number;
  pedidosExportados: number;
}

// Types for order creation
export interface CreatePedidoDto {
  codCliente: string;
  codVendedor?: string;
  numeroOC?: string;
  codDireccion?: string;
  tipoPedido?: string;
  observaciones?: string;
  descuento: number;
  detalles: CreatePedidoDetalleDto[];
}

export interface CreatePedidoDetalleDto {
  codProducto: string;
  cantidad: number;
  cantBonif?: number;
  precioLista: number;
  precioVenta: number;
  descuento?: number;
}

export interface CreatePedidoResponseDto {
  success: boolean;
  message: string;
  userID?: number;
  codPedido?: number;
}

export interface ProductoDisponible {
  codProducto: string;
  descripcion: string;
  imagenUrl?: string;
  precioLista: number;
  precioVenta: number;
  descuentoPorcentaje: number;
  cantidadBonificacion?: number;
  descripcionBonificacion?: string;
}

// Client delivery address
export interface ClienteDireccion {
  codDireccion: string;
  direccion: string;
  status?: boolean;
}

// Request for product pricing info
export interface ProductoPrecioRequest {
  codCliente: string;
  codProducto: string;
  cantidad: number;
}

// Shopping cart item type
export interface CarritoItem {
  producto: ProductoDisponible;
  cantidad: number;
  cantBonif: number;
  precioLista: number;
  precioVenta: number;
  descuento: number;
}
