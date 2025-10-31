using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Promocion")]
    public class Promocion
    {
        [Key]
        [Column("CodPromocion")]
        [MaxLength(20)]
        public string CodPromocion { get; set; } = string.Empty;

        [Column("Descripcion")]
        [MaxLength(30)]
        public string? Descripcion { get; set; }

        [Column("MensajeProm")]
        [MaxLength(80)]
        public string? MensajeProm { get; set; }

        [Column("CodProducto")]
        [MaxLength(30)]
        public string? CodProducto { get; set; }

        [Column("CodBonificacion")]
        [MaxLength(50)]
        public string? CodBonificacion { get; set; }

        [Column("Precio")]
        public double? Precio { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        // Navigation property
        [ForeignKey("CodProducto")]
        public virtual Producto? Producto { get; set; }
    }
}
