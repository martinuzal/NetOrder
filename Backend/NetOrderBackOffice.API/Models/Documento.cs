using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Documento")]
    public class Documento
    {
        [Key]
        [Column("cliente", Order = 0)]
        [MaxLength(10)]
        public string Cliente { get; set; } = string.Empty;

        [Key]
        [Column("compro_tipo", Order = 1)]
        [MaxLength(1)]
        public string ComproTipo { get; set; } = string.Empty;

        [Key]
        [Column("numero_compro", Order = 2)]
        [MaxLength(20)]
        public string NumeroCompro { get; set; } = string.Empty;

        [Column("venci_fecha")]
        public DateTime? VenciFecha { get; set; }

        [Column("fecha_compro")]
        public DateTime? FechaCompro { get; set; }

        [Column("sucur")]
        [MaxLength(3)]
        public string? Sucur { get; set; }

        [Column("compro_codi")]
        [MaxLength(5)]
        public string? ComproCodi { get; set; }

        [Column("importe")]
        public double? Importe { get; set; }

        [Column("saldo")]
        public double? Saldo { get; set; }

        [Column("vende")]
        [MaxLength(10)]
        public string? Vende { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        [Column("valorIVA")]
        public double? ValorIVA { get; set; }

        [Column("numero_origen")]
        [MaxLength(50)]
        public string? NumeroOrigen { get; set; }

        [Column("nroFiscal")]
        [MaxLength(50)]
        public string? NroFiscal { get; set; }
    }
}
