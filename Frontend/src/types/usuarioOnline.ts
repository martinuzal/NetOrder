export interface UsuarioOnline {
  code: number;
  name?: string;
  mail?: string;
}

export interface UsuarioOnlineCreate {
  name?: string;
  password?: string;
  mail?: string;
}

export interface UsuarioOnlineUpdate {
  name?: string;
  password?: string;
  mail?: string;
}
