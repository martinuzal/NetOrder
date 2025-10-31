using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("DevoMotivos")]
    public class DevoMotivo
    {
        [Key]
        [Column("codMotivo")]
        [MaxLength(6)]
        public string CodMotivo { get; set; } = string.Empty;

        [Column("descripcion")]
        [MaxLength(30)]
        public string? Descripcion { get; set; }

        [Column("vendible")]
        public bool? Vendible { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }
    }
}
