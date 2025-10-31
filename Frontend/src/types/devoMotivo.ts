export interface DevoMotivo {
  codMotivo: string;
  descripcion?: string;
  vendible?: boolean;
}

export interface DevoMotivoCreate {
  codMotivo: string;
  descripcion?: string;
  vendible?: boolean;
}

export interface DevoMotivoUpdate {
  descripcion?: string;
  vendible?: boolean;
}
