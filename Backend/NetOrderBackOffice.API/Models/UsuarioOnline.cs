using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("WebUsers")]
    public class UsuarioOnline
    {
        [Key]
        [Column("code")]
        public int Code { get; set; }

        [Column("name")]
        [MaxLength(50)]
        public string? Name { get; set; }

        [Column("password")]
        [MaxLength(50)]
        public string? Password { get; set; }

        [Column("mail")]
        [MaxLength(50)]
        public string? Mail { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }
    }
}
