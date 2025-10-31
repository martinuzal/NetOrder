using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Devolucion")]
    public class Devolucion
    {
        [Key]
        [Column("codDevolucion", Order = 0)]
        public int CodDevolucion { get; set; }

        [Key]
        [Column("codInstalacion", Order = 1)]
        public int CodInstalacion { get; set; }

        [Column("CodVendedor")]
        [MaxLength(10)]
        public string? CodVendedor { get; set; }

        [Column("codCliente")]
        [MaxLength(10)]
        public string CodCliente { get; set; } = string.Empty;

        [Column("comproCodi")]
        [MaxLength(6)]
        public string? ComproCodi { get; set; }

        [Column("sucursal")]
        [MaxLength(6)]
        public string? Sucursal { get; set; }

        [Column("nrofactura")]
        [MaxLength(20)]
        public string? NroFactura { get; set; }

        [Column("dates")]
        public DateTime Dates { get; set; }

        [Column("exported")]
        public bool Exported { get; set; }

        [Column("vendible")]
        public bool Vendible { get; set; }

        [Column("origen")]
        [MaxLength(25)]
        public string Origen { get; set; } = string.Empty;

        [Column("codMotivo")]
        [MaxLength(6)]
        public string? CodMotivo { get; set; }

        [Column("status")]
        public bool Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[] Stamp { get; set; } = Array.Empty<byte>();

        [Column("nroReclamo")]
        [MaxLength(20)]
        public string? NroReclamo { get; set; }

        [Column("mailSent")]
        public bool? MailSent { get; set; }

        [Column("mailSentDate")]
        public DateTime? MailSentDate { get; set; }

        [Column("codConjunto")]
        [MaxLength(10)]
        public string? CodConjunto { get; set; }

        // Navigation properties
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }

        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }

        public virtual ICollection<DevolucionDetalle> Detalles { get; set; } = new List<DevolucionDetalle>();
    }

    [Table("devolucionDetalle")]
    public class DevolucionDetalle
    {
        [Key]
        [Column("codDevolucion", Order = 0)]
        public int CodDevolucion { get; set; }

        [Key]
        [Column("codInstalacion", Order = 1)]
        public int CodInstalacion { get; set; }

        [Key]
        [Column("codProducto", Order = 2)]
        [MaxLength(30)]
        public string CodProducto { get; set; } = string.Empty;

        [Key]
        [Column("codMotivo", Order = 3)]
        [MaxLength(6)]
        public string CodMotivo { get; set; } = string.Empty;

        [Key]
        [Column("lote", Order = 4)]
        [MaxLength(20)]
        public string Lote { get; set; } = string.Empty;

        [Column("cantidad")]
        public int Cantidad { get; set; }

        [Column("fraccion")]
        public int Fraccion { get; set; }

        [Column("status")]
        public bool Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[] Stamp { get; set; } = Array.Empty<byte>();

        // Navigation properties
        [ForeignKey("CodDevolucion, CodInstalacion")]
        public virtual Devolucion? Devolucion { get; set; }

        [ForeignKey("CodProducto")]
        public virtual Producto? Producto { get; set; }
    }
}
