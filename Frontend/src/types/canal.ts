export interface Canal {
  codCanal: string;
  descripcion?: string;
  modiPrecio?: boolean;
  modiCantBonif?: boolean;
  precio?: string;
  descuento?: string;
  bonificacion?: string;
}

export interface CanalCreate {
  codCanal: string;
  descripcion?: string;
  modiPrecio?: boolean;
  modiCantBonif?: boolean;
  precio?: string;
  descuento?: string;
  bonificacion?: string;
}

export interface CanalUpdate {
  descripcion?: string;
  modiPrecio?: boolean;
  modiCantBonif?: boolean;
  precio?: string;
  descuento?: string;
  bonificacion?: string;
}
