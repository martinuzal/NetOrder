using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LaboratoriosController : ControllerBase
    {
        private readonly NetOrderDbContext _context;

        public LaboratoriosController(NetOrderDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Laboratorio>>> GetAll()
        {
            return await _context.Laboratorios
                .Where(l => l.Status == null || l.Status == false)
                .OrderBy(l => l.Descripcion)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Laboratorio>> GetById(string id)
        {
            var laboratorio = await _context.Laboratorios.FindAsync(id);

            if (laboratorio == null)
            {
                return NotFound();
            }

            return laboratorio;
        }
    }
}
