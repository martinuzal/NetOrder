export interface Banco {
  code: string;
  description: string;
}

export interface BancoCreate {
  code: string;
  description: string;
}

export interface BancoUpdate {
  description: string;
}
