import api from './api';

export interface VentasReportData {
  codCliente: string;
  nombreCliente: string;
  codVendedor: string;
  nombreVendedor: string;
  totalVentas: number;
  cantidadPedidos: number;
  ticketPromedio: number;
  periodo: string;
}

export interface ReporteVentasParams {
  fechaDesde?: string;
  fechaHasta?: string;
  groupBy?: 'cliente' | 'vendedor' | 'periodo';
}

export interface VisitasReportData {
  codVendedor: string;
  nombreVendedor: string;
  codCliente: string;
  nombreCliente: string;
  totalVisitas: number;
  visitasConPedido: number;
  visitasConCobranza: number;
  importeTotalPedidos: number;
  importeTotalCobrado: number;
  porcentajeEfectividad: number;
  periodo: string;
}

export const reportesService = {
  getReporteVentas: async (params: ReporteVentasParams): Promise<VentasReportData[]> => {
    const queryParams = new URLSearchParams();

    if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta);
    if (params.groupBy) queryParams.append('groupBy', params.groupBy);

    const queryString = queryParams.toString();
    const url = queryString ? `/reportes/ventas?${queryString}` : '/reportes/ventas';

    const response = await api.get<VentasReportData[]>(url);
    return response.data;
  },

  getReporteCobranzas: async (params: ReporteVentasParams): Promise<any[]> => {
    // To be implemented
    return [];
  },

  getReporteVisitas: async (params: ReporteVentasParams): Promise<VisitasReportData[]> => {
    const queryParams = new URLSearchParams();

    if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta);
    if (params.groupBy) queryParams.append('groupBy', params.groupBy);

    const queryString = queryParams.toString();
    const url = queryString ? `/reportes/visitas?${queryString}` : '/reportes/visitas';

    const response = await api.get<VisitasReportData[]>(url);
    return response.data;
  },
};

export default reportesService;
