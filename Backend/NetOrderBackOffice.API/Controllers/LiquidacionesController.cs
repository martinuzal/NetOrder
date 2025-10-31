using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LiquidacionesController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<LiquidacionesController> _logger;

        public LiquidacionesController(NetOrderDbContext context, ILogger<LiquidacionesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Filtra liquidaciones con paginación
        /// </summary>
        [HttpPost("filter")]
        public async Task<ActionResult<LiquidacionFilterResponse>> Filter([FromBody] LiquidacionFilterDto filter)
        {
            try
            {
                var query = _context.Rendiciones
                    .Include(r => r.Vendedor)
                    .Where(r => !r.Status);

                // Apply filters
                if (filter.FechaDesde.HasValue)
                    query = query.Where(r => r.Dates >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(r => r.Dates <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(r => r.CodVendedor == filter.CodVendedor);

                if (filter.Exported.HasValue)
                    query = query.Where(r => r.Exported == filter.Exported.Value);

                // Calculate statistics
                var totalCount = await query.CountAsync();
                var montoTotal = await query.SumAsync(r => r.TotalValores);
                var liquidacionesExportadas = await query.CountAsync(r => r.Exported);
                var liquidacionesPendientes = await query.CountAsync(r => !r.Exported);

                // Get paginated results
                var liquidaciones = await query
                    .OrderByDescending(r => r.Dates)
                    .Skip((filter.PageNumber - 1) * filter.PageSize)
                    .Take(filter.PageSize)
                    .Select(r => new LiquidacionDto
                    {
                        CodRendicion = r.CodRendicion,
                        CodInstalacion = r.CodInstalacion,
                        CodVendedor = r.CodVendedor,
                        NombreVendedor = r.Vendedor != null ? r.Vendedor.Nombre : null,
                        FechaRendicion = r.Dates,
                        TotalValores = r.TotalValores,
                        CantRecibos = r.CantRecibos,
                        Exported = r.Exported,
                        ImporteEfectivo = 0,  // Por ahora en 0, luego calcularemos desde rendicion_Valor
                        ImporteCheque = 0,
                        ImporteTransferencia = 0
                    })
                    .ToListAsync();

                var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

                return Ok(new LiquidacionFilterResponse
                {
                    Data = liquidaciones,
                    TotalCount = totalCount,
                    TotalPages = totalPages,
                    Stats = new LiquidacionStatsDto
                    {
                        TotalLiquidaciones = totalCount,
                        MontoTotal = montoTotal,
                        MontoEfectivo = 0,  // Por ahora en 0
                        MontoCheques = 0,
                        MontoTransferencias = 0,
                        LiquidacionesExportadas = liquidacionesExportadas,
                        LiquidacionesPendientes = liquidacionesPendientes
                    }
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al filtrar liquidaciones");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene el detalle de una liquidación específica
        /// </summary>
        [HttpGet("{codRendicion}")]
        public async Task<ActionResult<LiquidacionDetalleDto>> GetDetalle(int codRendicion)
        {
            try
            {
                var rendicion = await _context.Rendiciones
                    .Include(r => r.Vendedor)
                    .FirstOrDefaultAsync(r => r.CodRendicion == codRendicion && !r.Status);

                if (rendicion == null)
                    return NotFound("Liquidación no encontrada");

                // Query para obtener recibos con sus detalles
                var recibosQuery = from rr in _context.RendicionRecibos
                                   join r in _context.Recibos on new { rr.CodInstalacion, rr.CodRecibo } equals new { r.CodInstalacion, r.CodRecibo }
                                   where rr.CodRendicion == codRendicion && (rr.Status == null || rr.Status == "0")
                                   select new RendicionReciboDto
                                   {
                                       NroRecibo = r.CodRecibo,
                                       Importe = r.TotalValor,
                                       Fecha = r.Dates
                                   };

                var recibos = await recibosQuery.ToListAsync();

                // Query para obtener valores (montos por forma de pago)
                var valoresQuery = from rv in _context.RendicionValores
                                   where rv.CodRendicion == codRendicion && (rv.Status == null || rv.Status == "0")
                                   select new RendicionValorDto
                                   {
                                       Item = rv.CodDetalle,
                                       CodFormaPago = rv.CodRecibo.ToString(),  // Por ahora usamos codRecibo como referencia
                                       Importe = rv.Rendido,
                                       Fecha = null  // No hay fecha en la tabla Rendicion_Valor
                                   };

                var valores = await valoresQuery.ToListAsync();

                var detalle = new LiquidacionDetalleDto
                {
                    CodRendicion = rendicion.CodRendicion,
                    CodInstalacion = rendicion.CodInstalacion,
                    CodVendedor = rendicion.CodVendedor,
                    NombreVendedor = rendicion.Vendedor?.Nombre,
                    FechaRendicion = rendicion.Dates,
                    TotalValores = rendicion.TotalValores,
                    CantRecibos = rendicion.CantRecibos,
                    Exported = rendicion.Exported,
                    Valores = valores,
                    Recibos = recibos
                };

                return Ok(detalle);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener detalle de liquidación");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Exporta liquidaciones a Excel
        /// </summary>
        [HttpPost("export-excel")]
        public async Task<IActionResult> ExportToExcel([FromBody] LiquidacionFilterDto filter)
        {
            try
            {
                var query = _context.Rendiciones
                    .Include(r => r.Vendedor)
                    .Where(r => !r.Status);

                // Apply filters
                if (filter.FechaDesde.HasValue)
                    query = query.Where(r => r.Dates >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(r => r.Dates <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(r => r.CodVendedor == filter.CodVendedor);

                if (filter.Exported.HasValue)
                    query = query.Where(r => r.Exported == filter.Exported.Value);

                var liquidacionesData = await query
                    .OrderByDescending(r => r.Dates)
                    .ToListAsync();

                // Create Excel file
                using var package = new OfficeOpenXml.ExcelPackage();
                var worksheet = package.Workbook.Worksheets.Add("Liquidaciones");

                // Add headers
                worksheet.Cells[1, 1].Value = "Código Rendición";
                worksheet.Cells[1, 2].Value = "Código Instalación";
                worksheet.Cells[1, 3].Value = "Código Vendedor";
                worksheet.Cells[1, 4].Value = "Vendedor";
                worksheet.Cells[1, 5].Value = "Fecha";
                worksheet.Cells[1, 6].Value = "Total Valores";
                worksheet.Cells[1, 7].Value = "Cant. Recibos";
                worksheet.Cells[1, 8].Value = "Exportado";

                // Style headers
                using (var range = worksheet.Cells[1, 1, 1, 8])
                {
                    range.Style.Font.Bold = true;
                    range.Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    range.Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.LightGray);
                }

                // Add data
                int row = 2;
                foreach (var liquidacion in liquidacionesData)
                {
                    worksheet.Cells[row, 1].Value = liquidacion.CodRendicion;
                    worksheet.Cells[row, 2].Value = liquidacion.CodInstalacion;
                    worksheet.Cells[row, 3].Value = liquidacion.CodVendedor ?? "";
                    worksheet.Cells[row, 4].Value = liquidacion.Vendedor?.Nombre ?? "";
                    worksheet.Cells[row, 5].Value = liquidacion.Dates.ToString("dd/MM/yyyy");
                    worksheet.Cells[row, 6].Value = liquidacion.TotalValores;
                    worksheet.Cells[row, 6].Style.Numberformat.Format = "#,##0.00";
                    worksheet.Cells[row, 7].Value = liquidacion.CantRecibos;
                    worksheet.Cells[row, 8].Value = liquidacion.Exported ? "Sí" : "No";
                    row++;
                }

                worksheet.Cells.AutoFitColumns();

                // Return file
                var stream = new System.IO.MemoryStream(package.GetAsByteArray());
                var fileName = $"Liquidaciones_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx";
                return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al exportar liquidaciones");
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
