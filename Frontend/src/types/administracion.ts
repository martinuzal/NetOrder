// Vendedor
export interface Vendedor {
  codVendedor: string;
  nombre?: string;
  codLab?: string;
  telefono?: string;
  email?: string;
}

export interface VendedorCreateDto {
  codVendedor: string;
  nombre?: string;
  codLab?: string;
  telefono?: string;
  email?: string;
}

export interface VendedorUpdateDto {
  nombre?: string;
  codLab?: string;
  telefono?: string;
  email?: string;
}
