using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Visita")]
    public class Visita
    {
        [Key]
        [Column("codInstalacion", Order = 0)]
        public int CodInstalacion { get; set; }

        [Key]
        [Column("codcliente", Order = 1)]
        [MaxLength(10)]
        public string CodCliente { get; set; } = string.Empty;

        [Key]
        [Column("fechahora", Order = 2)]
        public DateTime FechaHora { get; set; }

        [Column("codVendedor")]
        [MaxLength(10)]
        public string? CodVendedor { get; set; }

        [Column("sucursal")]
        [MaxLength(15)]
        public string Sucursal { get; set; } = string.Empty;

        [Column("tomoPedido")]
        public bool TomoPedido { get; set; }

        [Column("tomoCobranza")]
        public bool TomoCobranza { get; set; }

        [Column("importePedido")]
        public double ImportePedido { get; set; }

        [Column("importeCobrado")]
        public double ImporteCobrado { get; set; }

        [Column("nroReciboCobrado")]
        [MaxLength(20)]
        public string NroReciboCobrado { get; set; } = string.Empty;

        [Column("observaciones")]
        [MaxLength(255)]
        public string Observaciones { get; set; } = string.Empty;

        [Column("dates")]
        public DateTime Dates { get; set; }

        [Column("status")]
        public bool Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[] Stamp { get; set; } = Array.Empty<byte>();

        [Column("fechaAlta")]
        public DateTime FechaAlta { get; set; }

        [Column("userID")]
        public int UserID { get; set; }

        // Navigation properties
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }

        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }
    }
}
