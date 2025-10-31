namespace NetOrderBackOffice.API.DTOs
{
    public class TareaDto
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string Estado { get; set; } = "Pendiente";
        public string Prioridad { get; set; } = "Media";
        public string? Tipo { get; set; }
        public string? CodCliente { get; set; }
        public string? NombreCliente { get; set; }
        public string? CodVendedor { get; set; }
        public string? NombreVendedor { get; set; }
        public string? AsignadoA { get; set; }
        public DateTime FechaCreacion { get; set; }
        public DateTime? FechaVencimiento { get; set; }
        public DateTime? FechaCompletada { get; set; }
        public string? CreadoPor { get; set; }
        public string? Notas { get; set; }
        public bool Status { get; set; }
        public DateTime Dates { get; set; }
    }

    public class CreateTareaDto
    {
        public string Titulo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string Estado { get; set; } = "Pendiente";
        public string Prioridad { get; set; } = "Media";
        public string? Tipo { get; set; }
        public string? CodCliente { get; set; }
        public string? CodVendedor { get; set; }
        public string? AsignadoA { get; set; }
        public DateTime? FechaVencimiento { get; set; }
        public string? CreadoPor { get; set; }
        public string? Notas { get; set; }
    }

    public class UpdateTareaDto
    {
        public string? Titulo { get; set; }
        public string? Descripcion { get; set; }
        public string? Estado { get; set; }
        public string? Prioridad { get; set; }
        public string? Tipo { get; set; }
        public string? CodCliente { get; set; }
        public string? CodVendedor { get; set; }
        public string? AsignadoA { get; set; }
        public DateTime? FechaVencimiento { get; set; }
        public DateTime? FechaCompletada { get; set; }
        public string? Notas { get; set; }
    }

    public class TareaFiltrosDto
    {
        public string? Estado { get; set; }
        public string? Prioridad { get; set; }
        public string? Tipo { get; set; }
        public string? CodCliente { get; set; }
        public string? CodVendedor { get; set; }
        public string? AsignadoA { get; set; }
        public DateTime? FechaDesde { get; set; }
        public DateTime? FechaHasta { get; set; }
        public bool? Vencidas { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }
}
