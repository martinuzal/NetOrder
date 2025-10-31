export interface Tarea {
  id: number;
  titulo: string;
  descripcion?: string;
  estado: TareaEstado;
  prioridad: TareaPrioridad;
  tipo?: TareaTipo;
  codCliente?: string;
  nombreCliente?: string;
  codVendedor?: string;
  nombreVendedor?: string;
  asignadoA?: string;
  fechaCreacion: Date;
  fechaVencimiento?: Date;
  fechaCompletada?: Date;
  creadoPor?: string;
  notas?: string;
  status: boolean;
  dates: Date;
}

export interface CreateTarea {
  titulo: string;
  descripcion?: string;
  estado: TareaEstado;
  prioridad: TareaPrioridad;
  tipo?: TareaTipo;
  codCliente?: string;
  codVendedor?: string;
  asignadoA?: string;
  fechaVencimiento?: Date;
  creadoPor?: string;
  notas?: string;
}

export interface UpdateTarea {
  titulo?: string;
  descripcion?: string;
  estado?: TareaEstado;
  prioridad?: TareaPrioridad;
  tipo?: TareaTipo;
  codCliente?: string;
  codVendedor?: string;
  asignadoA?: string;
  fechaVencimiento?: Date;
  fechaCompletada?: Date;
  notas?: string;
}

export interface TareaFiltros {
  estado?: TareaEstado;
  prioridad?: TareaPrioridad;
  tipo?: TareaTipo;
  codCliente?: string;
  codVendedor?: string;
  asignadoA?: string;
  fechaDesde?: Date;
  fechaHasta?: Date;
  vencidas?: boolean;
  pageNumber: number;
  pageSize: number;
}

export type TareaEstado = 'Pendiente' | 'EnProgreso' | 'Completada' | 'Cancelada';

export type TareaPrioridad = 'Baja' | 'Media' | 'Alta' | 'Urgente';

export type TareaTipo = 'Seguimiento' | 'Visita' | 'Llamada' | 'Email' | 'Reunion' | 'Otro';

export interface TareaEstadisticas {
  totalTareas: number;
  tareasCompletadas: number;
  tareasEnProgreso: number;
  tareasPendientes: number;
  tareasCanceladas: number;
  tareasVencidas: number;
  tareasUrgentes: number;
  tareasPorPrioridad: {
    prioridad: string;
    cantidad: number;
  }[];
  tareasPorTipo: {
    tipo: string;
    cantidad: number;
  }[];
}

export interface TareaResponse {
  tareas: Tarea[];
  totalTareas: number;
  totalPaginas: number;
  paginaActual: number;
}
