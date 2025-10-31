namespace NetOrderBackOffice.API.DTOs;

public class PolComPreciosDto
{
    public long RecordID { get; set; }
    public string? CliPrecioGpoCod { get; set; }
    public string? CliConfigCod { get; set; }
    public string? CliConfigDes { get; set; }
    public string? CodCliente { get; set; }
    public string? CliDescripcion { get; set; }
    public string? CodProducto { get; set; }
    public string? ProdDescripcion { get; set; }
    public DateTime? PrecAplicaDesde { get; set; }
    public DateTime? PrecAplicaHasta { get; set; }
    public decimal? CantDesde { get; set; }
    public decimal? CantHasta { get; set; }
    public string? Moneda { get; set; }
    public decimal? UnDePrecio { get; set; }
    public decimal? PrecioTotal { get; set; }
}

public class PolComBonificaDto
{
    public long RecordID { get; set; }
    public string? CodCliente { get; set; }
    public string? CliDescripcion { get; set; }
    public string? CodProducto { get; set; }
    public string? ProdDescripcion { get; set; }
    public DateTime? BonAplicaDesde { get; set; }
    public DateTime? BonAplicaHasta { get; set; }
    public decimal? CantMinima { get; set; }
    public decimal? CantMultiple { get; set; }
    public string? BonProdCode { get; set; }
    public string? BonProdDesc { get; set; }
    public decimal? BonProdCant { get; set; }
}

public class PolComDescuentoDto
{
    public long RecordID { get; set; }
    public string? CodCliente { get; set; }
    public string? CliDescripcion { get; set; }
    public string? CodProducto { get; set; }
    public string? ProdDescripcion { get; set; }
    public DateTime? DescAplicaDesde { get; set; }
    public DateTime? DescAplicaHasta { get; set; }
    public decimal? CantDesde { get; set; }
    public decimal? CantHasta { get; set; }
    public string? Moneda { get; set; }
    public decimal? DescTotal { get; set; }
}

public class PolComSummaryDto
{
    public int TotalPrecios { get; set; }
    public int TotalBonificaciones { get; set; }
    public int TotalDescuentos { get; set; }
}

public class PagedPolComPreciosResponse
{
    public List<PolComPreciosDto> Data { get; set; } = new();
    public int TotalRecords { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
    public bool HasNextPage { get; set; }
}
