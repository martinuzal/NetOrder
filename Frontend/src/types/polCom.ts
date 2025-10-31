export interface PolComPrecios {
  recordID: number;
  cliPrecioGpoCod?: string;
  codCliente?: string;
  cliDescripcion?: string;
  codProducto?: string;
  prodDescripcion?: string;
  precAplicaDesde?: string;
  precAplicaHasta?: string;
  cantDesde?: number;
  cantHasta?: number;
  moneda?: string;
  unDePrecio?: number;
  precioTotal?: number;
}

export interface PolComBonifica {
  recordID: number;
  codCliente?: string;
  cliDescripcion?: string;
  codProducto?: string;
  prodDescripcion?: string;
  bonAplicaDesde?: string;
  bonAplicaHasta?: string;
  cantMinima?: number;
  cantMultiple?: number;
  bonProdCode?: string;
  bonProdDesc?: string;
  bonProdCant?: number;
}

export interface PolComDescuento {
  recordID: number;
  codCliente?: string;
  cliDescripcion?: string;
  codProducto?: string;
  prodDescripcion?: string;
  descAplicaDesde?: string;
  descAplicaHasta?: string;
  cantDesde?: number;
  cantHasta?: number;
  moneda?: string;
  descTotal?: number;
}

export interface PolComSummary {
  totalPrecios: number;
  totalBonificaciones: number;
  totalDescuentos: number;
}

export interface PagedPolComPreciosResponse {
  data: PolComPrecios[];
  totalRecords: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
}
