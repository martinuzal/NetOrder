using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Producto")]
    public class Producto
    {
        [Key]
        [Column("CodProducto")]
        [MaxLength(15)]
        public string CodProducto { get; set; } = string.Empty;

        [Column("Descripcion")]
        [MaxLength(255)]
        public string? Descripcion { get; set; }

        [Column("CodLab")]
        [MaxLength(3)]
        public string? CodLaboratorio { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        // Navegación
        [ForeignKey("CodLaboratorio")]
        public virtual Laboratorio? Laboratorio { get; set; }
    }
}
