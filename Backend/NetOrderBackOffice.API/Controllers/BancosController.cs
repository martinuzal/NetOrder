using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BancosController : ControllerBase
    {
        private readonly NetOrderDbContext _context;

        public BancosController(NetOrderDbContext context) { _context = context; }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<BancoDto>>> GetAll()
        {
            return Ok(await _context.Bancos
                .Where(b => b.Status == null || b.Status == false)
                .OrderBy(b => b.Description)
                .Select(b => new BancoDto { Code = b.Code, Description = b.Description })
                .ToListAsync());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BancoDto>> GetById(string id)
        {
            var banco = await _context.Bancos
                .Where(b => b.Code == id && (b.Status == null || b.Status == false))
                .Select(b => new BancoDto { Code = b.Code, Description = b.Description })
                .FirstOrDefaultAsync();
            return banco == null ? NotFound() : Ok(banco);
        }

        [HttpPost]
        public async Task<ActionResult<BancoDto>> Create([FromBody] BancoCreateDto dto)
        {
            _context.Bancos.Add(new Banco { Code = dto.Code, Description = dto.Description, Status = false });
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = dto.Code }, dto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] BancoUpdateDto dto)
        {
            var banco = await _context.Bancos.FindAsync(id);
            if (banco == null || banco.Status == true) return NotFound();
            banco.Description = dto.Description;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var banco = await _context.Bancos.FindAsync(id);
            if (banco == null) return NotFound();
            banco.Status = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
