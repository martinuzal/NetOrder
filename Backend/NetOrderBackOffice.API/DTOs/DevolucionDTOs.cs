namespace NetOrderBackOffice.API.DTOs;

/// <summary>
/// DTO for Devolucion (Return) information
/// </summary>
public class DevolucionDto
{
    public int CodDevolucion { get; set; }
    public string CodInstalacion { get; set; } = string.Empty;
    public string CodCliente { get; set; } = string.Empty;
    public string NombreCliente { get; set; } = string.Empty;
    public string CodVendedor { get; set; } = string.Empty;
    public string NombreVendedor { get; set; } = string.Empty;
    public DateTime FechaAlta { get; set; }
    public DateTime? FechaModificacion { get; set; }
    public DateTime? FechaEnviado { get; set; }
    public string? NroFactura { get; set; }
    public string? NroReclamo { get; set; }
    public string? Origen { get; set; }
    public bool Vendible { get; set; }
    public bool Exported { get; set; }
}

/// <summary>
/// DTO for filtering Devoluciones with pagination
/// </summary>
public class DevolucionFilterDto
{
    public string? CodCliente { get; set; }
    public string? CodVendedor { get; set; }
    public DateTime? FechaDesde { get; set; }
    public DateTime? FechaHasta { get; set; }
    public string? NroFactura { get; set; }
    public string? Origen { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

/// <summary>
/// Response DTO for paginated Devolucion results
/// </summary>
public class DevolucionFilterResponse
{
    public List<DevolucionDto> Data { get; set; } = new();
    public int TotalCount { get; set; }
    public int TotalRecords { get; set; }
    public int TotalPages { get; set; }
    public int CurrentPage { get; set; }
    public DevolucionStatsDto Stats { get; set; } = new();
}

/// <summary>
/// DTO for Devolucion statistics (calculated from all filtered records, independent of pagination)
/// </summary>
public class DevolucionStatsDto
{
    public int TotalDevoluciones { get; set; }
    public int TotalItems { get; set; }
    public int DevolucionesVendibles { get; set; }
    public int DevolucionesNoVendibles { get; set; }
    public int DevolucionesExportadas { get; set; }
}

/// <summary>
/// DTO for Devolucion detail line items
/// </summary>
public class DevolucionDetalleItemDto
{
    public string CodProducto { get; set; } = string.Empty;
    public string DescripcionProducto { get; set; } = string.Empty;
    public int Cantidad { get; set; }
    public int Fraccion { get; set; }
    public string? Lote { get; set; }
    public string? CodMotivo { get; set; }
}

/// <summary>
/// DTO for complete Devolucion detail (header + items)
/// </summary>
public class DevolucionDetalleCompletoDto
{
    public int CodDevolucion { get; set; }
    public int CodInstalacion { get; set; }
    public string? CodVendedor { get; set; }
    public string? NombreVendedor { get; set; }
    public string? CodCliente { get; set; }
    public string? NombreCliente { get; set; }
    public DateTime FechaDevolucion { get; set; }
    public string? NroFactura { get; set; }
    public string? NroReclamo { get; set; }
    public string? Origen { get; set; }
    public bool Vendible { get; set; }
    public bool Exported { get; set; }
    public List<DevolucionDetalleItemDto> Detalles { get; set; } = new();
}
