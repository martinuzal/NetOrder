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

export interface DevolucionDetalleItem {
  codProducto: string;
  descripcionProducto: string;
  cantidad: number;
  fraccion: number;
  lote?: string;
  codMotivo?: string;
}

export interface DevolucionDetalleCompleto {
  codDevolucion: number;
  codInstalacion: number;
  codVendedor?: string;
  nombreVendedor?: string;
  codCliente?: string;
  nombreCliente?: string;
  fechaDevolucion: string;
  nroFactura?: string;
  nroReclamo?: string;
  origen?: string;
  vendible: boolean;
  exported: boolean;
  detalles: DevolucionDetalleItem[];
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

export interface DevolucionStats {
  totalDevoluciones: number;
  totalItems: number;
  devolucionesVendibles: number;
  devolucionesNoVendibles: number;
  devolucionesExportadas: number;
}

export interface DevolucionFilterResponse {
  data: Devolucion[];
  totalCount: number;
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  stats: DevolucionStats;
}
