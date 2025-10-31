export interface Visita {
  codInstalacion: string;
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  fechaHora: string;
  fechaAlta: string;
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

export interface VisitaFilterResponse {
  data: Visita[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}
