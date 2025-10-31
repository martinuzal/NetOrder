namespace NetOrderBackOffice.API.DTOs;

public class DashboardStatsDto
{
    public decimal TotalSalesAmount { get; set; }
    public int TotalOrders { get; set; }
    public int TotalVisits { get; set; }
    public decimal TotalCollections { get; set; }
    public int TotalReturns { get; set; }
    public decimal AverageOrderValue { get; set; }
    public decimal ConversionRate { get; set; }
}

public class SalesByMonthDto
{
    public int Year { get; set; }
    public int Month { get; set; }
    public string MonthName { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public int TotalOrders { get; set; }
}

public class SalesByVendorDto
{
    public string CodVendedor { get; set; } = string.Empty;
    public string NombreVendedor { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public int TotalOrders { get; set; }
}

public class TopProductsDto
{
    public string CodProducto { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public int TotalQuantity { get; set; }
    public decimal TotalAmount { get; set; }
}

public class TopClientesDeudaDto
{
    public string CodCliente { get; set; } = string.Empty;
    public string NombreCliente { get; set; } = string.Empty;
    public decimal DeudaTotal { get; set; }
    public int DiasVencimiento { get; set; }
}

public class TopClientesVentaDto
{
    public string CodCliente { get; set; } = string.Empty;
    public string NombreCliente { get; set; } = string.Empty;
    public decimal TotalVentas { get; set; }
    public int CantidadPedidos { get; set; }
}

public class DashboardDataDto
{
    public DashboardStatsDto Stats { get; set; } = new();
    public List<SalesByMonthDto> SalesByMonth { get; set; } = new();
    public List<SalesByVendorDto> SalesByVendor { get; set; } = new();
    public List<TopProductsDto> TopProducts { get; set; } = new();
    public List<TopClientesDeudaDto>? TopClientesDeuda { get; set; }
    public List<TopClientesVentaDto>? TopClientesVenta { get; set; }
}
