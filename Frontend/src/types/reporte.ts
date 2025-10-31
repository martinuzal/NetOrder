export type TipoReporte =
  | 'ventas-periodo'
  | 'top-clientes'
  | 'clientes-inactivos'
  | 'productos-vendidos'
  | 'analisis-vendedores'
  | 'evolucion-ventas'
  | 'analisis-cobranzas'
  | 'eficiencia-visitas';

export type FormatoExportacion = 'excel' | 'pdf' | 'csv';

export type PeriodoTipo = 'hoy' | 'ayer' | 'esta-semana' | 'este-mes' | 'este-anio' | 'personalizado';

export interface FiltrosReporte {
  fechaDesde?: Date;
  fechaHasta?: Date;
  periodo?: PeriodoTipo;
  codVendedor?: string;
  codCliente?: string;
  codProducto?: string;
  zona?: string;
  limite?: number;
  diasInactivo?: number;
  [key: string]: any;
}

export interface ConfiguracionReporte {
  tipo: TipoReporte;
  titulo: string;
  descripcion: string;
  filtros: FiltrosReporte;
  columnas?: string[];
  ordenamiento?: {
    campo: string;
    direccion: 'asc' | 'desc';
  };
}

export interface ReporteVentasPeriodo {
  fecha: string;
  totalVentas: number;
  cantidadPedidos: number;
  ticketPromedio: number;
  clientesUnicos: number;
}

export interface TopCliente {
  codCliente: string;
  nombreCliente: string;
  totalCompras: number;
  cantidadPedidos: number;
  ultimaCompra: string;
  vendedor?: string;
}

export interface ClienteInactivo {
  codCliente: string;
  nombreCliente: string;
  ultimaCompra: string;
  diasInactivo: number;
  totalHistorico: number;
  vendedor?: string;
}

export interface ProductoVendido {
  codProducto: string;
  descripcion: string;
  cantidadVendida: number;
  totalVentas: number;
  precioPromedio: number;
  margen?: number;
}

export interface AnalisisVendedor {
  codVendedor: string;
  nombreVendedor: string;
  totalVentas: number;
  cantidadPedidos: number;
  cantidadVisitas: number;
  efectividad: number;
  clientesActivos: number;
}

export interface EvolucionVentas {
  periodo: string;
  ventas: number;
  pedidos: number;
  variacion: number;
}

export interface DatosReporte {
  tipo: TipoReporte;
  filtros: FiltrosReporte;
  datos: any[];
  totales?: {
    [key: string]: number | string;
  };
  graficos?: {
    tipo: 'linea' | 'barra' | 'pie' | 'area';
    datos: any[];
    labels: string[];
  }[];
  generadoEn: Date;
}

export interface ReporteGuardado {
  id: string;
  nombre: string;
  configuracion: ConfiguracionReporte;
  creadoEn: Date;
  ultimaEjecucion?: Date;
  favorito: boolean;
}
