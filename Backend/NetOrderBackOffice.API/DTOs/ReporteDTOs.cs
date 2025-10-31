namespace NetOrderBackOffice.API.DTOs
{
    // DTO for Sales Report Response
    public class ReporteVentasDto
    {
        public string CodCliente { get; set; } = string.Empty;
        public string NombreCliente { get; set; } = string.Empty;
        public string CodVendedor { get; set; } = string.Empty;
        public string NombreVendedor { get; set; } = string.Empty;
        public double TotalVentas { get; set; }
        public int CantidadPedidos { get; set; }
        public double TicketPromedio { get; set; }
        public string Periodo { get; set; } = string.Empty;
    }

    // DTO for Sales Report Request (query parameters)
    public class ReporteVentasRequestDto
    {
        public DateTime? FechaDesde { get; set; }
        public DateTime? FechaHasta { get; set; }
        public string GroupBy { get; set; } = "cliente"; // cliente, vendedor, periodo
    }

    // DTO for Visits Report Response
    public class ReporteVisitasDto
    {
        public string CodVendedor { get; set; } = string.Empty;
        public string NombreVendedor { get; set; } = string.Empty;
        public string CodCliente { get; set; } = string.Empty;
        public string NombreCliente { get; set; } = string.Empty;
        public int TotalVisitas { get; set; }
        public int VisitasConPedido { get; set; }
        public int VisitasConCobranza { get; set; }
        public double ImporteTotalPedidos { get; set; }
        public double ImporteTotalCobrado { get; set; }
        public double PorcentajeEfectividad { get; set; }
        public string Periodo { get; set; } = string.Empty;
    }
}
