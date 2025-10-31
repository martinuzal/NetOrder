using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Pedido")]
    public class Pedido
    {
        [Key]
        [Column("UserID", Order = 0)]
        public int UserID { get; set; }

        [Key]
        [Column("CodPedido", Order = 1)]
        public int CodPedido { get; set; }

        [Column("CodInstalacion")]
        public int? CodInstalacion { get; set; }

        [Column("CodCliente")]
        [MaxLength(10)]
        public string? CodCliente { get; set; }

        [Column("CodVendedor")]
        [MaxLength(10)]
        public string? CodVendedor { get; set; }

        [Column("exported")]
        public bool? Exported { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        [Column("Descuento")]
        public double? Descuento { get; set; }

        [Column("numeroOC")]
        [MaxLength(25)]
        public string? NumeroOC { get; set; }

        [Column("CodDireccion")]
        [MaxLength(10)]
        public string? CodDireccion { get; set; }

        [Column("TipoPedido")]
        [MaxLength(50)]
        public string? TipoPedido { get; set; }

        [Column("observaciones")]
        [MaxLength(8000)]
        public string? Observaciones { get; set; }

        [Column("onlineUserid")]
        public int? OnlineUserid { get; set; }

        [Column("CodConjunto")]
        [MaxLength(20)]
        public string? CodConjunto { get; set; }

        [Column("CodDependiente")]
        public int? CodDependiente { get; set; }

        [Column("CodInstalacionDependiente")]
        public int? CodInstalacionDependiente { get; set; }

        // Navigation properties
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }

        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }

        public virtual ICollection<PedidoDetalle> Detalles { get; set; } = new List<PedidoDetalle>();
    }

    [Table("PedidoDetalle")]
    public class PedidoDetalle
    {
        [Key]
        [Column("UserID", Order = 0)]
        public int UserID { get; set; }

        [Key]
        [Column("CodPedido", Order = 1)]
        public int CodPedido { get; set; }

        [Key]
        [Column("CodProducto", Order = 2)]
        [MaxLength(30)]
        public string CodProducto { get; set; } = string.Empty;

        [Column("Cantidad")]
        public int? Cantidad { get; set; }

        [Column("CantBonif")]
        public int? CantBonif { get; set; }

        [Column("PrecioLista")]
        public double? PrecioLista { get; set; }

        [Column("PrecioVenta")]
        public double? PrecioVenta { get; set; }

        [Column("Descuento")]
        public double? Descuento { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        // Navigation properties
        [ForeignKey("UserID, CodPedido")]
        public virtual Pedido? Pedido { get; set; }

        [ForeignKey("CodProducto")]
        public virtual Producto? Producto { get; set; }
    }
}
