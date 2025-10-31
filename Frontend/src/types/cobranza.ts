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

export interface CobranzaFilterResponse {
  data: Cobranza[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}
