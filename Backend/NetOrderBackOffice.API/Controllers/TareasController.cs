using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TareasController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<TareasController> _logger;

        public TareasController(NetOrderDbContext context, ILogger<TareasController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtiene todas las tareas con filtros opcionales y paginación
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<object>> GetTareas([FromQuery] TareaFiltrosDto filtros)
        {
            try
            {
                var query = _context.Tareas
                    .Include(t => t.Cliente)
                    .Include(t => t.Vendedor)
                    .Where(t => t.Status == false)
                    .AsQueryable();

                // Aplicar filtros
                if (!string.IsNullOrEmpty(filtros.Estado))
                {
                    query = query.Where(t => t.Estado == filtros.Estado);
                }

                if (!string.IsNullOrEmpty(filtros.Prioridad))
                {
                    query = query.Where(t => t.Prioridad == filtros.Prioridad);
                }

                if (!string.IsNullOrEmpty(filtros.Tipo))
                {
                    query = query.Where(t => t.Tipo == filtros.Tipo);
                }

                if (!string.IsNullOrEmpty(filtros.CodCliente))
                {
                    query = query.Where(t => t.CodCliente == filtros.CodCliente);
                }

                if (!string.IsNullOrEmpty(filtros.CodVendedor))
                {
                    query = query.Where(t => t.CodVendedor == filtros.CodVendedor);
                }

                if (!string.IsNullOrEmpty(filtros.AsignadoA))
                {
                    query = query.Where(t => t.AsignadoA == filtros.AsignadoA);
                }

                if (filtros.FechaDesde.HasValue)
                {
                    query = query.Where(t => t.FechaCreacion >= filtros.FechaDesde);
                }

                if (filtros.FechaHasta.HasValue)
                {
                    query = query.Where(t => t.FechaCreacion <= filtros.FechaHasta);
                }

                if (filtros.Vencidas == true)
                {
                    var hoy = DateTime.Now;
                    query = query.Where(t => t.FechaVencimiento.HasValue && t.FechaVencimiento < hoy && t.Estado != "Completada");
                }

                // Ordenar por fecha de creación descendente
                query = query.OrderByDescending(t => t.FechaCreacion);

                // Contar total
                var totalTareas = await query.CountAsync();

                // Aplicar paginación
                var tareas = await query
                    .Skip((filtros.PageNumber - 1) * filtros.PageSize)
                    .Take(filtros.PageSize)
                    .Select(t => new TareaDto
                    {
                        Id = t.Id,
                        Titulo = t.Titulo,
                        Descripcion = t.Descripcion,
                        Estado = t.Estado,
                        Prioridad = t.Prioridad,
                        Tipo = t.Tipo,
                        CodCliente = t.CodCliente,
                        NombreCliente = t.Cliente != null ? t.Cliente.Nombre : null,
                        CodVendedor = t.CodVendedor,
                        NombreVendedor = t.Vendedor != null ? t.Vendedor.Nombre : null,
                        AsignadoA = t.AsignadoA,
                        FechaCreacion = t.FechaCreacion,
                        FechaVencimiento = t.FechaVencimiento,
                        FechaCompletada = t.FechaCompletada,
                        CreadoPor = t.CreadoPor,
                        Notas = t.Notas,
                        Status = t.Status,
                        Dates = t.Dates
                    })
                    .ToListAsync();

                return Ok(new
                {
                    tareas,
                    totalTareas,
                    totalPaginas = (int)Math.Ceiling(totalTareas / (double)filtros.PageSize),
                    paginaActual = filtros.PageNumber
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener tareas");
                return StatusCode(500, new { message = "Error al obtener las tareas", error = ex.Message });
            }
        }

        /// <summary>
        /// Obtiene una tarea por ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<TareaDto>> GetTarea(int id)
        {
            try
            {
                var tarea = await _context.Tareas
                    .Include(t => t.Cliente)
                    .Include(t => t.Vendedor)
                    .Where(t => t.Id == id)
                    .Select(t => new TareaDto
                    {
                        Id = t.Id,
                        Titulo = t.Titulo,
                        Descripcion = t.Descripcion,
                        Estado = t.Estado,
                        Prioridad = t.Prioridad,
                        Tipo = t.Tipo,
                        CodCliente = t.CodCliente,
                        NombreCliente = t.Cliente != null ? t.Cliente.Nombre : null,
                        CodVendedor = t.CodVendedor,
                        NombreVendedor = t.Vendedor != null ? t.Vendedor.Nombre : null,
                        AsignadoA = t.AsignadoA,
                        FechaCreacion = t.FechaCreacion,
                        FechaVencimiento = t.FechaVencimiento,
                        FechaCompletada = t.FechaCompletada,
                        CreadoPor = t.CreadoPor,
                        Notas = t.Notas,
                        Status = t.Status,
                        Dates = t.Dates
                    })
                    .FirstOrDefaultAsync();

                if (tarea == null)
                {
                    return NotFound(new { message = "Tarea no encontrada" });
                }

                return Ok(tarea);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener tarea {TareaId}", id);
                return StatusCode(500, new { message = "Error al obtener la tarea", error = ex.Message });
            }
        }

        /// <summary>
        /// Crea una nueva tarea
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<TareaDto>> CreateTarea([FromBody] CreateTareaDto dto)
        {
            try
            {
                var tarea = new Tarea
                {
                    Titulo = dto.Titulo,
                    Descripcion = dto.Descripcion,
                    Estado = dto.Estado,
                    Prioridad = dto.Prioridad,
                    Tipo = dto.Tipo,
                    CodCliente = dto.CodCliente,
                    CodVendedor = dto.CodVendedor,
                    AsignadoA = dto.AsignadoA,
                    FechaCreacion = DateTime.Now,
                    FechaVencimiento = dto.FechaVencimiento,
                    CreadoPor = dto.CreadoPor,
                    Notas = dto.Notas,
                    Status = false,
                    Dates = DateTime.Now
                };

                _context.Tareas.Add(tarea);
                await _context.SaveChangesAsync();

                // Recargar la tarea con las relaciones
                var tareaCreada = await _context.Tareas
                    .Include(t => t.Cliente)
                    .Include(t => t.Vendedor)
                    .Where(t => t.Id == tarea.Id)
                    .Select(t => new TareaDto
                    {
                        Id = t.Id,
                        Titulo = t.Titulo,
                        Descripcion = t.Descripcion,
                        Estado = t.Estado,
                        Prioridad = t.Prioridad,
                        Tipo = t.Tipo,
                        CodCliente = t.CodCliente,
                        NombreCliente = t.Cliente != null ? t.Cliente.Nombre : null,
                        CodVendedor = t.CodVendedor,
                        NombreVendedor = t.Vendedor != null ? t.Vendedor.Nombre : null,
                        AsignadoA = t.AsignadoA,
                        FechaCreacion = t.FechaCreacion,
                        FechaVencimiento = t.FechaVencimiento,
                        FechaCompletada = t.FechaCompletada,
                        CreadoPor = t.CreadoPor,
                        Notas = t.Notas,
                        Status = t.Status,
                        Dates = t.Dates
                    })
                    .FirstAsync();

                return CreatedAtAction(nameof(GetTarea), new { id = tarea.Id }, tareaCreada);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al crear tarea");
                return StatusCode(500, new { message = "Error al crear la tarea", error = ex.Message });
            }
        }

        /// <summary>
        /// Actualiza una tarea existente
        /// </summary>
        [HttpPut("{id}")]
        public async Task<ActionResult<TareaDto>> UpdateTarea(int id, [FromBody] UpdateTareaDto dto)
        {
            try
            {
                var tarea = await _context.Tareas.FindAsync(id);

                if (tarea == null)
                {
                    return NotFound(new { message = "Tarea no encontrada" });
                }

                // Actualizar solo los campos que vienen en el DTO
                if (dto.Titulo != null) tarea.Titulo = dto.Titulo;
                if (dto.Descripcion != null) tarea.Descripcion = dto.Descripcion;
                if (dto.Estado != null)
                {
                    tarea.Estado = dto.Estado;
                    // Si se marca como completada, guardar la fecha
                    if (dto.Estado == "Completada" && tarea.FechaCompletada == null)
                    {
                        tarea.FechaCompletada = DateTime.Now;
                    }
                }
                if (dto.Prioridad != null) tarea.Prioridad = dto.Prioridad;
                if (dto.Tipo != null) tarea.Tipo = dto.Tipo;
                if (dto.CodCliente != null) tarea.CodCliente = dto.CodCliente;
                if (dto.CodVendedor != null) tarea.CodVendedor = dto.CodVendedor;
                if (dto.AsignadoA != null) tarea.AsignadoA = dto.AsignadoA;
                if (dto.FechaVencimiento.HasValue) tarea.FechaVencimiento = dto.FechaVencimiento;
                if (dto.FechaCompletada.HasValue) tarea.FechaCompletada = dto.FechaCompletada;
                if (dto.Notas != null) tarea.Notas = dto.Notas;

                tarea.Dates = DateTime.Now;

                await _context.SaveChangesAsync();

                // Recargar la tarea actualizada con las relaciones
                var tareaActualizada = await _context.Tareas
                    .Include(t => t.Cliente)
                    .Include(t => t.Vendedor)
                    .Where(t => t.Id == id)
                    .Select(t => new TareaDto
                    {
                        Id = t.Id,
                        Titulo = t.Titulo,
                        Descripcion = t.Descripcion,
                        Estado = t.Estado,
                        Prioridad = t.Prioridad,
                        Tipo = t.Tipo,
                        CodCliente = t.CodCliente,
                        NombreCliente = t.Cliente != null ? t.Cliente.Nombre : null,
                        CodVendedor = t.CodVendedor,
                        NombreVendedor = t.Vendedor != null ? t.Vendedor.Nombre : null,
                        AsignadoA = t.AsignadoA,
                        FechaCreacion = t.FechaCreacion,
                        FechaVencimiento = t.FechaVencimiento,
                        FechaCompletada = t.FechaCompletada,
                        CreadoPor = t.CreadoPor,
                        Notas = t.Notas,
                        Status = t.Status,
                        Dates = t.Dates
                    })
                    .FirstAsync();

                return Ok(tareaActualizada);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar tarea {TareaId}", id);
                return StatusCode(500, new { message = "Error al actualizar la tarea", error = ex.Message });
            }
        }

        /// <summary>
        /// Elimina una tarea (soft delete)
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteTarea(int id)
        {
            try
            {
                var tarea = await _context.Tareas.FindAsync(id);

                if (tarea == null)
                {
                    return NotFound(new { message = "Tarea no encontrada" });
                }

                tarea.Status = true; // Soft delete
                tarea.Dates = DateTime.Now;

                await _context.SaveChangesAsync();

                return Ok(new { message = "Tarea eliminada exitosamente" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar tarea {TareaId}", id);
                return StatusCode(500, new { message = "Error al eliminar la tarea", error = ex.Message });
            }
        }

        /// <summary>
        /// Obtiene estadísticas de tareas
        /// </summary>
        [HttpGet("estadisticas")]
        public async Task<ActionResult> GetEstadisticas([FromQuery] string? codVendedor = null)
        {
            try
            {
                var query = _context.Tareas.Where(t => t.Status == false);

                if (!string.IsNullOrEmpty(codVendedor))
                {
                    query = query.Where(t => t.CodVendedor == codVendedor || t.AsignadoA == codVendedor);
                }

                var hoy = DateTime.Now;

                var estadisticas = new
                {
                    totalTareas = await query.CountAsync(),
                    tareasCompletadas = await query.CountAsync(t => t.Estado == "Completada"),
                    tareasEnProgreso = await query.CountAsync(t => t.Estado == "EnProgreso"),
                    tareasPendientes = await query.CountAsync(t => t.Estado == "Pendiente"),
                    tareasCanceladas = await query.CountAsync(t => t.Estado == "Cancelada"),
                    tareasVencidas = await query.CountAsync(t => t.FechaVencimiento.HasValue && t.FechaVencimiento < hoy && t.Estado != "Completada"),
                    tareasUrgentes = await query.CountAsync(t => t.Prioridad == "Urgente" && t.Estado != "Completada"),
                    tareasPorPrioridad = await query
                        .Where(t => t.Estado != "Completada")
                        .GroupBy(t => t.Prioridad)
                        .Select(g => new { prioridad = g.Key, cantidad = g.Count() })
                        .ToListAsync(),
                    tareasPorTipo = await query
                        .GroupBy(t => t.Tipo)
                        .Select(g => new { tipo = g.Key ?? "Sin tipo", cantidad = g.Count() })
                        .ToListAsync()
                };

                return Ok(estadisticas);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener estadísticas de tareas");
                return StatusCode(500, new { message = "Error al obtener estadísticas", error = ex.Message });
            }
        }
    }
}
