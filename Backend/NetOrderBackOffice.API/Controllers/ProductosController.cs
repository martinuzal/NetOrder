using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductosController : ControllerBase
    {
        private readonly NetOrderDbContext _context;

        public ProductosController(NetOrderDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductoDto>>> GetAll()
        {
            var productos = await _context.Productos
                .Include(p => p.Laboratorio)
                .Where(p => p.Status == null || p.Status == false)
                .OrderBy(p => p.Descripcion)
                .Select(p => new ProductoDto
                {
                    CodProducto = p.CodProducto,
                    Descripcion = p.Descripcion,
                    CodLaboratorio = p.CodLaboratorio,
                    NombreLaboratorio = p.Laboratorio != null ? p.Laboratorio.Descripcion : null
                })
                .ToListAsync();

            return Ok(productos);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProductoDto>> GetById(string id)
        {
            var producto = await _context.Productos
                .Include(p => p.Laboratorio)
                .Where(p => p.CodProducto == id)
                .Select(p => new ProductoDto
                {
                    CodProducto = p.CodProducto,
                    Descripcion = p.Descripcion,
                    CodLaboratorio = p.CodLaboratorio,
                    NombreLaboratorio = p.Laboratorio != null ? p.Laboratorio.Descripcion : null
                })
                .FirstOrDefaultAsync();

            if (producto == null)
                return NotFound();

            return Ok(producto);
        }

        [HttpPost("filter")]
        public async Task<ActionResult<ProductoFilterResponse>> Filter([FromBody] ProductoFilterDto filter)
        {
            var query = _context.Productos
                .Include(p => p.Laboratorio)
                .Where(p => p.Status == null || p.Status == false);

            if (!string.IsNullOrEmpty(filter.CodProducto))
                query = query.Where(p => p.CodProducto != null && p.CodProducto.Contains(filter.CodProducto));

            if (!string.IsNullOrEmpty(filter.Descripcion))
                query = query.Where(p => p.Descripcion != null && p.Descripcion.Contains(filter.Descripcion));

            if (!string.IsNullOrEmpty(filter.CodLaboratorio))
                query = query.Where(p => p.CodLaboratorio == filter.CodLaboratorio);

            var totalCount = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

            var productos = await query
                .OrderBy(p => p.Descripcion)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .Select(p => new ProductoDto
                {
                    CodProducto = p.CodProducto,
                    Descripcion = p.Descripcion,
                    CodLaboratorio = p.CodLaboratorio,
                    NombreLaboratorio = p.Laboratorio != null ? p.Laboratorio.Descripcion : null
                })
                .ToListAsync();

            return Ok(new ProductoFilterResponse
            {
                Data = productos,
                TotalCount = totalCount,
                TotalPages = totalPages,
                CurrentPage = filter.PageNumber
            });
        }

        [HttpPost]
        public async Task<ActionResult<ProductoDto>> Create([FromBody] ProductoCreateDto dto)
        {
            var producto = new Producto
            {
                CodProducto = dto.CodProducto,
                Descripcion = dto.Descripcion,
                CodLaboratorio = dto.CodLaboratorio,
                Status = false,
                Dates = DateTime.Now
            };

            _context.Productos.Add(producto);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById), new { id = producto.CodProducto }, producto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] ProductoUpdateDto dto)
        {
            var producto = await _context.Productos.FindAsync(id);
            if (producto == null)
                return NotFound();

            producto.Descripcion = dto.Descripcion;
            producto.CodLaboratorio = dto.CodLaboratorio;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var producto = await _context.Productos.FindAsync(id);
            if (producto == null)
                return NotFound();

            producto.Status = true; // Soft delete
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
