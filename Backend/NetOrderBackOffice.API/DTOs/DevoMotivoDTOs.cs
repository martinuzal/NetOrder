namespace NetOrderBackOffice.API.DTOs
{
    public class DevoMotivoDto
    {
        public string CodMotivo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool? Vendible { get; set; }
    }

    public class DevoMotivoCreateDto
    {
        public string CodMotivo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool? Vendible { get; set; }
    }

    public class DevoMotivoUpdateDto
    {
        public string? Descripcion { get; set; }
        public bool? Vendible { get; set; }
    }
}
