export interface Producto {
  codProducto: string;
  descripcion?: string;
  codLaboratorio?: string;
  nombreLaboratorio?: string;
}

export interface ProductoCreateDto {
  codProducto: string;
  descripcion?: string;
  codLaboratorio?: string;
}

export interface ProductoUpdateDto {
  descripcion?: string;
  codLaboratorio?: string;
}

export interface ProductoFilterDto {
  codProducto?: string;
  descripcion?: string;
  codLaboratorio?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface ProductoFilterResponse {
  data: Producto[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface Laboratorio {
  codLaboratorio: string;
  descripcion?: string;
}
