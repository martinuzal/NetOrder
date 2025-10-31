namespace NetOrderBackOffice.API.DTOs;

public class VendedorInfoDto
{
    public string CodVendedor { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Telefono { get; set; }
    public string? CodLab { get; set; }
}

public class VendedorMetricasDto
{
    public decimal TotalVentas { get; set; }
    public int TotalPedidos { get; set; }
    public decimal TicketPromedio { get; set; }
    public int ClientesActivos { get; set; }
    public int PedidosPendientes { get; set; }
    public decimal TasaConversion { get; set; }
}

public class VentaMensualDto
{
    public int Año { get; set; }
    public int Mes { get; set; }
    public string NombreMes { get; set; } = string.Empty;
    public decimal Ventas { get; set; }
    public int Pedidos { get; set; }
}

public class VendedorPerformanceDto
{
    public int Ranking { get; set; }
    public int TotalVendedores { get; set; }
    public int? DiasUltimoPedido { get; set; }
    public int RachaActivaDias { get; set; }
}

public class VendedorDashboardDto
{
    public VendedorInfoDto Vendedor { get; set; } = new();
    public VendedorMetricasDto Metricas { get; set; } = new();
    public List<VentaMensualDto> VentasMensuales { get; set; } = new();
    public VendedorPerformanceDto Performance { get; set; } = new();
}
