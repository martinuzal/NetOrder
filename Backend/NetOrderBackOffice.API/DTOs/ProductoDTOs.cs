namespace NetOrderBackOffice.API.DTOs
{
    public class ProductoDto
    {
        public string CodProducto { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? CodLaboratorio { get; set; }
        public string? NombreLaboratorio { get; set; }
    }

    public class ProductoCreateDto
    {
        public string CodProducto { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? CodLaboratorio { get; set; }
    }

    public class ProductoUpdateDto
    {
        public string? Descripcion { get; set; }
        public string? CodLaboratorio { get; set; }
    }

    public class ProductoFilterDto
    {
        public string? CodProducto { get; set; }
        public string? Descripcion { get; set; }
        public string? CodLaboratorio { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class ProductoFilterResponse
    {
        public List<ProductoDto> Data { get; set; } = new();
        public int TotalCount { get; set; }
        public int TotalPages { get; set; }
        public int CurrentPage { get; set; }
    }
}
