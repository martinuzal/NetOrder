namespace NetOrderBackOffice.API.DTOs
{
    public class ClienteDto
    {
        public string CodCliente { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? RazonSocial { get; set; }
        public string? CalleNum { get; set; }
        public string? Localidad { get; set; }
        public string? Provincia { get; set; }
        public string? Telefono { get; set; }
        public string? CodCanal { get; set; }
        public string? CodVendedor { get; set; }
        public string? NombreVendedor { get; set; }
        public string? Sucursal { get; set; }
        public string? Mail { get; set; }
        public string? Precio { get; set; }
        public string? Descuento { get; set; }
        public string? Bonificacion { get; set; }
        public int? DescuentoCabecera { get; set; }
        public bool? Status { get; set; }
        public DateTime? Dates { get; set; }
        public List<ClienteDireccionDto>? Direcciones { get; set; }
    }

    public class ClienteCreateDto
    {
        public string CodCliente { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? RazonSocial { get; set; }
        public string? CalleNum { get; set; }
        public string? Localidad { get; set; }
        public string? Provincia { get; set; }
        public string? Telefono { get; set; }
        public string? CodCanal { get; set; }
        public string? CodVendedor { get; set; }
        public string? Sucursal { get; set; }
        public string? Mail { get; set; }
        public string? Precio { get; set; }
        public string? Descuento { get; set; }
        public string? Bonificacion { get; set; }
        public int? DescuentoCabecera { get; set; }
    }

    public class ClienteUpdateDto
    {
        public string? Nombre { get; set; }
        public string? RazonSocial { get; set; }
        public string? CalleNum { get; set; }
        public string? Localidad { get; set; }
        public string? Provincia { get; set; }
        public string? Telefono { get; set; }
        public string? CodCanal { get; set; }
        public string? CodVendedor { get; set; }
        public string? Sucursal { get; set; }
        public string? Mail { get; set; }
        public string? Precio { get; set; }
        public string? Descuento { get; set; }
        public string? Bonificacion { get; set; }
        public int? DescuentoCabecera { get; set; }
        public bool? Status { get; set; }
    }

    public class ClienteDireccionDto
    {
        public string CodDireccion { get; set; } = string.Empty;
        public string? Direccion { get; set; }
        public bool? Status { get; set; }
    }

    public class ClienteFilterDto
    {
        public string? CodCliente { get; set; }
        public string? Nombre { get; set; }
        public string? CodVendedor { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class ClienteDashboardDto
    {
        public ClienteInfoDto Cliente { get; set; } = new();
        public ResumenFinancieroDto ResumenFinanciero { get; set; } = new();
        public PedidosResumenDto Pedidos { get; set; } = new();
        public ComprasResumenDto Compras { get; set; } = new();
    }

    public class ClienteInfoDto
    {
        public string CodCliente { get; set; } = string.Empty;
        public string Nombre { get; set; } = string.Empty;
        public string? Direccion { get; set; }
        public string? Telefono { get; set; }
        public string? Email { get; set; }
        public string? Vendedor { get; set; }
    }

    public class ResumenFinancieroDto
    {
        public decimal TotalDeuda { get; set; }
        public decimal TotalVencido { get; set; }
        public decimal TotalAVencer { get; set; }
        public decimal LimiteCredito { get; set; }
        public decimal CreditoDisponible { get; set; }
    }

    public class PedidosResumenDto
    {
        public int TotalPedidos { get; set; }
        public int PedidosPendientes { get; set; }
        public int PedidosEntregados { get; set; }
        public DateTime? UltimoPedido { get; set; }
    }

    public class ComprasResumenDto
    {
        public decimal TotalCompras { get; set; }
        public decimal PromedioMensual { get; set; }
        public decimal MesActual { get; set; }
        public decimal MesAnterior { get; set; }
    }
}
