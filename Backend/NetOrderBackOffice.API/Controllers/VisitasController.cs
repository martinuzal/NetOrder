using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VisitasController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<VisitasController> _logger;

        public VisitasController(NetOrderDbContext context, ILogger<VisitasController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Filtra visitas con paginación
        /// </summary>
        [HttpPost("filter")]
        public async Task<ActionResult<VisitaFilterResponse>> Filter([FromBody] VisitaFilterDto filter)
        {
            try
            {
                var query = _context.Visitas
                    .Include(v => v.Cliente)
                    .Include(v => v.Vendedor)
                    .Where(v => !v.Status);

                // Apply filters
                if (!string.IsNullOrEmpty(filter.CodCliente))
                    query = query.Where(v => v.CodCliente == filter.CodCliente);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(v => v.CodVendedor == filter.CodVendedor);

                if (filter.FechaDesde.HasValue)
                    query = query.Where(v => v.FechaHora >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(v => v.FechaHora <= filter.FechaHasta.Value);

                if (filter.TomoPedido.HasValue)
                    query = query.Where(v => v.TomoPedido == filter.TomoPedido.Value);

                if (filter.TomoCobranza.HasValue)
                    query = query.Where(v => v.TomoCobranza == filter.TomoCobranza.Value);

                // Calculate statistics from all filtered records (before pagination)
                var totalCount = await query.CountAsync();
                var stats = new VisitaStatsDto
                {
                    TotalVisitas = totalCount,
                    ConPedido = await query.CountAsync(v => v.TomoPedido),
                    ConCobranza = await query.CountAsync(v => v.TomoCobranza),
                    ImportePedidos = await query.SumAsync(v => (decimal)v.ImportePedido),
                    ImporteCobrado = await query.SumAsync(v => (decimal)v.ImporteCobrado)
                };

                var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

                var visitas = await query
                    .OrderByDescending(v => v.FechaHora)
                    .Skip((filter.PageNumber - 1) * filter.PageSize)
                    .Take(filter.PageSize)
                    .Select(v => new VisitaDto
                    {
                        CodInstalacion = v.CodInstalacion.ToString(),
                        CodCliente = v.CodCliente,
                        NombreCliente = v.Cliente != null ? v.Cliente.RazonSocial ?? string.Empty : string.Empty,
                        FechaHora = v.FechaHora,
                        CodVendedor = v.CodVendedor ?? string.Empty,
                        NombreVendedor = v.Vendedor != null ? v.Vendedor.Nombre ?? string.Empty : string.Empty,
                        Sucursal = v.Sucursal,
                        TomoPedido = v.TomoPedido,
                        TomoCobranza = v.TomoCobranza,
                        ImportePedido = (decimal)v.ImportePedido,
                        ImporteCobrado = (decimal)v.ImporteCobrado,
                        NroReciboCobrado = v.NroReciboCobrado,
                        Observaciones = v.Observaciones,
                        FechaAlta = v.FechaAlta
                    })
                    .ToListAsync();

                return Ok(new VisitaFilterResponse
                {
                    Data = visitas,
                    TotalCount = totalCount,
                    TotalPages = totalPages,
                    CurrentPage = filter.PageNumber,
                    Stats = stats
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al filtrar visitas");
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
