using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsuariosOnlineController : ControllerBase
    {
        private readonly NetOrderDbContext _context;

        public UsuariosOnlineController(NetOrderDbContext context) { _context = context; }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UsuarioOnlineDto>>> GetAll()
        {
            return Ok(await _context.UsuariosOnline
                .Where(u => u.Status == null || u.Status == false)
                .OrderBy(u => u.Name)
                .Select(u => new UsuarioOnlineDto { Code = u.Code, Name = u.Name, Mail = u.Mail })
                .ToListAsync());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UsuarioOnlineDto>> GetById(int id)
        {
            var usuario = await _context.UsuariosOnline
                .Where(u => u.Code == id && (u.Status == null || u.Status == false))
                .Select(u => new UsuarioOnlineDto { Code = u.Code, Name = u.Name, Mail = u.Mail })
                .FirstOrDefaultAsync();
            return usuario == null ? NotFound() : Ok(usuario);
        }

        [HttpPost]
        public async Task<ActionResult<UsuarioOnlineDto>> Create([FromBody] UsuarioOnlineCreateDto dto)
        {
            var usuario = new UsuarioOnline
            {
                Name = dto.Name,
                Password = dto.Password,
                Mail = dto.Mail,
                Status = false,
                Dates = DateTime.Now
            };

            _context.UsuariosOnline.Add(usuario);
            await _context.SaveChangesAsync();

            var result = new UsuarioOnlineDto
            {
                Code = usuario.Code,
                Name = usuario.Name,
                Mail = usuario.Mail
            };

            return CreatedAtAction(nameof(GetById), new { id = usuario.Code }, result);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UsuarioOnlineUpdateDto dto)
        {
            var usuario = await _context.UsuariosOnline.FindAsync(id);
            if (usuario == null || usuario.Status == true) return NotFound();

            usuario.Name = dto.Name;
            if (!string.IsNullOrEmpty(dto.Password))
            {
                usuario.Password = dto.Password;
            }
            usuario.Mail = dto.Mail;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var usuario = await _context.UsuariosOnline.FindAsync(id);
            if (usuario == null) return NotFound();

            usuario.Status = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
