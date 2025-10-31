namespace NetOrderBackOffice.API.DTOs
{
    public class VendedorDto
    {
        public string CodVendedor { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? CodLab { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }
    }

    public class VendedorCreateDto
    {
        public string CodVendedor { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? CodLab { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }
    }

    public class VendedorUpdateDto
    {
        public string? Nombre { get; set; }
        public string? CodLab { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }
    }
}
