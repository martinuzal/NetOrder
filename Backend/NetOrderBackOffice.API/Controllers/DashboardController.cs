using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using System.Globalization;

namespace NetOrderBackOffice.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly NetOrderDbContext _context;

    public DashboardController(NetOrderDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<DashboardDataDto>> GetDashboardData([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        // Default to last 24 month if no dates provided
        var end = endDate ?? DateTime.Now;
        var start = startDate ?? end.AddMonths(-24);

        var result = new DashboardDataDto
        {
            Stats = await GetDashboardStats(start, end),
            SalesByMonth = await GetSalesByMonth(start, end),
            SalesByVendor = await GetSalesByVendor(start, end),
            TopProducts = await GetTopProducts(start, end),
            TopClientesDeuda = await GetTopClientesDeuda(),
            TopClientesVenta = await GetTopClientesVenta(start, end)
        };

        return Ok(result);
    }

    private async Task<DashboardStatsDto> GetDashboardStats(DateTime startDate, DateTime endDate)
    {
        // Get total orders
        var pedidos = await _context.Pedidos
            .Where(p => p.Dates >= startDate && p.Dates <= endDate && (p.Status == null || p.Status == false))
            .Select(p => new { p.UserID, p.CodPedido })
            .ToListAsync();

        // Get pedido detalles with join
        var totalSales = await (from p in _context.Pedidos
                               join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido }
                               where p.Dates >= startDate && p.Dates <= endDate
                                   && (p.Status == null || p.Status == false)
                                   && (pd.Status == null || pd.Status == false)
                               select (pd.Cantidad ?? 0) * (decimal)(pd.PrecioVenta ?? 0))
                              .SumAsync();

        // Get total visits
        var totalVisits = await _context.Visitas
            .Where(v => v.Dates >= startDate && v.Dates <= endDate && (v.Status == null || v.Status == false))
            .CountAsync();

        // Get total collections
        var totalCollections = await _context.Cobranzas
            .Where(c => c.Dates >= startDate && c.Dates <= endDate && (c.Status == null || c.Status == false))
            .SumAsync(c => (decimal)(c.CobradoEfectivo + c.CobradoCheque + c.CobradoChequeDiferido + c.CobradoOtros));

        // Get total returns
        var totalReturns = await _context.Devoluciones
            .Where(d => d.Dates >= startDate && d.Dates <= endDate && (d.Status == null || d.Status == false))
            .CountAsync();

        var totalOrders = pedidos.Count;
        var averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
        var conversionRate = totalVisits > 0 ? ((decimal)totalOrders / totalVisits) * 100 : 0;

        return new DashboardStatsDto
        {
            TotalSalesAmount = totalSales,
            TotalOrders = totalOrders,
            TotalVisits = totalVisits,
            TotalCollections = totalCollections,
            TotalReturns = totalReturns,
            AverageOrderValue = averageOrderValue,
            ConversionRate = conversionRate
        };
    }

    private async Task<List<SalesByMonthDto>> GetSalesByMonth(DateTime startDate, DateTime endDate)
    {
        // Get all sales data
        var salesData = await (from p in _context.Pedidos
                              join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido }
                              where p.Dates.HasValue
                                  && p.Dates >= startDate
                                  && p.Dates <= endDate
                                  && (p.Status == null || p.Status == false)
                                  && (pd.Status == null || pd.Status == false)
                              select new
                              {
                                  Year = p.Dates.Value.Year,
                                  Month = p.Dates.Value.Month,
                                  UserID = p.UserID,
                                  CodPedido = p.CodPedido,
                                  Amount = (pd.Cantidad ?? 0) * (decimal)(pd.PrecioVenta ?? 0)
                              })
                             .ToListAsync();

        // Group in memory
        var salesByMonth = salesData
            .GroupBy(x => new { x.Year, x.Month })
            .Select(g => new SalesByMonthDto
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                MonthName = CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(g.Key.Month),
                TotalAmount = g.Sum(x => x.Amount),
                TotalOrders = g.Select(x => new { x.UserID, x.CodPedido }).Distinct().Count()
            })
            .OrderBy(s => s.Year)
            .ThenBy(s => s.Month)
            .ToList();

        return salesByMonth;
    }

    private async Task<List<SalesByVendorDto>> GetSalesByVendor(DateTime startDate, DateTime endDate)
    {
        // Get all sales data by vendor - simplified to avoid EF translation issues
        var salesData = await _context.Pedidos
            .Where(p => p.Dates >= startDate
                && p.Dates <= endDate
                && (p.Status == null || p.Status == false)
                && !string.IsNullOrEmpty(p.CodVendedor))
            .Join(_context.PedidoDetalles,
                p => new { p.UserID, p.CodPedido },
                pd => new { pd.UserID, pd.CodPedido },
                (p, pd) => new
                {
                    CodVendedor = p.CodVendedor!,
                    UserID = p.UserID,
                    CodPedido = p.CodPedido,
                    Amount = (pd.Cantidad ?? 0) * (decimal)(pd.PrecioVenta ?? 0),
                    PdStatus = pd.Status
                })
            .Where(x => x.PdStatus == null || x.PdStatus == false)
            .ToListAsync();

        // Group in memory and take top 10
        var salesByVendor = salesData
            .GroupBy(x => x.CodVendedor)
            .Select(g => new
            {
                CodVendedor = g.Key,
                TotalAmount = g.Sum(x => x.Amount),
                TotalOrders = g.Select(x => new { x.UserID, x.CodPedido }).Distinct().Count()
            })
            .OrderByDescending(s => s.TotalAmount)
            .Take(10)
            .ToList();

        // Get vendedor names
        var codVendedores = salesByVendor.Select(s => s.CodVendedor).ToList();
        var vendedores = await _context.Vendedores.ToListAsync();
        var vendedoresDict = vendedores.ToDictionary(v => v.CodVendedor, v => v.Nombre ?? v.CodVendedor);

        var result = salesByVendor.Select(s => new SalesByVendorDto
        {
            CodVendedor = s.CodVendedor,
            NombreVendedor = vendedoresDict.ContainsKey(s.CodVendedor) ? vendedoresDict[s.CodVendedor] : s.CodVendedor,
            TotalAmount = s.TotalAmount,
            TotalOrders = s.TotalOrders
        }).ToList();

        return result;
    }

    private async Task<List<TopProductsDto>> GetTopProducts(DateTime startDate, DateTime endDate)
    {
        // Get all product sales data - simplified
        var salesData = await _context.Pedidos
            .Where(p => p.Dates >= startDate
                && p.Dates <= endDate
                && (p.Status == null || p.Status == false))
            .Join(_context.PedidoDetalles,
                p => new { p.UserID, p.CodPedido },
                pd => new { pd.UserID, pd.CodPedido },
                (p, pd) => new
                {
                    CodProducto = pd.CodProducto,
                    Cantidad = pd.Cantidad ?? 0,
                    PrecioVenta = pd.PrecioVenta ?? 0,
                    PdStatus = pd.Status
                })
            .Where(x => x.PdStatus == null || x.PdStatus == false)
            .ToListAsync();

        // Group and aggregate in memory
        var topProducts = salesData
            .GroupBy(x => x.CodProducto)
            .Select(g => new
            {
                CodProducto = g.Key,
                TotalQuantity = g.Sum(x => x.Cantidad),
                TotalAmount = g.Sum(x => x.Cantidad * (decimal)x.PrecioVenta)
            })
            .OrderByDescending(p => p.TotalAmount)
            .Take(10)
            .ToList();

        // Get product descriptions
        var productos = await _context.Productos.ToListAsync();
        var productosDict = productos.ToDictionary(p => p.CodProducto, p => p.Descripcion ?? p.CodProducto);

        var result = topProducts.Select(p => new TopProductsDto
        {
            CodProducto = p.CodProducto,
            Descripcion = productosDict.ContainsKey(p.CodProducto) ? productosDict[p.CodProducto] : p.CodProducto,
            TotalQuantity = p.TotalQuantity,
            TotalAmount = p.TotalAmount
        }).ToList();

        return result;
    }

    private async Task<List<TopClientesDeudaDto>> GetTopClientesDeuda()
    {
        // Use the same stored procedure as the cuenta corriente module
        var sql = "EXEC SP_GetClientesConDeuda @PageNumber = {0}, @PageSize = {1}";

        var resultados = await _context.Database
            .SqlQueryRaw<ClienteConDeudaResult>(sql, 1, 10)
            .ToListAsync();

        if (!resultados.Any())
        {
            return new List<TopClientesDeudaDto>();
        }

        var result = resultados.Select(r => new TopClientesDeudaDto
        {
            CodCliente = r.CodCliente,
            NombreCliente = r.Nombre ?? r.CodCliente,
            DeudaTotal = (decimal)r.TotalDeuda,
            DiasVencimiento = r.DiasPromedioVencido
        }).ToList();

        return result;
    }

    // Helper class for SP result mapping
    public class ClienteConDeudaResult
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
        public int TotalCount { get; set; }
    }

    private async Task<List<TopClientesVentaDto>> GetTopClientesVenta(DateTime startDate, DateTime endDate)
    {
        // Use stored procedure to get clients with highest sales
        var sql = "EXEC SP_GetClientesMayorVenta @PageNumber = {0}, @PageSize = {1}, @FechaDesde = {2}, @FechaHasta = {3}";

        var resultados = await _context.Database
            .SqlQueryRaw<ClientesMayorVentaResult>(sql, 1, 10, startDate, endDate)
            .ToListAsync();

        if (!resultados.Any())
        {
            return new List<TopClientesVentaDto>();
        }

        var result = resultados.Select(r => new TopClientesVentaDto
        {
            CodCliente = r.CodCliente,
            NombreCliente = r.Nombre ?? r.CodCliente,
            TotalVentas = (decimal)r.TotalVentas,
            CantidadPedidos = r.CantidadPedidos
        }).ToList();

        return result;
    }

    // Helper class for SP result mapping
    public class ClientesMayorVentaResult
    {
        public string CodCliente { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? Telefono { get; set; }
        public string? Mail { get; set; }
        public string? CalleNum { get; set; }
        public bool? Status { get; set; }
        public double TotalVentas { get; set; }
        public int CantidadPedidos { get; set; }
        public double TicketPromedio { get; set; }
        public int TotalCount { get; set; }
    }
}
