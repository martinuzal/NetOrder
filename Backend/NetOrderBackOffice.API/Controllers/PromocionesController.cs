using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.Models;
using NetOrderBackOffice.API.DTOs;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PromocionesController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<PromocionesController> _logger;

        public PromocionesController(NetOrderDbContext context, ILogger<PromocionesController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/promociones
        [HttpGet]
        public async Task<ActionResult<object>> GetPromociones(
            [FromQuery] string? buscar = null,
            [FromQuery] string? codProducto = null,
            [FromQuery] bool? soloActivas = null,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 20)
        {
            try
            {
                var query = _context.Promociones
                    .Include(p => p.Producto)
                    .AsQueryable();

                // Aplicar filtros
                if (!string.IsNullOrEmpty(buscar))
                {
                    query = query.Where(p =>
                        p.CodPromocion.Contains(buscar) ||
                        (p.Descripcion != null && p.Descripcion.Contains(buscar)) ||
                        (p.MensajeProm != null && p.MensajeProm.Contains(buscar)));
                }

                if (!string.IsNullOrEmpty(codProducto))
                {
                    query = query.Where(p => p.CodProducto == codProducto);
                }

                if (soloActivas == true)
                {
                    query = query.Where(p => p.Status == false || p.Status == null);
                }

                var totalPromociones = await query.CountAsync();

                var promociones = await query
                    .OrderBy(p => p.CodPromocion)
                    .Skip((pageNumber - 1) * pageSize)
                    .Take(pageSize)
                    .Select(p => new PromocionDto
                    {
                        CodPromocion = p.CodPromocion,
                        Descripcion = p.Descripcion,
                        MensajeProm = p.MensajeProm,
                        CodProducto = p.CodProducto,
                        NombreProducto = p.Producto != null ? p.Producto.Descripcion : null,
                        CodBonificacion = p.CodBonificacion,
                        Precio = p.Precio,
                        Status = p.Status,
                        Dates = p.Dates
                    })
                    .ToListAsync();

                return Ok(new
                {
                    promociones,
                    totalPromociones,
                    totalPaginas = (int)Math.Ceiling(totalPromociones / (double)pageSize),
                    paginaActual = pageNumber
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener promociones");
                return StatusCode(500, "Error al obtener las promociones");
            }
        }

        // GET: api/promociones/{codPromocion}
        [HttpGet("{codPromocion}")]
        public async Task<ActionResult<PromocionDto>> GetPromocion(string codPromocion)
        {
            try
            {
                var promocion = await _context.Promociones
                    .Include(p => p.Producto)
                    .Where(p => p.CodPromocion == codPromocion)
                    .Select(p => new PromocionDto
                    {
                        CodPromocion = p.CodPromocion,
                        Descripcion = p.Descripcion,
                        MensajeProm = p.MensajeProm,
                        CodProducto = p.CodProducto,
                        NombreProducto = p.Producto != null ? p.Producto.Descripcion : null,
                        CodBonificacion = p.CodBonificacion,
                        Precio = p.Precio,
                        Status = p.Status,
                        Dates = p.Dates
                    })
                    .FirstOrDefaultAsync();

                if (promocion == null)
                {
                    return NotFound($"No se encontró la promoción con código {codPromocion}");
                }

                return Ok(promocion);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener la promoción {CodPromocion}", codPromocion);
                return StatusCode(500, "Error al obtener la promoción");
            }
        }

        // POST: api/promociones
        [HttpPost]
        public async Task<ActionResult<PromocionDto>> CreatePromocion(CreatePromocionDto dto)
        {
            try
            {
                // Verificar si ya existe una promoción con ese código
                var existe = await _context.Promociones.AnyAsync(p => p.CodPromocion == dto.CodPromocion);
                if (existe)
                {
                    return BadRequest($"Ya existe una promoción con el código {dto.CodPromocion}");
                }

                var promocion = new Promocion
                {
                    CodPromocion = dto.CodPromocion,
                    Descripcion = dto.Descripcion,
                    MensajeProm = dto.MensajeProm,
                    CodProducto = dto.CodProducto,
                    CodBonificacion = dto.CodBonificacion,
                    Precio = dto.Precio,
                    Status = false,
                    Dates = DateTime.Now
                };

                _context.Promociones.Add(promocion);
                await _context.SaveChangesAsync();

                var promocionDto = new PromocionDto
                {
                    CodPromocion = promocion.CodPromocion,
                    Descripcion = promocion.Descripcion,
                    MensajeProm = promocion.MensajeProm,
                    CodProducto = promocion.CodProducto,
                    CodBonificacion = promocion.CodBonificacion,
                    Precio = promocion.Precio,
                    Status = promocion.Status,
                    Dates = promocion.Dates
                };

                return CreatedAtAction(nameof(GetPromocion), new { codPromocion = promocion.CodPromocion }, promocionDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al crear la promoción");
                return StatusCode(500, "Error al crear la promoción");
            }
        }

        // PUT: api/promociones/{codPromocion}
        [HttpPut("{codPromocion}")]
        public async Task<ActionResult<PromocionDto>> UpdatePromocion(string codPromocion, UpdatePromocionDto dto)
        {
            try
            {
                var promocion = await _context.Promociones.FindAsync(codPromocion);
                if (promocion == null)
                {
                    return NotFound($"No se encontró la promoción con código {codPromocion}");
                }

                // Actualizar campos
                if (dto.Descripcion != null)
                    promocion.Descripcion = dto.Descripcion;

                if (dto.MensajeProm != null)
                    promocion.MensajeProm = dto.MensajeProm;

                if (dto.CodProducto != null)
                    promocion.CodProducto = dto.CodProducto;

                if (dto.CodBonificacion != null)
                    promocion.CodBonificacion = dto.CodBonificacion;

                if (dto.Precio.HasValue)
                    promocion.Precio = dto.Precio;

                if (dto.Status.HasValue)
                    promocion.Status = dto.Status;

                await _context.SaveChangesAsync();

                var promocionDto = new PromocionDto
                {
                    CodPromocion = promocion.CodPromocion,
                    Descripcion = promocion.Descripcion,
                    MensajeProm = promocion.MensajeProm,
                    CodProducto = promocion.CodProducto,
                    CodBonificacion = promocion.CodBonificacion,
                    Precio = promocion.Precio,
                    Status = promocion.Status,
                    Dates = promocion.Dates
                };

                return Ok(promocionDto);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar la promoción {CodPromocion}", codPromocion);
                return StatusCode(500, "Error al actualizar la promoción");
            }
        }

        // DELETE: api/promociones/{codPromocion}
        [HttpDelete("{codPromocion}")]
        public async Task<IActionResult> DeletePromocion(string codPromocion)
        {
            try
            {
                var promocion = await _context.Promociones.FindAsync(codPromocion);
                if (promocion == null)
                {
                    return NotFound($"No se encontró la promoción con código {codPromocion}");
                }

                // Soft delete
                promocion.Status = true;
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar la promoción {CodPromocion}", codPromocion);
                return StatusCode(500, "Error al eliminar la promoción");
            }
        }

        // GET: api/promociones/activas
        [HttpGet("activas")]
        public async Task<ActionResult<List<PromocionDto>>> GetPromocionesActivas()
        {
            try
            {
                var promociones = await _context.Promociones
                    .Include(p => p.Producto)
                    .Where(p => p.Status == false || p.Status == null)
                    .OrderBy(p => p.CodPromocion)
                    .Select(p => new PromocionDto
                    {
                        CodPromocion = p.CodPromocion,
                        Descripcion = p.Descripcion,
                        MensajeProm = p.MensajeProm,
                        CodProducto = p.CodProducto,
                        NombreProducto = p.Producto != null ? p.Producto.Descripcion : null,
                        CodBonificacion = p.CodBonificacion,
                        Precio = p.Precio,
                        Status = p.Status,
                        Dates = p.Dates
                    })
                    .ToListAsync();

                return Ok(promociones);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener promociones activas");
                return StatusCode(500, "Error al obtener las promociones activas");
            }
        }
    }
}
