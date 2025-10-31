using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("NotificacionCobranza")]
    public class NotificacionCobranza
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

        [Column("nroRecibo")]
        [MaxLength(20)]
        public string NroRecibo { get; set; } = string.Empty;

        [Column("cobradoEfectivo")]
        public double CobradoEfectivo { get; set; }

        [Column("cobradoCheque")]
        public double CobradoCheque { get; set; }

        [Column("cobradoChequeDiferido")]
        public double CobradoChequeDiferido { get; set; }

        [Column("cobradoOtros")]
        public double CobradoOtros { get; set; }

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

        [Column("EXPORTED")]
        public int? Exported { get; set; }

        // Navigation properties
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }

        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }

        // Calculated property
        [NotMapped]
        public double TotalCobrado => CobradoEfectivo + CobradoCheque + CobradoChequeDiferido + CobradoOtros;
    }
}
