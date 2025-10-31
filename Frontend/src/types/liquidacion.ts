export interface Liquidacion {
  codRendicion: number;
  codInstalacion: number;
  codVendedor: string;
  nombreVendedor: string;
  fechaRendicion: string;
  totalValores: number;
  cantRecibos: number;
  exported: boolean;
  importeEfectivo: number;
  importeCheque: number;
  importeTransferencia: number;
}

export interface RendicionValor {
  item: number;
  codFormaPago: string;
  importe: number;
  fecha?: string;
}

export interface RendicionRecibo {
  nroRecibo: number;
  importe: number;
  fecha?: string;
}

export interface LiquidacionDetalle {
  codRendicion: number;
  codInstalacion: number;
  codVendedor: string;
  nombreVendedor: string;
  fechaRendicion: string;
  totalValores: number;
  cantRecibos: number;
  exported: boolean;
  valores: RendicionValor[];
  recibos: RendicionRecibo[];
}

export interface LiquidacionFilterDto {
  fechaDesde?: string;
  fechaHasta?: string;
  codVendedor?: string;
  exported?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export interface LiquidacionStats {
  totalLiquidaciones: number;
  montoTotal: number;
  montoEfectivo: number;
  montoCheques: number;
  montoTransferencias: number;
  liquidacionesExportadas: number;
  liquidacionesPendientes: number;
}

export interface LiquidacionFilterResponse {
  data: Liquidacion[];
  totalCount: number;
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  stats: LiquidacionStats;
}
