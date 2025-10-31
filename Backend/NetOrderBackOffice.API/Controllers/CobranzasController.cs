using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CobranzasController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<CobranzasController> _logger;

        public CobranzasController(NetOrderDbContext context, ILogger<CobranzasController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Filtra cobranzas con paginación
        /// </summary>
        [HttpPost("filter")]
        public async Task<ActionResult<CobranzaFilterResponse>> Filter([FromBody] CobranzaFilterDto filter)
        {
            try
            {
                var query = _context.Cobranzas
                    .Include(c => c.Cliente)
                    .Include(c => c.Vendedor)
                    .Where(c => !c.Status);

                // Apply filters
                if (!string.IsNullOrEmpty(filter.CodCliente))
                    query = query.Where(c => c.CodCliente == filter.CodCliente);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(c => c.CodVendedor == filter.CodVendedor);

                if (filter.FechaDesde.HasValue)
                    query = query.Where(c => c.FechaHora >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(c => c.FechaHora <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.NroRecibo))
                    query = query.Where(c => c.NroRecibo.Contains(filter.NroRecibo));

                // Calculate statistics from all filtered records (before pagination)
                var totalCount = await query.CountAsync();
                var stats = new CobranzaStatsDto
                {
                    TotalCobranzas = totalCount,
                    TotalCobrado = await query.SumAsync(c => (decimal)c.CobradoEfectivo + (decimal)c.CobradoCheque + (decimal)c.CobradoChequeDiferido + (decimal)c.CobradoOtros),
                    TotalEfectivo = await query.SumAsync(c => (decimal)c.CobradoEfectivo),
                    TotalCheques = await query.SumAsync(c => (decimal)c.CobradoCheque + (decimal)c.CobradoChequeDiferido),
                    TotalOtros = await query.SumAsync(c => (decimal)c.CobradoOtros)
                };

                var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

                var cobranzas = await query
                    .OrderByDescending(c => c.FechaHora)
                    .Skip((filter.PageNumber - 1) * filter.PageSize)
                    .Take(filter.PageSize)
                    .Select(c => new CobranzaDto
                    {
                        CodInstalacion = c.CodInstalacion.ToString(),
                        CodCliente = c.CodCliente,
                        NombreCliente = c.Cliente != null ? c.Cliente.RazonSocial ?? string.Empty : string.Empty,
                        FechaHora = c.FechaHora,
                        CodVendedor = c.CodVendedor ?? string.Empty,
                        NombreVendedor = c.Vendedor != null ? c.Vendedor.Nombre ?? string.Empty : string.Empty,
                        Sucursal = c.Sucursal,
                        NroRecibo = c.NroRecibo,
                        CobradoEfectivo = (decimal)c.CobradoEfectivo,
                        CobradoCheque = (decimal)c.CobradoCheque,
                        CobradoChequeDiferido = (decimal)c.CobradoChequeDiferido,
                        CobradoOtros = (decimal)c.CobradoOtros,
                        TotalCobrado = (decimal)c.CobradoEfectivo + (decimal)c.CobradoCheque + (decimal)c.CobradoChequeDiferido + (decimal)c.CobradoOtros,
                        FechaAlta = c.FechaAlta,
                        Exported = c.Exported.HasValue && c.Exported.Value > 0
                    })
                    .ToListAsync();

                return Ok(new CobranzaFilterResponse
                {
                    Data = cobranzas,
                    TotalCount = totalCount,
                    TotalPages = totalPages,
                    CurrentPage = filter.PageNumber,
                    Stats = stats
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al filtrar cobranzas");
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
