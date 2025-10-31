namespace NetOrderBackOffice.API.DTOs
{
    public class CanalDto
    {
        public string CodCanal { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool? ModiPrecio { get; set; }
        public bool? ModiCantBonif { get; set; }
        public string? Precio { get; set; }
        public string? Descuento { get; set; }
        public string? Bonificacion { get; set; }
    }

    public class CanalCreateDto
    {
        public string CodCanal { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool? ModiPrecio { get; set; }
        public bool? ModiCantBonif { get; set; }
        public string? Precio { get; set; }
        public string? Descuento { get; set; }
        public string? Bonificacion { get; set; }
    }

    public class CanalUpdateDto
    {
        public string? Descripcion { get; set; }
        public bool? ModiPrecio { get; set; }
        public bool? ModiCantBonif { get; set; }
        public string? Precio { get; set; }
        public string? Descuento { get; set; }
        public string? Bonificacion { get; set; }
    }
}
