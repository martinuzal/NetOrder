using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Canal")]
    public class Canal
    {
        [Key]
        [Column("CodCanal")]
        [MaxLength(3)]
        public string CodCanal { get; set; } = string.Empty;

        [Column("Descripcion")]
        [MaxLength(50)]
        public string? Descripcion { get; set; }

        [Column("ModiPrecio")]
        public bool? ModiPrecio { get; set; }

        [Column("ModiCantBonif")]
        public bool? ModiCantBonif { get; set; }

        [Column("ModiDesc")]
        public bool? ModiDesc { get; set; }

        [Column("ModiRangoFecha")]
        public bool? ModiRangoFecha { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("Precio")]
        [MaxLength(255)]
        public string? Precio { get; set; }

        [Column("Descuento")]
        [MaxLength(255)]
        public string? Descuento { get; set; }

        [Column("Bonificacion")]
        [MaxLength(255)]
        public string? Bonificacion { get; set; }
    }
}
