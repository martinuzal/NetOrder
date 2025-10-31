namespace NetOrderBackOffice.API.DTOs;

/// <summary>
/// DTO for Visita (Visit) information
/// </summary>
public class VisitaDto
{
    public string CodInstalacion { get; set; } = string.Empty;
    public string CodCliente { get; set; } = string.Empty;
    public string NombreCliente { get; set; } = string.Empty;
    public string CodVendedor { get; set; } = string.Empty;
    public string NombreVendedor { get; set; } = string.Empty;
    public DateTime FechaHora { get; set; }
    public DateTime FechaAlta { get; set; }
    public string Sucursal { get; set; } = string.Empty;
    public bool TomoPedido { get; set; }
    public bool TomoCobranza { get; set; }
    public decimal ImportePedido { get; set; }
    public decimal ImporteCobrado { get; set; }
    public string? NroReciboCobrado { get; set; }
    public string? Observaciones { get; set; }
}

/// <summary>
/// DTO for filtering Visitas with pagination
/// </summary>
public class VisitaFilterDto
{
    public string? CodCliente { get; set; }
    public string? CodVendedor { get; set; }
    public DateTime? FechaDesde { get; set; }
    public DateTime? FechaHasta { get; set; }
    public bool? TomoPedido { get; set; }
    public bool? TomoCobranza { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

/// <summary>
/// Response DTO for paginated Visita results
/// </summary>
public class VisitaFilterResponse
{
    public List<VisitaDto> Data { get; set; } = new();
    public int TotalCount { get; set; }
    public int TotalPages { get; set; }
    public int CurrentPage { get; set; }
    public VisitaStatsDto Stats { get; set; } = new();
}

/// <summary>
/// Statistics DTO for Visita aggregated totals
/// </summary>
public class VisitaStatsDto
{
    public int TotalVisitas { get; set; }
    public int ConPedido { get; set; }
    public int ConCobranza { get; set; }
    public decimal ImportePedidos { get; set; }
    public decimal ImporteCobrado { get; set; }
}
