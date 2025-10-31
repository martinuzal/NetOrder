using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Banco")]
    public class Banco
    {
        [Key]
        [Column("code")]
        [MaxLength(5)]
        public string Code { get; set; } = string.Empty;

        [Column("description")]
        [MaxLength(30)]
        public string Description { get; set; } = string.Empty;

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }
    }
}
