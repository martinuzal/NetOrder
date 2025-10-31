// Pedido Types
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
  exported: boolean;
  pendienteAprobacion: boolean;
  totalImporte: number;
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
  totalRecords: number;
  totalPages: number;
  currentPage: number;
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

// Devolucion Types
export interface Devolucion {
  codDevolucion: number;
  codInstalacion: string;
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  fechaAlta: string;
  fechaModificacion?: string;
  fechaEnviado?: string;
  nroFactura?: string;
  nroReclamo?: string;
  origen?: string;
  vendible: boolean;
  exported: boolean;
}

export interface DevolucionFilterDto {
  codCliente?: string;
  codVendedor?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  nroFactura?: string;
  origen?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface DevolucionFilterResponse {
  data: Devolucion[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface DevolucionDetalle {
  codProducto: string;
  descripcionProducto: string;
  cantidad: number;
  fraccion: number;
  lote?: string;
  codMotivo?: string;
}

// Visita Types
export interface Visita {
  codInstalacion: string;
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  fechaHora: string;
  fechaAlta: string;
  sucursal?: string;
  tomoPedido: boolean;
  tomoCobranza: boolean;
  importePedido: number;
  importeCobrado: number;
  nroReciboCobrado?: string;
  observaciones?: string;
}

export interface VisitaFilterDto {
  codCliente?: string;
  codVendedor?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  tomoPedido?: boolean;
  tomoCobranza?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export interface VisitaStats {
  totalVisitas: number;
  conPedido: number;
  conCobranza: number;
  importePedidos: number;
  importeCobrado: number;
}

export interface VisitaFilterResponse {
  data: Visita[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  stats: VisitaStats;
}

// Cobranza Types
export interface Cobranza {
  codInstalacion: string;
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  fechaHora: string;
  fechaAlta: string;
  sucursal?: string;
  nroRecibo?: string;
  cobradoEfectivo: number;
  cobradoCheque: number;
  cobradoChequeDiferido: number;
  cobradoOtros: number;
  totalCobrado: number;
  exported: boolean;
}

export interface CobranzaFilterDto {
  codCliente?: string;
  codVendedor?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  nroRecibo?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface CobranzaStats {
  totalCobranzas: number;
  totalCobrado: number;
  totalEfectivo: number;
  totalCheques: number;
  totalOtros: number;
}

export interface CobranzaFilterResponse {
  data: Cobranza[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  stats: CobranzaStats;
}
