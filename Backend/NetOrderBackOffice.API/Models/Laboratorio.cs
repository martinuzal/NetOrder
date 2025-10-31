using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Laboratorio")]
    public class Laboratorio
    {
        [Key]
        [Column("CodLab")]
        [MaxLength(3)]
        public string CodLaboratorio { get; set; } = string.Empty;

        [Column("Descripcion")]
        [MaxLength(50)]
        public string? Descripcion { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        // Navegación
        public virtual ICollection<Producto> Productos { get; set; } = new List<Producto>();
    }
}
