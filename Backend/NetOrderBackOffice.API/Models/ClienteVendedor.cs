using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("ClienteVendedor")]
    public class ClienteVendedor
    {
        [Key]
        [Column("CodCliente", Order = 0)]
        [MaxLength(10)]
        public string CodCliente { get; set; } = string.Empty;

        [Key]
        [Column("CodVendedor", Order = 1)]
        [MaxLength(10)]
        public string CodVendedor { get; set; } = string.Empty;

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[] Stamp { get; set; } = Array.Empty<byte>();

        // Navegación
        [ForeignKey("CodCliente")]
        public virtual Cliente? Cliente { get; set; }

        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }
    }
}
