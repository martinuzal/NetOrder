import type {
  TipoReporte,
  FiltrosReporte,
  DatosReporte,
  ReporteGuardado,
  ConfiguracionReporte,
  FormatoExportacion
} from '../types/reporte';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5285/api';

class ReporteService {
  // Generar reporte
  async generarReporte(tipo: TipoReporte, filtros: FiltrosReporte): Promise<DatosReporte> {
    try {
      const hoy = new Date();
      let url = '';
      const params = new URLSearchParams();

      // Agregar filtros de fecha
      if (filtros.fechaDesde) {
        params.append('fechaDesde', filtros.fechaDesde.toISOString());
      }
      if (filtros.fechaHasta) {
        params.append('fechaHasta', filtros.fechaHasta.toISOString());
      }
      if (filtros.codVendedor) {
        params.append('codVendedor', filtros.codVendedor);
      }

      // Determinar el endpoint según el tipo de reporte
      switch (tipo) {
        case 'ventas-periodo':
          url = `${API_URL}/reportes/ventas-periodo?${params}`;
          break;
        case 'top-clientes':
          if (filtros.limite) params.append('limit', filtros.limite.toString());
          url = `${API_URL}/reportes/top-clientes?${params}`;
          break;
        case 'clientes-inactivos':
          if (filtros.diasInactivo) params.append('diasInactivo', filtros.diasInactivo.toString());
          if (filtros.zona) params.append('zona', filtros.zona);
          url = `${API_URL}/reportes/clientes-inactivos?${params}`;
          break;
        case 'productos-vendidos':
          if (filtros.limite) params.append('limit', filtros.limite.toString());
          url = `${API_URL}/reportes/productos-vendidos?${params}`;
          break;
        case 'analisis-vendedores':
          url = `${API_URL}/reportes/analisis-vendedores?${params}`;
          break;
        case 'evolucion-ventas':
          // Este reporte usará el mismo endpoint que ventas-periodo
          url = `${API_URL}/reportes/ventas-periodo?${params}`;
          break;
        default:
          throw new Error(`Tipo de reporte no soportado: ${tipo}`);
      }

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Error al generar reporte: ${response.statusText}`);
      }

      const datos = await response.json();

      // Calcular totales según el tipo de reporte
      const totales = this.calcularTotales(tipo, datos);

      return {
        tipo,
        filtros,
        datos,
        totales,
        generadoEn: hoy,
      };
    } catch (error) {
      console.error('Error generando reporte:', error);
      throw error;
    }
  }

  // Calcular totales basados en los datos del reporte
  private calcularTotales(tipo: TipoReporte, datos: any[]): any {
    if (datos.length === 0) return undefined;

    switch (tipo) {
      case 'ventas-periodo':
      case 'evolucion-ventas':
        return {
          totalVentas: datos.reduce((sum, row) => sum + (row.totalVentas || 0), 0),
          cantidadPedidos: datos.reduce((sum, row) => sum + (row.cantidadPedidos || 0), 0),
          clientesUnicos: datos.reduce((sum, row) => sum + (row.clientesUnicos || 0), 0),
        };
      case 'top-clientes':
        return {
          totalClientes: datos.length,
          totalCompras: datos.reduce((sum, row) => sum + (row.totalCompras || 0), 0),
          totalPedidos: datos.reduce((sum, row) => sum + (row.cantidadPedidos || 0), 0),
        };
      case 'clientes-inactivos':
        return {
          totalInactivos: datos.length,
          totalHistorico: datos.reduce((sum, row) => sum + (row.totalHistorico || 0), 0),
        };
      case 'productos-vendidos':
        return {
          totalProductos: datos.length,
          cantidadTotal: datos.reduce((sum, row) => sum + (row.cantidadVendida || 0), 0),
          ventasTotal: datos.reduce((sum, row) => sum + (row.totalVentas || 0), 0),
        };
      case 'analisis-vendedores':
        return {
          totalVendedores: datos.length,
          ventasTotal: datos.reduce((sum, row) => sum + (row.totalVentas || 0), 0),
          pedidosTotal: datos.reduce((sum, row) => sum + (row.cantidadPedidos || 0), 0),
        };
      default:
        return undefined;
    }
  }

  // Exportar reporte
  async exportarReporte(
    datos: DatosReporte,
    formato: FormatoExportacion,
    nombreArchivo?: string
  ): Promise<void> {
    if (formato === 'excel') {
      await this.exportarExcel(datos, nombreArchivo);
    } else if (formato === 'pdf') {
      await this.exportarPDF(datos, nombreArchivo);
    } else if (formato === 'csv') {
      await this.exportarCSV(datos, nombreArchivo);
    }
  }

  // Guardar configuración de reporte
  async guardarReporte(reporte: Omit<ReporteGuardado, 'id' | 'creadoEn'>): Promise<ReporteGuardado> {
    const reportesGuardados = this.obtenerReportesGuardados();
    const nuevoReporte: ReporteGuardado = {
      ...reporte,
      id: `reporte-${Date.now()}`,
      creadoEn: new Date(),
    };
    reportesGuardados.push(nuevoReporte);
    localStorage.setItem('reportes-guardados', JSON.stringify(reportesGuardados));
    return nuevoReporte;
  }

  // Obtener reportes guardados
  obtenerReportesGuardados(): ReporteGuardado[] {
    const stored = localStorage.getItem('reportes-guardados');
    if (stored) {
      return JSON.parse(stored).map((r: any) => ({
        ...r,
        creadoEn: new Date(r.creadoEn),
        ultimaEjecucion: r.ultimaEjecucion ? new Date(r.ultimaEjecucion) : undefined,
      }));
    }
    return [];
  }

  // Eliminar reporte guardado
  eliminarReporte(id: string): void {
    const reportes = this.obtenerReportesGuardados();
    const filtrados = reportes.filter(r => r.id !== id);
    localStorage.setItem('reportes-guardados', JSON.stringify(filtrados));
  }

  // Toggle favorito
  toggleFavorito(id: string): void {
    const reportes = this.obtenerReportesGuardados();
    const reporte = reportes.find(r => r.id === id);
    if (reporte) {
      reporte.favorito = !reporte.favorito;
      localStorage.setItem('reportes-guardados', JSON.stringify(reportes));
    }
  }

  // Exportar a Excel
  private async exportarExcel(datos: DatosReporte, nombreArchivo?: string): Promise<void> {
    // Generar CSV y descargarlo (Excel puede abrir CSV)
    await this.exportarCSV(datos, nombreArchivo);
  }

  // Exportar a CSV
  private async exportarCSV(datos: DatosReporte, nombreArchivo?: string): Promise<void> {
    if (datos.datos.length === 0) return;

    const headers = Object.keys(datos.datos[0]);
    const csvContent = [
      headers.join(','),
      ...datos.datos.map(row =>
        headers.map(header => {
          const value = row[header];
          // Escapar comillas y valores con comas
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', nombreArchivo || `reporte-${datos.tipo}-${Date.now()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Exportar a PDF
  private async exportarPDF(datos: DatosReporte, nombreArchivo?: string): Promise<void> {
    // Por ahora mostrar alerta, luego implementar con librería PDF
    alert('Exportación a PDF estará disponible próximamente');
  }

  // Generar datos mock para desarrollo
  private generarReporteMock(tipo: TipoReporte, filtros: FiltrosReporte): DatosReporte {
    const hoy = new Date();

    switch (tipo) {
      case 'ventas-periodo':
        return {
          tipo,
          filtros,
          datos: this.generarVentasPeriodoMock(),
          totales: {
            totalVentas: 1250000,
            cantidadPedidos: 145,
            ticketPromedio: 8620,
          },
          generadoEn: hoy,
        };

      case 'top-clientes':
        return {
          tipo,
          filtros,
          datos: this.generarTopClientesMock(),
          totales: {
            totalClientes: 50,
            ventasTop10: 450000,
          },
          generadoEn: hoy,
        };

      case 'clientes-inactivos':
        return {
          tipo,
          filtros,
          datos: this.generarClientesInactivosMock(),
          totales: {
            totalInactivos: 23,
            ventasPerdidasEstimadas: 180000,
          },
          generadoEn: hoy,
        };

      case 'productos-vendidos':
        return {
          tipo,
          filtros,
          datos: this.generarProductosVendidosMock(),
          totales: {
            totalProductos: 120,
            cantidadTotal: 3450,
            ventasTotal: 890000,
          },
          generadoEn: hoy,
        };

      case 'analisis-vendedores':
        return {
          tipo,
          filtros,
          datos: this.generarAnalisisVendedoresMock(),
          totales: {
            totalVendedores: 12,
            ventasTotal: 2100000,
          },
          generadoEn: hoy,
        };

      default:
        return {
          tipo,
          filtros,
          datos: [],
          generadoEn: hoy,
        };
    }
  }

  private generarVentasPeriodoMock() {
    const datos = [];
    for (let i = 30; i >= 0; i--) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      datos.push({
        fecha: fecha.toISOString().split('T')[0],
        totalVentas: Math.floor(Math.random() * 50000) + 20000,
        cantidadPedidos: Math.floor(Math.random() * 20) + 5,
        ticketPromedio: Math.floor(Math.random() * 5000) + 3000,
        clientesUnicos: Math.floor(Math.random() * 15) + 3,
      });
    }
    return datos;
  }

  private generarTopClientesMock() {
    const clientes = ['Acme Corp', 'Tech Solutions', 'Global Industries', 'Innovation Ltd', 'Premium Foods'];
    return clientes.map((nombre, i) => ({
      codCliente: `CLI${1001 + i}`,
      nombreCliente: nombre,
      totalCompras: Math.floor(Math.random() * 100000) + 50000,
      cantidadPedidos: Math.floor(Math.random() * 30) + 10,
      ultimaCompra: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      vendedor: `Vendedor ${i + 1}`,
    }));
  }

  private generarClientesInactivosMock() {
    const clientes = ['Old Client A', 'Inactive B', 'Dormant C', 'Past Customer D'];
    return clientes.map((nombre, i) => ({
      codCliente: `CLI${2001 + i}`,
      nombreCliente: nombre,
      ultimaCompra: new Date(Date.now() - (90 + i * 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      diasInactivo: 90 + i * 30,
      totalHistorico: Math.floor(Math.random() * 80000) + 20000,
      vendedor: `Vendedor ${i + 1}`,
    }));
  }

  private generarProductosVendidosMock() {
    const productos = ['Producto A', 'Producto B', 'Producto C', 'Producto D', 'Producto E'];
    return productos.map((desc, i) => ({
      codProducto: `PRD${3001 + i}`,
      descripcion: desc,
      cantidadVendida: Math.floor(Math.random() * 500) + 100,
      totalVentas: Math.floor(Math.random() * 150000) + 50000,
      precioPromedio: Math.floor(Math.random() * 500) + 200,
      margen: Math.floor(Math.random() * 30) + 10,
    }));
  }

  private generarAnalisisVendedoresMock() {
    const vendedores = ['Juan Pérez', 'María García', 'Carlos López', 'Ana Martínez'];
    return vendedores.map((nombre, i) => ({
      codVendedor: `VEN${4001 + i}`,
      nombreVendedor: nombre,
      totalVentas: Math.floor(Math.random() * 300000) + 150000,
      cantidadPedidos: Math.floor(Math.random() * 50) + 25,
      cantidadVisitas: Math.floor(Math.random() * 100) + 50,
      efectividad: Math.floor(Math.random() * 40) + 40,
      clientesActivos: Math.floor(Math.random() * 20) + 10,
    }));
  }
}

export default new ReporteService();
