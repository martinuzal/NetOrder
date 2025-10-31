namespace NetOrderBackOffice.API.DTOs;

/// <summary>
/// DTO for Cobranza (Payment Collection) information
/// </summary>
public class CobranzaDto
{
    public string CodInstalacion { get; set; } = string.Empty;
    public string CodCliente { get; set; } = string.Empty;
    public string NombreCliente { get; set; } = string.Empty;
    public string CodVendedor { get; set; } = string.Empty;
    public string NombreVendedor { get; set; } = string.Empty;
    public DateTime FechaHora { get; set; }
    public DateTime FechaAlta { get; set; }
    public string? Sucursal { get; set; }
    public string? NroRecibo { get; set; }
    public decimal CobradoEfectivo { get; set; }
    public decimal CobradoCheque { get; set; }
    public decimal CobradoChequeDiferido { get; set; }
    public decimal CobradoOtros { get; set; }
    public decimal TotalCobrado { get; set; }
    public bool Exported { get; set; }
}

/// <summary>
/// DTO for filtering Cobranzas with pagination
/// </summary>
public class CobranzaFilterDto
{
    public string? CodCliente { get; set; }
    public string? CodVendedor { get; set; }
    public DateTime? FechaDesde { get; set; }
    public DateTime? FechaHasta { get; set; }
    public string? NroRecibo { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

/// <summary>
/// Response DTO for paginated Cobranza results
/// </summary>
public class CobranzaFilterResponse
{
    public List<CobranzaDto> Data { get; set; } = new();
    public int TotalCount { get; set; }
    public int TotalPages { get; set; }
    public int CurrentPage { get; set; }
    public CobranzaStatsDto Stats { get; set; } = new();
}

/// <summary>
/// Statistics DTO for Cobranza aggregated totals
/// </summary>
public class CobranzaStatsDto
{
    public int TotalCobranzas { get; set; }
    public decimal TotalCobrado { get; set; }
    public decimal TotalEfectivo { get; set; }
    public decimal TotalCheques { get; set; }
    public decimal TotalOtros { get; set; }
}
