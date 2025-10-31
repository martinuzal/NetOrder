// Tipos básicos primero
export interface ClienteDireccion {
  codDireccion: string;
  direccion?: string;
  status?: boolean;
}

export interface Documento {
  comproTipo: string;
  numeroCompro: string;
  fechaCompro?: string;
  venciFecha?: string;
  importe?: number;
  saldo?: number;
  sucur?: string;
  comproCodi?: string;
  vencido: boolean;
  diasVencido: number;
}

// Interfaces principales
export interface Cliente {
  codCliente: string;
  nombre?: string;
  razonSocial?: string;
  calleNum?: string;
  localidad?: string;
  provincia?: string;
  telefono?: string;
  codCanal?: string;
  codVendedor?: string;
  nombreVendedor?: string;
  sucursal?: string;
  mail?: string;
  precio?: string;
  descuento?: string;
  bonificacion?: string;
  descuentoCabecera?: number;
  status?: boolean;
  dates?: string;
  direcciones?: ClienteDireccion[];
}

export interface ClienteCreateDto {
  codCliente: string;
  nombre?: string;
  razonSocial?: string;
  calleNum?: string;
  localidad?: string;
  provincia?: string;
  telefono?: string;
  codCanal?: string;
  codVendedor?: string;
  sucursal?: string;
  mail?: string;
  precio?: string;
  descuento?: string;
  bonificacion?: string;
  descuentoCabecera?: number;
}

export interface ClienteUpdateDto {
  nombre?: string;
  razonSocial?: string;
  calleNum?: string;
  localidad?: string;
  provincia?: string;
  telefono?: string;
  codCanal?: string;
  codVendedor?: string;
  sucursal?: string;
  mail?: string;
  precio?: string;
  descuento?: string;
  bonificacion?: string;
  descuentoCabecera?: number;
  status?: boolean;
}

export interface ClienteFilterDto {
  codCliente?: string;
  nombre?: string;
  codVendedor?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface ClienteFilterResponse {
  data: Cliente[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface CuentaCorriente {
  codCliente: string;
  nombreCliente?: string;
  documentos: Documento[];
  totalDeuda: number;
  totalVencido: number;
  totalAVencer: number;
}

export interface ClienteConDeuda {
  codCliente: string;
  nombre?: string;
  telefono?: string;
  mail?: string;
  calleNum?: string;
  status?: boolean;
  totalDeuda: number;
  totalVencido: number;
  totalAVencer: number;
  cantidadDocumentos: number;
  diasPromedioVencido: number;
}
