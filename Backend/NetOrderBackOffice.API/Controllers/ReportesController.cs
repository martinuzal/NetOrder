using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using OfficeOpenXml;
using OfficeOpenXml.Style;
using System.Drawing;

namespace NetOrderBackOffice.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportesController : ControllerBase
{
    private readonly NetOrderDbContext _context;
    private readonly ILogger<ReportesController> _logger;

    public ReportesController(NetOrderDbContext context, ILogger<ReportesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Gets sales report data based on filters
    /// Data source: SP_ReporteVentas
    /// </summary>
    [HttpGet("ventas")]
    public async Task<ActionResult<List<ReporteVentasDto>>> GetReporteVentas(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string groupBy = "cliente")
    {
        try
        {
            _logger.LogInformation("Getting sales report: FechaDesde={FechaDesde}, FechaHasta={FechaHasta}, GroupBy={GroupBy}",
                fechaDesde, fechaHasta, groupBy);

            // Validate groupBy parameter
            var validGroupBy = new[] { "cliente", "vendedor", "periodo" };
            if (!validGroupBy.Contains(groupBy.ToLower()))
            {
                return BadRequest(new { message = "GroupBy debe ser 'cliente', 'vendedor' o 'periodo'" });
            }

            // If no dates provided, use last 3 months
            if (!fechaDesde.HasValue)
            {
                fechaDesde = DateTime.Now.AddMonths(-3);
            }

            if (!fechaHasta.HasValue)
            {
                fechaHasta = DateTime.Now;
            }

            // Validate date range
            if (fechaDesde > fechaHasta)
            {
                return BadRequest(new { message = "La fecha desde no puede ser mayor a la fecha hasta" });
            }

            // Execute stored procedure
            var sql = "EXEC SP_ReporteVentas @FechaDesde = {0}, @FechaHasta = {1}, @GroupBy = {2}";

            var resultados = await _context.Database
                .SqlQueryRaw<ReporteVentasDto>(sql, fechaDesde, fechaHasta, groupBy)
                .ToListAsync();

            _logger.LogInformation("Sales report generated successfully. Total rows: {Count}", resultados.Count);

            return Ok(resultados);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating sales report");
            return StatusCode(500, new { message = "Error al generar el reporte de ventas", error = ex.Message });
        }
    }

    /// <summary>
    /// Gets collections report data based on filters
    /// Data source: SP_ReporteCobranzas (to be implemented)
    /// </summary>
    [HttpGet("cobranzas")]
    public async Task<ActionResult> GetReporteCobranzas(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string groupBy = "cliente")
    {
        return Ok(new { message = "Reporte de cobranzas en desarrollo" });
    }

    /// <summary>
    /// Gets sales report by period (daily data)
    /// </summary>
    [HttpGet("ventas-periodo")]
    public async Task<ActionResult> GetReporteVentasPeriodo(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string? codVendedor = null)
    {
        try
        {
            if (!fechaDesde.HasValue) fechaDesde = DateTime.Now.AddDays(-30);
            if (!fechaHasta.HasValue) fechaHasta = DateTime.Now;

            var query = from p in _context.Pedidos
                        where p.Dates >= fechaDesde && p.Dates <= fechaHasta
                              && p.Status == false
                              && (codVendedor == null || p.CodVendedor == codVendedor)
                        join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido }
                        where pd.Status == false && p.Dates.HasValue
                        group new { p, pd } by p.Dates.Value.Date into g
                        select new
                        {
                            Fecha = g.Key,
                            TotalVentas = g.Sum(x => (x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0)),
                            Pedidos = g.Select(x => new { x.p.UserID, x.p.CodPedido }).ToList(),
                            Clientes = g.Select(x => x.p.CodCliente).ToList()
                        };

            var resultadosParciales = await query.ToListAsync();

            var datos = resultadosParciales.Select(r => new
            {
                r.Fecha,
                r.TotalVentas,
                CantidadPedidos = r.Pedidos.Distinct().Count(),
                TicketPromedio = r.Pedidos.Distinct().Count() > 0 ? r.TotalVentas / r.Pedidos.Distinct().Count() : 0,
                ClientesUnicos = r.Clientes.Distinct().Count()
            }).ToList();

            return Ok(datos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating sales period report");
            return StatusCode(500, new { message = "Error al generar el reporte", error = ex.Message });
        }
    }

    /// <summary>
    /// Gets top clients by sales volume
    /// </summary>
    [HttpGet("top-clientes")]
    public async Task<ActionResult> GetTopClientes(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string? codVendedor = null,
        [FromQuery] int limit = 50)
    {
        try
        {
            if (!fechaDesde.HasValue) fechaDesde = DateTime.Now.AddMonths(-3);
            if (!fechaHasta.HasValue) fechaHasta = DateTime.Now;

            var query = from p in _context.Pedidos
                        where p.Dates >= fechaDesde && p.Dates <= fechaHasta
                              && p.Status == false
                              && (codVendedor == null || p.CodVendedor == codVendedor)
                        join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido }
                        join c in _context.Clientes on p.CodCliente equals c.CodCliente
                        join v in _context.Vendedores on p.CodVendedor equals v.CodVendedor into vendedores
                        from v in vendedores.DefaultIfEmpty()
                        where pd.Status == false
                        group new { p, pd, c, v } by new { p.CodCliente, c.Nombre, VendedorNombre = v != null ? v.Nombre : null } into g
                        select new
                        {
                            CodCliente = g.Key.CodCliente,
                            NombreCliente = g.Key.Nombre,
                            TotalCompras = g.Sum(x => (x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0)),
                            Pedidos = g.Select(x => new { x.p.UserID, x.p.CodPedido }).ToList(),
                            UltimaCompra = g.Max(x => x.p.Dates),
                            Vendedor = g.Key.VendedorNombre
                        };

            var resultadosParciales = await query.OrderByDescending(x => x.TotalCompras).Take(limit).ToListAsync();

            var resultados = resultadosParciales.Select(x => new
            {
                x.CodCliente,
                x.NombreCliente,
                x.TotalCompras,
                CantidadPedidos = x.Pedidos.Distinct().Count(),
                x.UltimaCompra,
                x.Vendedor
            }).ToList();

            return Ok(resultados);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating top clients report");
            return StatusCode(500, new { message = "Error al generar el reporte", error = ex.Message });
        }
    }

