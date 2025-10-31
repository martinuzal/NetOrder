using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("ClienteDireccion")]
    public class ClienteDireccion
    {
        [Key]
        [Column("codCliente", Order = 0)]
        [MaxLength(10)]
        public string CodCliente { get; set; } = string.Empty;

        [Key]
        [Column("CodDireccion", Order = 1)]
        [MaxLength(10)]
        public string CodDireccion { get; set; } = string.Empty;

        [Column("direccion")]
        [MaxLength(255)]
        public string? Direccion { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        // Navegación
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }
    }
}
