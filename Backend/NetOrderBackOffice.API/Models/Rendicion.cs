using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NetOrderBackOffice.API.Models
{
    [Table("rendicion")]
    public class Rendicion
    {
        [Key]
        [Column("codRendicion")]
        public int CodRendicion { get; set; }

        [Column("codInstalacion")]
        public int CodInstalacion { get; set; }

        [Column("codVendedor")]
        [StringLength(20)]
        public string? CodVendedor { get; set; }

        [Column("dates")]
        public DateTime Dates { get; set; }

        [Column("totalValores")]
        public double TotalValores { get; set; }

        [Column("cantRecibos")]
        public int CantRecibos { get; set; }

        [Column("status")]
        public bool Status { get; set; }

        [Column("exported")]
        public bool Exported { get; set; }

        // Navegación
        public Vendedor? Vendedor { get; set; }

        // Relaciones con tablas detalle
        public ICollection<RendicionValor>? Valores { get; set; }
        public ICollection<RendicionRecibo>? Recibos { get; set; }
    }

    [Table("Rendicion_Valor")]
    public class RendicionValor
    {
        [Column("codInstalacion")]
        public int CodInstalacion { get; set; }

        [Column("codRendicion")]
        public int CodRendicion { get; set; }

        [Column("codDetalle")]
        public int CodDetalle { get; set; }

        [Column("rendido")]
        public double Rendido { get; set; }

        [Column("codRecibo")]
        public int CodRecibo { get; set; }

        [Column("exported")]
        public bool Exported { get; set; }

        [Column("status")]
        [StringLength(1)]
        public string? Status { get; set; }
    }

    [Table("Rendicion_Recibo")]
    public class RendicionRecibo
    {
        [Column("codInstalacion")]
        public int CodInstalacion { get; set; }

        [Column("codRecibo")]
        public int CodRecibo { get; set; }

        [Column("codRendicion")]
        public int CodRendicion { get; set; }

        [Column("status")]
        [StringLength(1)]
        public string? Status { get; set; }

        [Column("exported")]
        public int? Exported { get; set; }
    }

    [Table("Recibo")]
    public class Recibo
    {
        [Column("codInstalacion")]
        public int CodInstalacion { get; set; }

        [Column("codRecibo")]
        public int CodRecibo { get; set; }

        [Column("codVendedor")]
        [StringLength(10)]
        public string? CodVendedor { get; set; }

        [Column("dates")]
        public DateTime? Dates { get; set; }

        [Column("totalValor")]
        public double TotalValor { get; set; }

        [Column("totalDocumento")]
        public double TotalDocumento { get; set; }

        [Column("balance")]
        public double Balance { get; set; }

        [Column("codCliente")]
        [StringLength(10)]
        public string? CodCliente { get; set; }

        [Column("status")]
        public bool? Status { get; set; }

        [Column("exported")]
        public bool? Exported { get; set; }
    }
}