    /// <summary>
    /// Gets inactive clients (no purchases in last N days)
    /// </summary>
    [HttpGet("clientes-inactivos")]
    public async Task<ActionResult> GetClientesInactivos(
        [FromQuery] int diasInactivo = 90,
        [FromQuery] string? zona = null,
        [FromQuery] string? codVendedor = null)
    {
        try
        {
            var fechaCorte = DateTime.Now.AddDays(-diasInactivo);

            // Get clients with their last purchase date
            var clientesConPedidos = from c in _context.Clientes
                                     join p in _context.Pedidos on c.CodCliente equals p.CodCliente into pedidos
                                     from p in pedidos.DefaultIfEmpty()
                                     join v in _context.Vendedores on c.CodVendedor equals v.CodVendedor into vendedores
                                     from v in vendedores.DefaultIfEmpty()
                                     where (c.Status == false || c.Status == null)
                                           && (zona == null || c.Generico1 == zona)
                                           && (codVendedor == null || c.CodVendedor == codVendedor)
                                     group new { p, c, v } by new { c.CodCliente, c.Nombre, VendedorNombre = v != null ? v.Nombre : null } into g
                                     select new
                                     {
                                         CodCliente = g.Key.CodCliente,
                                         NombreCliente = g.Key.Nombre,
                                         UltimaCompra = g.Max(x => x.p != null ? x.p.Dates : (DateTime?)null),
                                         Vendedor = g.Key.VendedorNombre
                                     };

            var clientes = await clientesConPedidos.ToListAsync();

            var resultados = clientes
                .Where(c => c.UltimaCompra == null || c.UltimaCompra < fechaCorte)
                .Select(c => new
                {
                    c.CodCliente,
                    c.NombreCliente,
                    UltimaCompra = c.UltimaCompra?.ToString("yyyy-MM-dd") ?? "Nunca",
                    DiasInactivo = c.UltimaCompra.HasValue ? (int)(DateTime.Now - c.UltimaCompra.Value).TotalDays : -1,
                    TotalHistorico = 0, // Podríamos calcularlo pero sería costoso
                    c.Vendedor
                })
                .OrderByDescending(c => c.DiasInactivo)
                .ToList();

            return Ok(resultados);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating inactive clients report");
            return StatusCode(500, new { message = "Error al generar el reporte", error = ex.Message });
        }
    }

