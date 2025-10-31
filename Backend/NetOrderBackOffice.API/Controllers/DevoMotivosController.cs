using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DevoMotivosController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        public DevoMotivosController(NetOrderDbContext context) { _context = context; }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<DevoMotivoDto>>> GetAll()
        {
            return Ok(await _context.DevoMotivos.Where(d => d.Status == null || d.Status == false).OrderBy(d => d.Descripcion).Select(d => new DevoMotivoDto { CodMotivo = d.CodMotivo, Descripcion = d.Descripcion, Vendible = d.Vendible }).ToListAsync());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<DevoMotivoDto>> GetById(string id)
        {
            var motivo = await _context.DevoMotivos.Where(d => d.CodMotivo == id).FirstOrDefaultAsync();
            return motivo == null ? NotFound() : Ok(new DevoMotivoDto { CodMotivo = motivo.CodMotivo, Descripcion = motivo.Descripcion, Vendible = motivo.Vendible });
        }

        [HttpPost]
        public async Task<ActionResult> Create([FromBody] DevoMotivoCreateDto dto)
        {
            _context.DevoMotivos.Add(new DevoMotivo { CodMotivo = dto.CodMotivo, Descripcion = dto.Descripcion, Vendible = dto.Vendible, Status = false });
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = dto.CodMotivo }, dto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] DevoMotivoUpdateDto dto)
        {
            var motivo = await _context.DevoMotivos.FindAsync(id);
            if (motivo == null) return NotFound();
            motivo.Descripcion = dto.Descripcion;
            motivo.Vendible = dto.Vendible;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var motivo = await _context.DevoMotivos.FindAsync(id);
            if (motivo == null) return NotFound();
            motivo.Status = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
