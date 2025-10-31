using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Tarea")]
    public class Tarea
    {
        [Key]
        [Column("Id")]
        public int Id { get; set; }

        [Required]
        [Column("Titulo")]
        [MaxLength(200)]
        public string Titulo { get; set; } = string.Empty;

        [Column("Descripcion")]
        [MaxLength(1000)]
        public string? Descripcion { get; set; }

        [Required]
        [Column("Estado")]
        [MaxLength(50)]
        public string Estado { get; set; } = "Pendiente"; // Pendiente, EnProgreso, Completada, Cancelada

        [Required]
        [Column("Prioridad")]
        [MaxLength(50)]
        public string Prioridad { get; set; } = "Media"; // Baja, Media, Alta, Urgente

        [Column("Tipo")]
        [MaxLength(50)]
        public string? Tipo { get; set; } // Seguimiento, Visita, Llamada, Email, Reunion, Otro

        [Column("CodCliente")]
        [MaxLength(10)]
        public string? CodCliente { get; set; }

        [Column("CodVendedor")]
        [MaxLength(10)]
        public string? CodVendedor { get; set; }

        [Column("AsignadoA")]
        [MaxLength(50)]
        public string? AsignadoA { get; set; }

        [Column("FechaCreacion")]
        public DateTime FechaCreacion { get; set; }

        [Column("FechaVencimiento")]
        public DateTime? FechaVencimiento { get; set; }

        [Column("FechaCompletada")]
        public DateTime? FechaCompletada { get; set; }

        [Column("CreadoPor")]
        [MaxLength(50)]
        public string? CreadoPor { get; set; }

        [Column("Notas")]
        [MaxLength(2000)]
        public string? Notas { get; set; }

        [Column("status")]
        public bool Status { get; set; } = false;

        [Column("dates")]
        public DateTime Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        // Navigation properties
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }

        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }
    }
}
