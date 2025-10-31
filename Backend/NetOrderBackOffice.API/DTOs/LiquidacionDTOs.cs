namespace NetOrderBackOffice.API.DTOs
{
    // DTO para mostrar liquidaciones
    public class LiquidacionDto
    {
        public int CodRendicion { get; set; }
        public int CodInstalacion { get; set; }
        public string? CodVendedor { get; set; }
        public string? NombreVendedor { get; set; }
        public DateTime FechaRendicion { get; set; }
        public double TotalValores { get; set; }
        public int CantRecibos { get; set; }
        public bool Exported { get; set; }
        // Campos calculados de tablas relacionadas
        public double ImporteEfectivo { get; set; }
        public double ImporteCheque { get; set; }
        public double ImporteTransferencia { get; set; }
    }

    // DTO para filtrar liquidaciones
    public class LiquidacionFilterDto
    {
        public DateTime? FechaDesde { get; set; }
        public DateTime? FechaHasta { get; set; }
        public string? CodVendedor { get; set; }
        public bool? Exported { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    // DTO para respuesta de filtrado con stats
    public class LiquidacionFilterResponse
    {
        public List<LiquidacionDto> Data { get; set; } = new();
        public int TotalCount { get; set; }
        public int TotalRecords { get; set; }
        public int TotalPages { get; set; }
        public int CurrentPage { get; set; }
        public LiquidacionStatsDto Stats { get; set; } = new();
    }

    // DTO para estadísticas de liquidaciones
    public class LiquidacionStatsDto
    {
        public int TotalLiquidaciones { get; set; }
        public double MontoTotal { get; set; }
        public double MontoEfectivo { get; set; }
        public double MontoCheques { get; set; }
        public double MontoTransferencias { get; set; }
        public int LiquidacionesExportadas { get; set; }
        public int LiquidacionesPendientes { get; set; }
    }

    // DTO para detalle de liquidación
    public class LiquidacionDetalleDto
    {
        public int CodRendicion { get; set; }
        public int CodInstalacion { get; set; }
        public string? CodVendedor { get; set; }
        public string? NombreVendedor { get; set; }
        public DateTime FechaRendicion { get; set; }
        public double TotalValores { get; set; }
        public int CantRecibos { get; set; }
        public bool Exported { get; set; }
        public List<RendicionValorDto> Valores { get; set; } = new();
        public List<RendicionReciboDto> Recibos { get; set; } = new();
    }

    // DTO para valores de rendición
    public class RendicionValorDto
    {
        public int Item { get; set; }
        public string? CodFormaPago { get; set; }
        public double Importe { get; set; }
        public DateTime? Fecha { get; set; }
    }

    // DTO para recibos de rendición
    public class RendicionReciboDto
    {
        public int NroRecibo { get; set; }
        public double Importe { get; set; }
        public DateTime? Fecha { get; set; }
    }
}
