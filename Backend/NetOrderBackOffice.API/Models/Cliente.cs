using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("Cliente")]
    public class Cliente
    {
        [Key]
        [Column("CodCliente")]
        [MaxLength(10)]
        public string CodCliente { get; set; } = string.Empty;

        [Column("Nombre")]
        [MaxLength(100)]
        public string? Nombre { get; set; }

        [Column("RazonSocial")]
        [MaxLength(50)]
        public string? RazonSocial { get; set; }

        [Column("CalleNum")]
        [MaxLength(50)]
        public string? CalleNum { get; set; }

        [Column("Localidad")]
        [MaxLength(50)]
        public string? Localidad { get; set; }

        [Column("Provincia")]
        [MaxLength(50)]
        public string? Provincia { get; set; }

        [Column("Telefono")]
        [MaxLength(50)]
        public string? Telefono { get; set; }

        [Column("CodCanal")]
        [MaxLength(3)]
        public string? CodCanal { get; set; }

        [Column("CodVendedor")]
        [MaxLength(10)]
        public string? CodVendedor { get; set; }

        [Column("Sucursal")]
        [MaxLength(3)]
        public string? Sucursal { get; set; }

        [Column("generico1")]
        [MaxLength(255)]
        public string? Generico1 { get; set; }

        [Column("generico2")]
        [MaxLength(255)]
        public string? Generico2 { get; set; }

        [Column("generico3")]
        [MaxLength(255)]
        public string? Generico3 { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("stamp")]
        [Timestamp]
        public byte[]? Stamp { get; set; }

        [Column("Precio")]
        [MaxLength(255)]
        public string? Precio { get; set; }

        [Column("Descuento")]
        [MaxLength(255)]
        public string? Descuento { get; set; }

        [Column("Bonificacion")]
        [MaxLength(255)]
        public string? Bonificacion { get; set; }

        [Column("Mail")]
        [MaxLength(250)]
        public string? Mail { get; set; }

        [Column("DescuentoCabecera")]
        public int? DescuentoCabecera { get; set; }

        // Navegación
        [ForeignKey("CodVendedor")]
        public virtual Vendedor? Vendedor { get; set; }

        public virtual ICollection<ClienteDireccion> Direcciones { get; set; } = new List<ClienteDireccion>();
        public virtual ICollection<ClienteVendedor> ClienteVendedores { get; set; } = new List<ClienteVendedor>();
    }
}
