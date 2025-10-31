using Microsoft.AspNetCore.Http;

namespace NetOrderBackOffice.API.DTOs
{
    public class ImportPolComRequestDTO
    {
        public IFormFile File { get; set; } = null!;
        public string Tipo { get; set; } = null!; // "precios", "bonificaciones", "descuentos"
    }

    public class ImportPolComResponseDTO
    {
        public bool Success { get; set; }
        public int TotalRegistros { get; set; }
        public int RegistrosProcesados { get; set; }
        public int RegistrosConError { get; set; }
        public List<string> Errores { get; set; } = new();
        public string Mensaje { get; set; } = string.Empty;
    }

    public class ImportRowError
    {
        public int Fila { get; set; }
        public string Error { get; set; } = string.Empty;
    }
}
