namespace NetOrderBackOffice.API.DTOs;

/// <summary>
/// DTO for Pedido (Order) information
/// </summary>
public class PedidoDto
{
    public int UserID { get; set; }
    public int CodPedido { get; set; }
    public string CodCliente { get; set; } = string.Empty;
    public string NombreCliente { get; set; } = string.Empty;
    public string CodVendedor { get; set; } = string.Empty;
    public string NombreVendedor { get; set; } = string.Empty;
    public DateTime FechaAlta { get; set; }
    public DateTime? FechaModificacion { get; set; }
    public DateTime? FechaEnviado { get; set; }
    public decimal Descuento { get; set; }
    public string? NumeroOC { get; set; }
    public string? CodDireccion { get; set; }
    public string? DireccionEntrega { get; set; }
    public string? TipoPedido { get; set; }
    public string? Observaciones { get; set; }
    public int TotalItems { get; set; }
    public bool Exported { get; set; }
    public bool PendienteAprobacion { get; set; }
    public decimal TotalImporte { get; set; }
}

/// <summary>
/// DTO for filtering Pedidos with pagination
/// </summary>
public class PedidoFilterDto
{
    public string? CodCliente { get; set; }
    public string? CodVendedor { get; set; }
    public DateTime? FechaDesde { get; set; }
    public DateTime? FechaHasta { get; set; }
    public string? NumeroOC { get; set; }
    public string? TipoPedido { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

/// <summary>
/// Response DTO for paginated Pedido results
/// </summary>
public class PedidoFilterResponse
{
    public List<PedidoDto> Data { get; set; } = new();
    public int TotalCount { get; set; }
    public int TotalRecords { get; set; }
    public int TotalPages { get; set; }
    public int CurrentPage { get; set; }
    public PedidoStatsDto Stats { get; set; } = new();
}

/// <summary>
/// DTO for Pedido statistics
/// </summary>
public class PedidoStatsDto
{
    public int TotalPedidos { get; set; }
    public int TotalItems { get; set; }
    public decimal ImporteTotal { get; set; }
    public decimal TicketPromedio { get; set; }
    public int PedidosExportados { get; set; }
}

/// <summary>
/// DTO for Pedido detail line items
/// </summary>
public class PedidoDetalleDto
{
    public string CodProducto { get; set; } = string.Empty;
    public string DescripcionProducto { get; set; } = string.Empty;
    public decimal Cantidad { get; set; }
    public decimal CantBonif { get; set; }
    public decimal PrecioLista { get; set; }
    public decimal PrecioVenta { get; set; }
    public decimal Descuento { get; set; }
    public decimal Subtotal { get; set; }
}

/// <summary>
/// DTO for creating a new Pedido
/// </summary>
public class CreatePedidoDto
{
    public string CodCliente { get; set; } = string.Empty;
    public string? CodVendedor { get; set; }
    public string? NumeroOC { get; set; }
    public string? CodDireccion { get; set; }
    public string? TipoPedido { get; set; }
    public string? Observaciones { get; set; }
    public decimal Descuento { get; set; }
    public List<CreatePedidoDetalleDto> Detalles { get; set; } = new();
}

/// <summary>
/// DTO for creating Pedido detail items
/// </summary>
public class CreatePedidoDetalleDto
{
    public string CodProducto { get; set; } = string.Empty;
    public int Cantidad { get; set; }
    public int CantBonif { get; set; } = 0;
    public double PrecioLista { get; set; }
    public double PrecioVenta { get; set; }
    public double Descuento { get; set; } = 0;
}

/// <summary>
/// Response DTO for created Pedido
/// </summary>
public class CreatePedidoResponseDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public int? UserID { get; set; }
    public int? CodPedido { get; set; }
}

/// <summary>
/// DTO for available products to order
/// </summary>
public class ProductoDisponibleDto
{
    public string CodProducto { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public string? ImagenUrl { get; set; }
    public decimal PrecioLista { get; set; }
    public decimal PrecioVenta { get; set; }
    public decimal DescuentoPorcentaje { get; set; }
    public int? CantidadBonificacion { get; set; }
    public string? DescripcionBonificacion { get; set; }
}

/// <summary>
/// Request DTO for getting product pricing information
/// </summary>
public class ProductoPrecioRequestDto
{
    public string CodCliente { get; set; } = string.Empty;
    public string CodProducto { get; set; } = string.Empty;
    public int Cantidad { get; set; } = 1;
}
