export interface Promocion {
  codPromocion: string;
  descripcion?: string;
  mensajeProm?: string;
  codProducto?: string;
  nombreProducto?: string;
  codBonificacion?: string;
  precio?: number;
  status?: boolean;
  dates?: Date;
}

export interface CreatePromocionDto {
  codPromocion: string;
  descripcion?: string;
  mensajeProm?: string;
  codProducto?: string;
  codBonificacion?: string;
  precio?: number;
}

export interface UpdatePromocionDto {
  descripcion?: string;
  mensajeProm?: string;
  codProducto?: string;
  codBonificacion?: string;
  precio?: number;
  status?: boolean;
}

export interface PromocionFiltros {
  buscar?: string;
  codProducto?: string;
  soloActivas?: boolean;
  pageNumber: number;
  pageSize: number;
}

export interface PromocionesResponse {
  promociones: Promocion[];
  totalPromociones: number;
  totalPaginas: number;
  paginaActual: number;
}
