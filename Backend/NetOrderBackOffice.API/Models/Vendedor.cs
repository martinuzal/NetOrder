using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Vendedor")]
    public class Vendedor
    {
        [Key]
        [Column("CodVendedor")]
        [MaxLength(10)]
        public string CodVendedor { get; set; } = string.Empty;

        [Column("Nombre")]
        [MaxLength(50)]
        public string? Nombre { get; set; }

        [Column("CodLab")]
        [MaxLength(3)]
        public string? CodLab { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        [Column("Telefono")]
        [MaxLength(30)]
        public string? Telefono { get; set; }

        [Column("Email")]
        [MaxLength(50)]
        public string? Email { get; set; }

        // Navegación
        public virtual ICollection<Cliente> Clientes { get; set; } = new List<Cliente>();
    }
}
