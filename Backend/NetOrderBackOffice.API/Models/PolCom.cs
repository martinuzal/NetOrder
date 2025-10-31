using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models;

[Table("PolComPrecios")]
public class PolComPrecios
{
    [Column("RecordID")]
    public long RecordID { get; set; }

    [Column("CliConfigCod")]
    public int? CliConfigCod { get; set; }

    [Column("CliConfigDes")]
    [StringLength(40)]
    public string? CliConfigDes { get; set; }

    [Column("CliPrecioGpoCod")]
    [StringLength(40)]
    public string? CliPrecioGpoCod { get; set; }

    [Column("CodCliente")]
    [StringLength(40)]
    public string? CodCliente { get; set; }

    [Column("CliDescripcion")]
    [StringLength(80)]
    public string? CliDescripcion { get; set; }

    [Column("ProdConfigCod")]
    public int? ProdConfigCod { get; set; }

    [Column("ProdConfigDes")]
    [StringLength(40)]
    public string? ProdConfigDes { get; set; }

    [Column("CodProducto")]
    [StringLength(40)]
    public string? CodProducto { get; set; }

    [Column("ProdDescripcion")]
    [StringLength(80)]
    public string? ProdDescripcion { get; set; }

    [Column("PrecAplicaDesde")]
    public DateTime? PrecAplicaDesde { get; set; }

    [Column("PrecAplicaHasta")]
    public DateTime? PrecAplicaHasta { get; set; }

    [Column("BusquedaContinua")]
    [StringLength(2)]
    public string? BusquedaContinua { get; set; }

    [Column("CantUn")]
    [StringLength(40)]
    public string? CantUn { get; set; }

    [Column("CantDesde")]
    public decimal? CantDesde { get; set; }

    [Column("CantHasta")]
    public decimal? CantHasta { get; set; }

    [Column("Moneda")]
    [StringLength(10)]
    public string? Moneda { get; set; }

    [Column("UnDePrecio")]
    public decimal? UnDePrecio { get; set; }

    [Column("PrecioTotal")]
    public decimal? PrecioTotal { get; set; }

    [Column("status")]
    public bool? Status { get; set; }
}

[Table("PolComBonifica")]
public class PolComBonifica
{
    [Column("RecordID")]
    public long RecordID { get; set; }

    [Column("CliConfigCod")]
    public int? CliConfigCod { get; set; }

    [Column("CliConfigDes")]
    [StringLength(40)]
    public string? CliConfigDes { get; set; }

    [Column("CliBonGpoCod")]
    [StringLength(40)]
    public string? CliBonGpoCod { get; set; }

    [Column("CodCliente")]
    [StringLength(40)]
    public string? CodCliente { get; set; }

    [Column("CliDescripcion")]
    [StringLength(80)]
    public string? CliDescripcion { get; set; }

    [Column("ProdConfigCod")]
    public int? ProdConfigCod { get; set; }

    [Column("ProdConfigDes")]
    [StringLength(40)]
    public string? ProdConfigDes { get; set; }

    [Column("ProdBonGpoCod")]
    [StringLength(40)]
    public string? ProdBonGpoCod { get; set; }

    [Column("CodProducto")]
    [StringLength(40)]
    public string? CodProducto { get; set; }

    [Column("ProdDescripcion")]
    [StringLength(80)]
    public string? ProdDescripcion { get; set; }

    [Column("BonAplicaDesde")]
    public DateTime? BonAplicaDesde { get; set; }

    [Column("BonAplicaHasta")]
    public DateTime? BonAplicaHasta { get; set; }

    [Column("CantUn")]
    [StringLength(40)]
    public string? CantUn { get; set; }

    [Column("CantMinima")]
    public decimal? CantMinima { get; set; }

    [Column("CantMultiple")]
    public decimal? CantMultiple { get; set; }

    [Column("BonSupFree")]
    [StringLength(2)]
    public string? BonSupFree { get; set; }

    [Column("BonOpcional")]
    [StringLength(2)]
    public string? BonOpcional { get; set; }

    [Column("BonUnicaVez")]
    [StringLength(2)]
    public string? BonUnicaVez { get; set; }

    [Column("BonProdCode")]
    [StringLength(40)]
    public string? BonProdCode { get; set; }

    [Column("BonProdDesc")]
    [StringLength(80)]
    public string? BonProdDesc { get; set; }

    [Column("BonProdCant")]
    public decimal? BonProdCant { get; set; }

    [Column("status")]
    public bool? Status { get; set; }
}

[Table("PolComDescuento")]
public class PolComDescuento
{
    [Column("RecordID")]
    public long RecordID { get; set; }

    [Column("CliConfigCod")]
    public int? CliConfigCod { get; set; }

    [Column("CliConfigDes")]
    [StringLength(40)]
    public string? CliConfigDes { get; set; }

    [Column("CliDescGpoCod")]
    [StringLength(40)]
    public string? CliDescGpoCod { get; set; }

    [Column("CodCliente")]
    [StringLength(40)]
    public string? CodCliente { get; set; }

    [Column("CliDescripcion")]
    [StringLength(80)]
    public string? CliDescripcion { get; set; }

    [Column("ProdConfigCod")]
    public int? ProdConfigCod { get; set; }

    [Column("ProdConfigDes")]
    [StringLength(40)]
    public string? ProdConfigDes { get; set; }

    [Column("ProdDescGpoCod")]
    [StringLength(40)]
    public string? ProdDescGpoCod { get; set; }

    [Column("CodProducto")]
    [StringLength(40)]
    public string? CodProducto { get; set; }

    [Column("ProdDescripcion")]
    [StringLength(80)]
    public string? ProdDescripcion { get; set; }

    [Column("DescAplicaDesde")]
    public DateTime? DescAplicaDesde { get; set; }

    [Column("DescAplicaHasta")]
    public DateTime? DescAplicaHasta { get; set; }

    [Column("BusquedaContinua")]
    [StringLength(2)]
    public string? BusquedaContinua { get; set; }

    [Column("CantUn")]
    [StringLength(40)]
    public string? CantUn { get; set; }

    [Column("CantDesde")]
    public decimal? CantDesde { get; set; }

    [Column("CantHasta")]
    public decimal? CantHasta { get; set; }

    [Column("Moneda")]
    [StringLength(10)]
    public string? Moneda { get; set; }

    [Column("DescTotal")]
    public decimal? DescTotal { get; set; }

    [Column("status")]
    public bool? Status { get; set; }
}
