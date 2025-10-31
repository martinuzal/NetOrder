namespace NetOrderBackOffice.API.DTOs
{
    public class CuentaCorrienteDto
    {
        public string CodCliente { get; set; } = string.Empty;
        public string? NombreCliente { get; set; }
        public List<DocumentoDto> Documentos { get; set; } = new List<DocumentoDto>();
        public double TotalDeuda { get; set; }
        public double TotalVencido { get; set; }
        public double TotalAVencer { get; set; }
    }

    public class DocumentoDto
    {
        public string ComproTipo { get; set; } = string.Empty;
        public string NumeroCompro { get; set; } = string.Empty;
        public DateTime? FechaCompro { get; set; }
        public DateTime? VenciFecha { get; set; }
        public double? Importe { get; set; }
        public double? Saldo { get; set; }
        public string? Sucur { get; set; }
        public string? ComproCodi { get; set; }
        public bool Vencido { get; set; }
        public int DiasVencido { get; set; }
    }

    public class ClienteConDeudaDto
    {
        public string CodCliente { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? Telefono { get; set; }
        public string? Mail { get; set; }
        public string? CalleNum { get; set; }
        public bool? Status { get; set; }
        public double TotalDeuda { get; set; }
        public double TotalVencido { get; set; }
        public double TotalAVencer { get; set; }
        public int CantidadDocumentos { get; set; }
        public int DiasPromedioVencido { get; set; }
    }
}
