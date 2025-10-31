namespace NetOrderBackOffice.API.DTOs
{
    public class PromocionDto
    {
        public string CodPromocion { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? MensajeProm { get; set; }
        public string? CodProducto { get; set; }
        public string? NombreProducto { get; set; }
        public string? CodBonificacion { get; set; }
        public double? Precio { get; set; }
        public bool? Status { get; set; }
        public DateTime? Dates { get; set; }
    }

    public class CreatePromocionDto
    {
        public string CodPromocion { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? MensajeProm { get; set; }
        public string? CodProducto { get; set; }
        public string? CodBonificacion { get; set; }
        public double? Precio { get; set; }
    }

    public class UpdatePromocionDto
    {
        public string? Descripcion { get; set; }
        public string? MensajeProm { get; set; }
        public string? CodProducto { get; set; }
        public string? CodBonificacion { get; set; }
        public double? Precio { get; set; }
        public bool? Status { get; set; }
    }

    public class PromocionFiltrosDto
    {
        public string? Buscar { get; set; }
        public string? CodProducto { get; set; }
        public bool? SoloActivas { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 20;
    }
}
