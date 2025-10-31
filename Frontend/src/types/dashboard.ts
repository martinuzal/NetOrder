export interface DashboardStats {
  totalSalesAmount: number;
  totalOrders: number;
  totalVisits: number;
  totalCollections: number;
  totalReturns: number;
  averageOrderValue: number;
  conversionRate: number;
}

export interface SalesByMonth {
  year: number;
  month: number;
  monthName: string;
  totalAmount: number;
  totalOrders: number;
}

export interface SalesByVendor {
  codVendedor: string;
  nombreVendedor: string;
  totalAmount: number;
  totalOrders: number;
}

export interface TopProducts {
  codProducto: string;
  descripcion: string;
  totalQuantity: number;
  totalAmount: number;
}

export interface TopClientesDeuda {
  codCliente: string;
  nombreCliente: string;
  deudaTotal: number;
  diasVencimiento: number;
}

export interface TopClientesVenta {
  codCliente: string;
  nombreCliente: string;
  totalVentas: number;
  cantidadPedidos: number;
}

export interface DashboardData {
  stats: DashboardStats;
  salesByMonth: SalesByMonth[];
  salesByVendor: SalesByVendor[];
  topProducts: TopProducts[];
  topClientesDeuda?: TopClientesDeuda[];
  topClientesVenta?: TopClientesVenta[];
}
