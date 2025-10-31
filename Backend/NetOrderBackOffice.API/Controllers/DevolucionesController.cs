using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using OfficeOpenXml;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DevolucionesController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<DevolucionesController> _logger;

        public DevolucionesController(NetOrderDbContext context, ILogger<DevolucionesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Filtra devoluciones con paginación
        /// </summary>
        [HttpPost("filter")]
        public async Task<ActionResult<DevolucionFilterResponse>> Filter([FromBody] DevolucionFilterDto filter)
        {
            try
            {
                _logger.LogInformation("===== FILTRO DE DEVOLUCIONES RECIBIDO =====");
                _logger.LogInformation($"FechaDesde: {filter.FechaDesde}");
                _logger.LogInformation($"FechaHasta: {filter.FechaHasta}");

                var query = _context.Devoluciones
                    .Include(d => d.Cliente)
                    .Include(d => d.Vendedor)
                    .Where(d => !d.Status);

                // Apply filters
                if (!string.IsNullOrEmpty(filter.CodCliente))
                    query = query.Where(d => d.CodCliente == filter.CodCliente);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(d => d.CodVendedor == filter.CodVendedor);

                if (filter.FechaDesde.HasValue)
                    query = query.Where(d => d.Dates >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(d => d.Dates <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.NroFactura))
                    query = query.Where(d => d.NroFactura != null && d.NroFactura.Contains(filter.NroFactura));

                if (!string.IsNullOrEmpty(filter.Origen))
                    query = query.Where(d => d.Origen == filter.Origen);

                // Calculate statistics from all filtered records (before pagination)
                var totalCount = await query.CountAsync();
                _logger.LogInformation($"Total devoluciones encontradas: {totalCount}");
                var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

                // Calculate total items by joining with DevolucionDetalles
                var totalItems = await (from d in query
                                       join dd in _context.DevolucionDetalles on new { d.CodDevolucion, d.CodInstalacion } equals new { dd.CodDevolucion, dd.CodInstalacion }
                                       where !dd.Status
                                       select (int)dd.Cantidad).SumAsync();

                var devolucionesVendibles = await query.CountAsync(d => d.Vendible);
                var devolucionesNoVendibles = await query.CountAsync(d => !d.Vendible);
                var devolucionesExportadas = await query.CountAsync(d => d.Exported);

                _logger.LogInformation($"Stats - TotalItems: {totalItems}, Vendibles: {devolucionesVendibles}, NoVendibles: {devolucionesNoVendibles}, Exportadas: {devolucionesExportadas}");

                var devoluciones = await query
                    .OrderByDescending(d => d.Dates)
                    .Skip((filter.PageNumber - 1) * filter.PageSize)
                    .Take(filter.PageSize)
                    .Select(d => new DevolucionDto
                    {
                        CodDevolucion = d.CodDevolucion,
                        CodInstalacion = d.CodInstalacion.ToString(),
                        CodCliente = d.CodCliente,
                        NombreCliente = d.Cliente != null ? d.Cliente.RazonSocial ?? string.Empty : string.Empty,
                        CodVendedor = d.CodVendedor ?? string.Empty,
                        NombreVendedor = d.Vendedor != null ? d.Vendedor.Nombre ?? string.Empty : string.Empty,
                        NroFactura = d.NroFactura,
                        FechaAlta = d.Dates,
                        FechaModificacion = d.Dates,
                        FechaEnviado = d.Exported ? d.Dates : null,
                        Exported = d.Exported,
                        Vendible = d.Vendible,
                        Origen = d.Origen,
                        NroReclamo = d.NroReclamo
                    })
                    .ToListAsync();

                return Ok(new DevolucionFilterResponse
                {
                    Data = devoluciones,
                    TotalCount = totalCount,
                    TotalRecords = totalCount,
                    TotalPages = totalPages,
                    CurrentPage = filter.PageNumber,
                    Stats = new DevolucionStatsDto
                    {
                        TotalDevoluciones = totalCount,
                        TotalItems = totalItems,
                        DevolucionesVendibles = devolucionesVendibles,
                        DevolucionesNoVendibles = devolucionesNoVendibles,
                        DevolucionesExportadas = devolucionesExportadas
                    }
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al filtrar devoluciones");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene una devolución por CodDevolucion y CodInstalacion
        /// </summary>
        [HttpGet("{codDevolucion}/{codInstalacion}")]
        public async Task<ActionResult<DevolucionDto>> GetById(int codDevolucion, int codInstalacion)
        {
            try
            {
                var devolucion = await _context.Devoluciones
                    .Include(d => d.Cliente)
                    .Include(d => d.Vendedor)
                    .Include(d => d.Detalles)
                    .Where(d => d.CodDevolucion == codDevolucion && d.CodInstalacion == codInstalacion)
                    .Select(d => new DevolucionDto
                    {
                        CodDevolucion = d.CodDevolucion,
                        CodInstalacion = d.CodInstalacion.ToString(),
                        CodCliente = d.CodCliente,
                        NombreCliente = d.Cliente != null ? d.Cliente.RazonSocial ?? string.Empty : string.Empty,
                        CodVendedor = d.CodVendedor ?? string.Empty,
                        NombreVendedor = d.Vendedor != null ? d.Vendedor.Nombre ?? string.Empty : string.Empty,
                        NroFactura = d.NroFactura,
                        FechaAlta = d.Dates,
                        FechaModificacion = d.Dates,
                        FechaEnviado = d.Exported ? d.Dates : null,
                        Exported = d.Exported,
                        Vendible = d.Vendible,
                        Origen = d.Origen,
                        NroReclamo = d.NroReclamo
                    })
                    .FirstOrDefaultAsync();

                if (devolucion == null)
                    return NotFound($"Devolución con código {codDevolucion} e instalación {codInstalacion} no encontrada");

                return Ok(devolucion);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener devolución {CodDevolucion}/{CodInstalacion}", codDevolucion, codInstalacion);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene el detalle completo de una devolución (encabezado + items)
        /// </summary>
        [HttpGet("{codDevolucion}/{codInstalacion}/detalle")]
        public async Task<ActionResult<DevolucionDetalleCompletoDto>> GetDetalle(int codDevolucion, int codInstalacion)
        {
            try
            {
                var devolucion = await _context.Devoluciones
                    .Include(d => d.Cliente)
                    .Include(d => d.Vendedor)
                    .FirstOrDefaultAsync(d => d.CodDevolucion == codDevolucion && d.CodInstalacion == codInstalacion && !d.Status);

                if (devolucion == null)
                    return NotFound($"Devolución con código {codDevolucion} e instalación {codInstalacion} no encontrada");

                var detallesQuery = from dd in _context.DevolucionDetalles
                                   join p in _context.Productos on dd.CodProducto equals p.CodProducto into productos
                                   from p in productos.DefaultIfEmpty()
                                   where dd.CodDevolucion == codDevolucion && dd.CodInstalacion == codInstalacion && !dd.Status
                                   select new DevolucionDetalleItemDto
                                   {
                                       CodProducto = dd.CodProducto,
                                       DescripcionProducto = p != null ? (p.Descripcion ?? string.Empty) : string.Empty,
                                       Cantidad = dd.Cantidad,
                                       Fraccion = dd.Fraccion,
                                       Lote = dd.Lote,
                                       CodMotivo = dd.CodMotivo
                                   };

                var detalles = await detallesQuery.ToListAsync();

                var detalle = new DevolucionDetalleCompletoDto
                {
                    CodDevolucion = devolucion.CodDevolucion,
                    CodInstalacion = devolucion.CodInstalacion,
                    CodVendedor = devolucion.CodVendedor,
                    NombreVendedor = devolucion.Vendedor?.Nombre,
                    CodCliente = devolucion.CodCliente,
                    NombreCliente = devolucion.Cliente?.RazonSocial,
                    FechaDevolucion = devolucion.Dates,
                    NroFactura = devolucion.NroFactura,
                    NroReclamo = devolucion.NroReclamo,
                    Origen = devolucion.Origen,
                    Vendible = devolucion.Vendible,
                    Exported = devolucion.Exported,
                    Detalles = detalles
                };

                return Ok(detalle);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener detalle completo de la devolución {CodDevolucion}/{CodInstalacion}", codDevolucion, codInstalacion);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene los detalles de una devolución
        /// </summary>
        [HttpGet("{codDevolucion}/{codInstalacion}/detalles")]
        public async Task<ActionResult<IEnumerable<DevolucionDetalleItemDto>>> GetDetalles(int codDevolucion, int codInstalacion)
        {
            try
            {
                var devolucionExists = await _context.Devoluciones
                    .AnyAsync(d => d.CodDevolucion == codDevolucion && d.CodInstalacion == codInstalacion);

                if (!devolucionExists)
                    return NotFound($"Devolución con código {codDevolucion} e instalación {codInstalacion} no encontrada");

                var detalles = await _context.DevolucionDetalles
                    .Include(d => d.Producto)
                    .Where(d => d.CodDevolucion == codDevolucion && d.CodInstalacion == codInstalacion && !d.Status)
                    .Select(d => new DevolucionDetalleItemDto
                    {
                        CodProducto = d.CodProducto,
                        DescripcionProducto = d.Producto != null ? d.Producto.Descripcion ?? string.Empty : string.Empty,
                        CodMotivo = d.CodMotivo,
                        Lote = d.Lote,
                        Cantidad = d.Cantidad,
                        Fraccion = d.Fraccion
                    })
                    .ToListAsync();

                return Ok(detalles);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener detalles de la devolución {CodDevolucion}/{CodInstalacion}", codDevolucion, codInstalacion);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Exporta devoluciones filtradas a Excel
        /// </summary>
        [HttpPost("export-excel")]
        public async Task<IActionResult> ExportToExcel([FromBody] DevolucionFilterDto filter)
        {
            try
            {
                var query = _context.Devoluciones
                    .Include(d => d.Cliente)
                    .Include(d => d.Vendedor)
                    .Include(d => d.Detalles)
                        .ThenInclude(dd => dd.Producto)
                    .Where(d => !d.Status);

                // Apply filters (same as Filter method)
                if (!string.IsNullOrEmpty(filter.CodCliente))
                    query = query.Where(d => d.CodCliente == filter.CodCliente);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(d => d.CodVendedor == filter.CodVendedor);

                if (filter.FechaDesde.HasValue)
                    query = query.Where(d => d.Dates >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(d => d.Dates <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.NroFactura))
                    query = query.Where(d => d.NroFactura != null && d.NroFactura.Contains(filter.NroFactura));

                if (!string.IsNullOrEmpty(filter.Origen))
                    query = query.Where(d => d.Origen == filter.Origen);

                var devoluciones = await query
                    .OrderByDescending(d => d.Dates)
                    .ToListAsync();

                using var package = new ExcelPackage();
                var worksheet = package.Workbook.Worksheets.Add("Devoluciones");

                // Headers
                worksheet.Cells[1, 1].Value = "Código Devolución";
                worksheet.Cells[1, 2].Value = "Instalación";
                worksheet.Cells[1, 3].Value = "Cliente";
                worksheet.Cells[1, 4].Value = "Vendedor";
                worksheet.Cells[1, 5].Value = "Fecha";
                worksheet.Cells[1, 6].Value = "Nro Factura";
                worksheet.Cells[1, 7].Value = "Nro Reclamo";
                worksheet.Cells[1, 8].Value = "Origen";
                worksheet.Cells[1, 9].Value = "Vendible";
                worksheet.Cells[1, 10].Value = "Exportado";
                worksheet.Cells[1, 11].Value = "Total Items";

                // Header styling
                using (var range = worksheet.Cells[1, 1, 1, 11])
                {
                    range.Style.Font.Bold = true;
                    range.Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    range.Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.LightGray);
                }

                // Data
                int row = 2;
                foreach (var devolucion in devoluciones)
                {
                    var totalItems = devolucion.Detalles?.Where(d => !d.Status).Sum(d => (int)d.Cantidad) ?? 0;

                    worksheet.Cells[row, 1].Value = devolucion.CodDevolucion;
                    worksheet.Cells[row, 2].Value = devolucion.CodInstalacion;
                    worksheet.Cells[row, 3].Value = devolucion.Cliente?.RazonSocial ?? string.Empty;
                    worksheet.Cells[row, 4].Value = devolucion.Vendedor?.Nombre ?? string.Empty;
                    worksheet.Cells[row, 5].Value = devolucion.Dates.ToString("dd/MM/yyyy");
                    worksheet.Cells[row, 6].Value = devolucion.NroFactura ?? string.Empty;
                    worksheet.Cells[row, 7].Value = devolucion.NroReclamo ?? string.Empty;
                    worksheet.Cells[row, 8].Value = devolucion.Origen ?? string.Empty;
                    worksheet.Cells[row, 9].Value = devolucion.Vendible ? "Sí" : "No";
                    worksheet.Cells[row, 10].Value = devolucion.Exported ? "Sí" : "No";
                    worksheet.Cells[row, 11].Value = totalItems;

                    row++;
                }

                // Auto-fit columns
                worksheet.Cells[worksheet.Dimension.Address].AutoFitColumns();

                var excelData = package.GetAsByteArray();
                return File(excelData, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    $"Devoluciones_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al exportar devoluciones a Excel");
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
