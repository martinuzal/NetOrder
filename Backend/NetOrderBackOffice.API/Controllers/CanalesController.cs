using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CanalesController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        public CanalesController(NetOrderDbContext context) { _context = context; }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CanalDto>>> GetAll()
        {
            return Ok(await _context.Canales.Where(c => c.Status == null || c.Status == false).OrderBy(c => c.Descripcion).Select(c => new CanalDto { CodCanal = c.CodCanal, Descripcion = c.Descripcion, ModiPrecio = c.ModiPrecio, ModiCantBonif = c.ModiCantBonif, Precio = c.Precio, Descuento = c.Descuento, Bonificacion = c.Bonificacion }).ToListAsync());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<CanalDto>> GetById(string id)
        {
            var canal = await _context.Canales.Where(c => c.CodCanal == id).FirstOrDefaultAsync();
            return canal == null ? NotFound() : Ok(new CanalDto { CodCanal = canal.CodCanal, Descripcion = canal.Descripcion, ModiPrecio = canal.ModiPrecio, ModiCantBonif = canal.ModiCantBonif, Precio = canal.Precio, Descuento = canal.Descuento, Bonificacion = canal.Bonificacion });
        }

        [HttpPost]
        public async Task<ActionResult> Create([FromBody] CanalCreateDto dto)
        {
            _context.Canales.Add(new Canal { CodCanal = dto.CodCanal, Descripcion = dto.Descripcion, ModiPrecio = dto.ModiPrecio, ModiCantBonif = dto.ModiCantBonif, Precio = dto.Precio, Descuento = dto.Descuento, Bonificacion = dto.Bonificacion, Status = false, Dates = DateTime.Now });
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = dto.CodCanal }, dto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] CanalUpdateDto dto)
        {
            var canal = await _context.Canales.FindAsync(id);
            if (canal == null) return NotFound();
            canal.Descripcion = dto.Descripcion;
            canal.ModiPrecio = dto.ModiPrecio;
            canal.ModiCantBonif = dto.ModiCantBonif;
            canal.Precio = dto.Precio;
            canal.Descuento = dto.Descuento;
            canal.Bonificacion = dto.Bonificacion;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var canal = await _context.Canales.FindAsync(id);
            if (canal == null) return NotFound();
            canal.Status = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