    /// <summary>
    /// Gets most sold products
    /// </summary>
    [HttpGet("productos-vendidos")]
    public async Task<ActionResult> GetProductosVendidos(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] int limit = 50)
    {
        try
        {
            if (!fechaDesde.HasValue) fechaDesde = DateTime.Now.AddMonths(-3);
            if (!fechaHasta.HasValue) fechaHasta = DateTime.Now;

            var query = from pd in _context.PedidoDetalles
                        join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                        join prod in _context.Productos on pd.CodProducto equals prod.CodProducto
                        where p.Dates >= fechaDesde && p.Dates <= fechaHasta
                              && p.Status == false
                              && pd.Status == false
                        group new { pd, prod } by new { pd.CodProducto, prod.Descripcion } into g
                        select new
                        {
                            CodProducto = g.Key.CodProducto,
                            Descripcion = g.Key.Descripcion,
                            CantidadVendida = g.Sum(x => x.pd.Cantidad ?? 0),
                            TotalVentas = g.Sum(x => (x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0)),
                            PrecioPromedio = g.Average(x => x.pd.PrecioVenta ?? 0),
                            Margen = 0 // Requeriría costo del producto
                        };

            var resultados = await query.OrderByDescending(x => x.CantidadVendida).Take(limit).ToListAsync();

            return Ok(resultados);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating products report");
            return StatusCode(500, new { message = "Error al generar el reporte", error = ex.Message });
        }
    }

    /// <summary>
    /// Gets sales analysis by seller
    /// </summary>
    [HttpGet("analisis-vendedores")]
    public async Task<ActionResult> GetAnalisisVendedores(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string? codVendedor = null)
    {
        try
        {
            if (!fechaDesde.HasValue) fechaDesde = DateTime.Now.AddMonths(-3);
            if (!fechaHasta.HasValue) fechaHasta = DateTime.Now;

            var ventasQuery = from p in _context.Pedidos
                              where p.Dates >= fechaDesde && p.Dates <= fechaHasta
                                    && p.Status == false
                                    && (codVendedor == null || p.CodVendedor == codVendedor)
                              join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido }
                              join v in _context.Vendedores on p.CodVendedor equals v.CodVendedor
                              where pd.Status == false
                              group new { p, pd, v } by new { p.CodVendedor, v.Nombre } into g
                              select new
                              {
                                  CodVendedor = g.Key.CodVendedor,
                                  NombreVendedor = g.Key.Nombre,
                                  TotalVentas = g.Sum(x => (x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0)),
                                  Pedidos = g.Select(x => new { x.p.UserID, x.p.CodPedido }).ToList(),
                                  Clientes = g.Select(x => x.p.CodCliente).ToList()
                              };

            var ventasParciales = await ventasQuery.ToListAsync();

            var ventas = ventasParciales.Select(v => new
            {
                v.CodVendedor,
                v.NombreVendedor,
                v.TotalVentas,
                CantidadPedidos = v.Pedidos.Distinct().Count(),
                ClientesActivos = v.Clientes.Distinct().Count()
            }).ToList();

            // Get visits count (if available)
            var visitasQuery = from v in _context.Visitas
                               where v.FechaHora >= fechaDesde && v.FechaHora <= fechaHasta
                                     && v.Status == false
                                     && (codVendedor == null || v.CodVendedor == codVendedor)
                               group v by v.CodVendedor into g
                               select new
                               {
                                   CodVendedor = g.Key,
                                   CantidadVisitas = g.Count()
                               };

            var visitas = await visitasQuery.ToListAsync();

            var resultados = (from venta in ventas
                              join visita in visitas on venta.CodVendedor equals visita.CodVendedor into visitasGroup
                              from visita in visitasGroup.DefaultIfEmpty()
                              select new
                              {
                                  venta.CodVendedor,
                                  venta.NombreVendedor,
                                  venta.TotalVentas,
                                  venta.CantidadPedidos,
                                  CantidadVisitas = visita != null ? visita.CantidadVisitas : 0,
                                  Efectividad = visita != null && visita.CantidadVisitas > 0
                                      ? (int)((double)venta.CantidadPedidos / visita.CantidadVisitas * 100)
                                      : 0,
                                  venta.ClientesActivos
                              }).ToList();

            return Ok(resultados);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating sellers analysis report");
            return StatusCode(500, new { message = "Error al generar el reporte", error = ex.Message });
        }
    }

    /// <summary>
    /// Gets visits report data based on filters
    /// Data source: SP_ReporteVisitas
    /// </summary>
    [HttpGet("visitas")]
    public async Task<ActionResult<List<ReporteVisitasDto>>> GetReporteVisitas(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string groupBy = "vendedor")
    {
        try
        {
            _logger.LogInformation("Getting visits report: FechaDesde={FechaDesde}, FechaHasta={FechaHasta}, GroupBy={GroupBy}",
                fechaDesde, fechaHasta, groupBy);

            // Validate groupBy parameter
            var validGroupBy = new[] { "vendedor", "cliente", "periodo" };
            if (!validGroupBy.Contains(groupBy.ToLower()))
            {
                return BadRequest(new { message = "GroupBy debe ser 'vendedor', 'cliente' o 'periodo'" });
            }

            // If no dates provided, use last 3 months
            if (!fechaDesde.HasValue)
            {
                fechaDesde = DateTime.Now.AddMonths(-3);
            }

            if (!fechaHasta.HasValue)
            {
                fechaHasta = DateTime.Now;
            }

            // Validate date range
            if (fechaDesde > fechaHasta)
            {
                return BadRequest(new { message = "La fecha desde no puede ser mayor a la fecha hasta" });
            }

            // Execute stored procedure
            var sql = "EXEC SP_ReporteVisitas @FechaDesde = {0}, @FechaHasta = {1}, @GroupBy = {2}";

            var resultados = await _context.Database
                .SqlQueryRaw<ReporteVisitasDto>(sql, fechaDesde, fechaHasta, groupBy)
                .ToListAsync();

            _logger.LogInformation("Visits report generated successfully. Total rows: {Count}", resultados.Count);

            return Ok(resultados);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating visits report");
            return StatusCode(500, new { message = "Error al generar el reporte de visitas", error = ex.Message });
        }
    }

    /// <summary>
    /// Exports sales report to Excel
    /// </summary>
    [HttpGet("ventas/export")]
    public async Task<IActionResult> ExportReporteVentas(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string groupBy = "cliente")
    {
        try
        {
            // Get report data
            if (!fechaDesde.HasValue) fechaDesde = DateTime.Now.AddMonths(-3);
            if (!fechaHasta.HasValue) fechaHasta = DateTime.Now;

            var sql = "EXEC SP_ReporteVentas @FechaDesde = {0}, @FechaHasta = {1}, @GroupBy = {2}";
            var resultados = await _context.Database
                .SqlQueryRaw<ReporteVentasDto>(sql, fechaDesde, fechaHasta, groupBy)
                .ToListAsync();

            // Create Excel file
            using var package = new ExcelPackage();
            var worksheet = package.Workbook.Worksheets.Add("Reporte de Ventas");

            // Add title
            worksheet.Cells["A1"].Value = "Reporte de Ventas";
            worksheet.Cells["A1:E1"].Merge = true;
            worksheet.Cells["A1"].Style.Font.Size = 16;
            worksheet.Cells["A1"].Style.Font.Bold = true;
            worksheet.Cells["A1"].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

            // Add date range
            worksheet.Cells["A2"].Value = $"Período: {fechaDesde:dd/MM/yyyy} - {fechaHasta:dd/MM/yyyy}";
            worksheet.Cells["A2:E2"].Merge = true;
            worksheet.Cells["A2"].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

            // Add headers
            int row = 4;
            if (groupBy == "cliente")
            {
                worksheet.Cells[row, 1].Value = "Código Cliente";
                worksheet.Cells[row, 2].Value = "Cliente";
                worksheet.Cells[row, 3].Value = "Total Ventas";
                worksheet.Cells[row, 4].Value = "Cantidad Pedidos";
                worksheet.Cells[row, 5].Value = "Ticket Promedio";
            }
            else if (groupBy == "vendedor")
            {
                worksheet.Cells[row, 1].Value = "Código Vendedor";
                worksheet.Cells[row, 2].Value = "Vendedor";
                worksheet.Cells[row, 3].Value = "Total Ventas";
                worksheet.Cells[row, 4].Value = "Cantidad Pedidos";
                worksheet.Cells[row, 5].Value = "Ticket Promedio";
            }
            else
            {
                worksheet.Cells[row, 1].Value = "Período";
                worksheet.Cells[row, 2].Value = "Total Ventas";
                worksheet.Cells[row, 3].Value = "Cantidad Pedidos";
                worksheet.Cells[row, 4].Value = "Ticket Promedio";
            }

            // Style headers
            using (var range = worksheet.Cells[row, 1, row, groupBy == "periodo" ? 4 : 5])
            {
                range.Style.Font.Bold = true;
                range.Style.Fill.PatternType = ExcelFillStyle.Solid;
                range.Style.Fill.BackgroundColor.SetColor(Color.FromArgb(79, 70, 229));
                range.Style.Font.Color.SetColor(Color.White);
            }

            // Add data
            row++;
            foreach (var item in resultados)
            {
                if (groupBy == "cliente")
                {
                    worksheet.Cells[row, 1].Value = item.CodCliente;
                    worksheet.Cells[row, 2].Value = item.NombreCliente;
                    worksheet.Cells[row, 3].Value = item.TotalVentas;
                    worksheet.Cells[row, 4].Value = item.CantidadPedidos;
                    worksheet.Cells[row, 5].Value = item.TicketPromedio;
                }
                else if (groupBy == "vendedor")
                {
                    worksheet.Cells[row, 1].Value = item.CodVendedor;
                    worksheet.Cells[row, 2].Value = item.NombreVendedor;
                    worksheet.Cells[row, 3].Value = item.TotalVentas;
                    worksheet.Cells[row, 4].Value = item.CantidadPedidos;
                    worksheet.Cells[row, 5].Value = item.TicketPromedio;
                }
                else
                {
                    worksheet.Cells[row, 1].Value = item.Periodo;
                    worksheet.Cells[row, 2].Value = item.TotalVentas;
                    worksheet.Cells[row, 3].Value = item.CantidadPedidos;
                    worksheet.Cells[row, 4].Value = item.TicketPromedio;
                }
                row++;
            }

            // Format currency columns
            if (groupBy == "periodo")
            {
                worksheet.Cells[5, 2, row - 1, 2].Style.Numberformat.Format = "$#,##0.00";
                worksheet.Cells[5, 4, row - 1, 4].Style.Numberformat.Format = "$#,##0.00";
            }
            else
            {
                worksheet.Cells[5, 3, row - 1, 3].Style.Numberformat.Format = "$#,##0.00";
                worksheet.Cells[5, 5, row - 1, 5].Style.Numberformat.Format = "$#,##0.00";
            }

            // Auto-fit columns
            worksheet.Cells.AutoFitColumns();

            // Return file
            var stream = new MemoryStream(package.GetAsByteArray());
            var fileName = $"Reporte_Ventas_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx";
            return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error exporting sales report");
            return StatusCode(500, new { message = "Error al exportar el reporte", error = ex.Message });
        }
    }

    /// <summary>
    /// Exports visits report to Excel
    /// </summary>
    [HttpGet("visitas/export")]
    public async Task<IActionResult> ExportReporteVisitas(
        [FromQuery] DateTime? fechaDesde,
        [FromQuery] DateTime? fechaHasta,
        [FromQuery] string groupBy = "vendedor")
    {
        try
        {
            // Get report data
            if (!fechaDesde.HasValue) fechaDesde = DateTime.Now.AddMonths(-3);
            if (!fechaHasta.HasValue) fechaHasta = DateTime.Now;

            var sql = "EXEC SP_ReporteVisitas @FechaDesde = {0}, @FechaHasta = {1}, @GroupBy = {2}";
            var resultados = await _context.Database
                .SqlQueryRaw<ReporteVisitasDto>(sql, fechaDesde, fechaHasta, groupBy)
                .ToListAsync();

            // Create Excel file
            using var package = new ExcelPackage();
            var worksheet = package.Workbook.Worksheets.Add("Reporte de Visitas");

            // Add title
            worksheet.Cells["A1"].Value = "Reporte de Visitas";
            worksheet.Cells["A1:H1"].Merge = true;
            worksheet.Cells["A1"].Style.Font.Size = 16;
            worksheet.Cells["A1"].Style.Font.Bold = true;
            worksheet.Cells["A1"].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

            // Add date range
            worksheet.Cells["A2"].Value = $"Período: {fechaDesde:dd/MM/yyyy} - {fechaHasta:dd/MM/yyyy}";
            worksheet.Cells["A2:H2"].Merge = true;
            worksheet.Cells["A2"].Style.HorizontalAlignment = ExcelHorizontalAlignment.Center;

            // Add headers
            int row = 4;
            int col = 1;

            if (groupBy == "vendedor")
            {
                worksheet.Cells[row, col++].Value = "Código Vendedor";
                worksheet.Cells[row, col++].Value = "Vendedor";
            }
            else if (groupBy == "cliente")
            {
                worksheet.Cells[row, col++].Value = "Código Cliente";
                worksheet.Cells[row, col++].Value = "Cliente";
            }
            else
            {
                worksheet.Cells[row, col++].Value = "Período";
            }

            worksheet.Cells[row, col++].Value = "Total Visitas";
            worksheet.Cells[row, col++].Value = "Con Pedido";
            worksheet.Cells[row, col++].Value = "Con Cobranza";
            worksheet.Cells[row, col++].Value = "Importe Pedidos";
            worksheet.Cells[row, col++].Value = "Importe Cobrado";
            worksheet.Cells[row, col++].Value = "% Efectividad";

            // Style headers
            using (var range = worksheet.Cells[row, 1, row, col - 1])
            {
                range.Style.Font.Bold = true;
                range.Style.Fill.PatternType = ExcelFillStyle.Solid;
                range.Style.Fill.BackgroundColor.SetColor(Color.FromArgb(79, 70, 229));
                range.Style.Font.Color.SetColor(Color.White);
            }

            // Add data
            row++;
            foreach (var item in resultados)
            {
                col = 1;

                if (groupBy == "vendedor")
                {
                    worksheet.Cells[row, col++].Value = item.CodVendedor;
                    worksheet.Cells[row, col++].Value = item.NombreVendedor;
                }
                else if (groupBy == "cliente")
                {
                    worksheet.Cells[row, col++].Value = item.CodCliente;
                    worksheet.Cells[row, col++].Value = item.NombreCliente;
                }
                else
                {
                    worksheet.Cells[row, col++].Value = item.Periodo;
                }

                worksheet.Cells[row, col++].Value = item.TotalVisitas;
                worksheet.Cells[row, col++].Value = item.VisitasConPedido;
                worksheet.Cells[row, col++].Value = item.VisitasConCobranza;
                worksheet.Cells[row, col++].Value = item.ImporteTotalPedidos;
                worksheet.Cells[row, col++].Value = item.ImporteTotalCobrado;
                worksheet.Cells[row, col++].Value = item.PorcentajeEfectividad;

                row++;
            }

            // Format columns
            int startCol = groupBy == "periodo" ? 4 : 5;
            worksheet.Cells[5, startCol, row - 1, startCol].Style.Numberformat.Format = "$#,##0.00"; // Importe Pedidos
            worksheet.Cells[5, startCol + 1, row - 1, startCol + 1].Style.Numberformat.Format = "$#,##0.00"; // Importe Cobrado
            worksheet.Cells[5, startCol + 2, row - 1, startCol + 2].Style.Numberformat.Format = "0.0\"%\""; // Percentage

            // Auto-fit columns
            worksheet.Cells.AutoFitColumns();

            // Return file
            var stream = new MemoryStream(package.GetAsByteArray());
            var fileName = $"Reporte_Visitas_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx";
            return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error exporting visits report");
            return StatusCode(500, new { message = "Error al exportar el reporte", error = ex.Message });
        }
    }
}
