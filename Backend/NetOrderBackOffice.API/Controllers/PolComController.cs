using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;
using NetOrderBackOffice.API.Services;

namespace NetOrderBackOffice.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PolComController : ControllerBase
{
    private readonly NetOrderDbContext _context;
    private readonly PolComImportService _importService;

    public PolComController(NetOrderDbContext context, PolComImportService importService)
    {
        _context = context;
        _importService = importService;
    }

    [HttpGet("summary")]
    public async Task<ActionResult<PolComSummaryDto>> GetSummary()
    {
        var summary = new PolComSummaryDto
        {
            TotalPrecios = await _context.PolComPrecios.Where(p => p.Status == null || !p.Status.Value).CountAsync(),
            TotalBonificaciones = await _context.PolComBonifica.Where(b => b.Status == null || !b.Status.Value).CountAsync(),
            TotalDescuentos = await _context.PolComDescuento.Where(d => d.Status == null || !d.Status.Value).CountAsync()
        };

        return Ok(summary);
    }

    [HttpGet("precios")]
    public async Task<ActionResult<PagedPolComPreciosResponse>> GetPrecios(
        [FromQuery] string? cliente = null,
        [FromQuery] string? producto = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        // Cargar precios primero
        var query = _context.PolComPrecios
            .Where(p => p.Status == null || !p.Status.Value);

        if (!string.IsNullOrEmpty(cliente))
        {
            query = query.Where(p => (p.CodCliente != null && p.CodCliente.Contains(cliente)) ||
                                    (p.CliDescripcion != null && p.CliDescripcion.Contains(cliente)));
        }

        if (!string.IsNullOrEmpty(producto))
        {
            query = query.Where(p => (p.CodProducto != null && p.CodProducto.Contains(producto)) ||
                                    (p.ProdDescripcion != null && p.ProdDescripcion.Contains(producto)));
        }

        // Obtener el total de registros antes de paginar
        var totalRecords = await query.CountAsync();

        var precios = await query
            .OrderBy(p => p.RecordID)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        Console.WriteLine($"DEBUG BACKEND: Loaded {precios.Count} precios of {totalRecords} total");

        // Cargar todos los productos en memoria (cache simple)
        var todosProductos = await _context.Productos
            .Select(p => new { p.CodProducto, p.Descripcion })
            .ToListAsync();

        var productos = todosProductos.ToDictionary(p => p.CodProducto!, p => p.Descripcion);

        Console.WriteLine($"DEBUG BACKEND: Loaded {productos.Count} productos for lookup");

        // Mapear a DTOs usando el diccionario de productos
        var data = precios.Select(p => new PolComPreciosDto
        {
            RecordID = p.RecordID,
            CliPrecioGpoCod = p.CliPrecioGpoCod,
            CliConfigCod = p.CliConfigCod?.ToString(),
            CliConfigDes = p.CliConfigDes,
            CodCliente = p.CodCliente,
            CliDescripcion = p.CliDescripcion,
            CodProducto = p.CodProducto,
            ProdDescripcion = p.CodProducto != null && productos.ContainsKey(p.CodProducto)
                ? productos[p.CodProducto]
                : p.ProdDescripcion, // Usar descripción real del producto o fallback
            PrecAplicaDesde = p.PrecAplicaDesde,
            PrecAplicaHasta = p.PrecAplicaHasta,
            CantDesde = p.CantDesde,
            CantHasta = p.CantHasta,
            Moneda = p.Moneda,
            UnDePrecio = p.UnDePrecio,
            PrecioTotal = p.PrecioTotal
        }).ToList();

        if (data.Any())
        {
            Console.WriteLine($"DEBUG BACKEND: First DTO - RecordID: {data[0].RecordID}, CliPrecioGpoCod: '{data[0].CliPrecioGpoCod}', ProductoDesc: '{data[0].ProdDescripcion}'");
        }

        var totalPages = (int)Math.Ceiling(totalRecords / (double)pageSize);

        var response = new PagedPolComPreciosResponse
        {
            Data = data,
            TotalRecords = totalRecords,
            Page = page,
            PageSize = pageSize,
            TotalPages = totalPages,
            HasNextPage = page < totalPages
        };

        return Ok(response);
    }

    [HttpGet("bonificaciones")]
    public async Task<ActionResult<List<PolComBonificaDto>>> GetBonificaciones(
        [FromQuery] string? cliente = null,
        [FromQuery] string? producto = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var query = _context.PolComBonifica
            .Where(b => b.Status == null || !b.Status.Value);

        if (!string.IsNullOrEmpty(cliente))
        {
            query = query.Where(b => b.CodCliente != null && b.CodCliente.Contains(cliente) ||
                                    b.CliDescripcion != null && b.CliDescripcion.Contains(cliente));
        }

        if (!string.IsNullOrEmpty(producto))
        {
            query = query.Where(b => b.CodProducto != null && b.CodProducto.Contains(producto) ||
                                    b.ProdDescripcion != null && b.ProdDescripcion.Contains(producto));
        }

        var bonificaciones = await query
            .OrderBy(b => b.RecordID)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(b => new PolComBonificaDto
            {
                RecordID = b.RecordID,
                CodCliente = b.CodCliente,
                CliDescripcion = b.CliDescripcion,
                CodProducto = b.CodProducto,
                ProdDescripcion = b.ProdDescripcion,
                BonAplicaDesde = b.BonAplicaDesde,
                BonAplicaHasta = b.BonAplicaHasta,
                CantMinima = b.CantMinima,
                CantMultiple = b.CantMultiple,
                BonProdCode = b.BonProdCode,
                BonProdDesc = b.BonProdDesc,
                BonProdCant = b.BonProdCant
            })
            .ToListAsync();

        return Ok(bonificaciones);
    }

    [HttpGet("descuentos")]
    public async Task<ActionResult<List<PolComDescuentoDto>>> GetDescuentos(
        [FromQuery] string? cliente = null,
        [FromQuery] string? producto = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var query = _context.PolComDescuento
            .Where(d => d.Status == null || !d.Status.Value);

        if (!string.IsNullOrEmpty(cliente))
        {
            query = query.Where(d => d.CodCliente != null && d.CodCliente.Contains(cliente) ||
                                    d.CliDescripcion != null && d.CliDescripcion.Contains(cliente));
        }

        if (!string.IsNullOrEmpty(producto))
        {
            query = query.Where(d => d.CodProducto != null && d.CodProducto.Contains(producto) ||
                                    d.ProdDescripcion != null && d.ProdDescripcion.Contains(producto));
        }

        var descuentos = await query
            .OrderBy(d => d.RecordID)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(d => new PolComDescuentoDto
            {
                RecordID = d.RecordID,
                CodCliente = d.CodCliente,
                CliDescripcion = d.CliDescripcion,
                CodProducto = d.CodProducto,
                ProdDescripcion = d.ProdDescripcion,
                DescAplicaDesde = d.DescAplicaDesde,
                DescAplicaHasta = d.DescAplicaHasta,
                CantDesde = d.CantDesde,
                CantHasta = d.CantHasta,
                Moneda = d.Moneda,
                DescTotal = d.DescTotal
            })
            .ToListAsync();

        return Ok(descuentos);
    }

    [HttpPost("precios")]
    public async Task<ActionResult<PolComPreciosDto>> CreatePrecio([FromBody] PolComPreciosDto dto)
    {
        var precio = new PolComPrecios
        {
            CliPrecioGpoCod = dto.CliPrecioGpoCod,
            CodCliente = dto.CodCliente,
            CodProducto = dto.CodProducto,
            PrecAplicaDesde = dto.PrecAplicaDesde,
            PrecAplicaHasta = dto.PrecAplicaHasta,
            CantDesde = dto.CantDesde,
            CantHasta = dto.CantHasta,
            Moneda = dto.Moneda,
            UnDePrecio = dto.UnDePrecio,
            PrecioTotal = dto.PrecioTotal,
            Status = false
        };

        _context.PolComPrecios.Add(precio);
        await _context.SaveChangesAsync();

        dto.RecordID = precio.RecordID;
        return CreatedAtAction(nameof(GetPrecios), new { id = precio.RecordID }, dto);
    }

    [HttpPut("precios/{id}")]
    public async Task<IActionResult> UpdatePrecio(long id, [FromBody] PolComPreciosDto dto)
    {
        var precio = await _context.PolComPrecios.FindAsync(id);
        if (precio == null)
        {
            return NotFound();
        }

        precio.CliPrecioGpoCod = dto.CliPrecioGpoCod;
        precio.CodCliente = dto.CodCliente;
        precio.PrecAplicaDesde = dto.PrecAplicaDesde;
        precio.PrecAplicaHasta = dto.PrecAplicaHasta;
        precio.CantDesde = dto.CantDesde;
        precio.CantHasta = dto.CantHasta;
        precio.Moneda = dto.Moneda;
        precio.UnDePrecio = dto.UnDePrecio;
        precio.PrecioTotal = dto.PrecioTotal;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("precios/{id}")]
    public async Task<IActionResult> DeletePrecio(long id)
    {
        var precio = await _context.PolComPrecios.FindAsync(id);
        if (precio == null)
        {
            return NotFound();
        }

        precio.Status = true; // Soft delete
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("import")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(10_000_000)] // 10MB limit
    public async Task<ActionResult<ImportPolComResponseDTO>> ImportPolCom(IFormFile file, string tipo)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new ImportPolComResponseDTO
            {
                Success = false,
                Mensaje = "No se ha seleccionado un archivo o el archivo está vacío."
            });
        }

        var allowedExtensions = new[] { ".xlsx", ".xls", ".csv" };
        var fileExtension = Path.GetExtension(file.FileName).ToLower();

        if (!allowedExtensions.Contains(fileExtension))
        {
            return BadRequest(new ImportPolComResponseDTO
            {
                Success = false,
                Mensaje = "Formato de archivo no válido. Solo se permiten archivos .xlsx, .xls o .csv"
            });
        }

        try
        {
            using var stream = file.OpenReadStream();
            var result = await _importService.ImportarAsync(stream, tipo, file.FileName);

            if (result.Success)
            {
                return Ok(result);
            }
            else
            {
                return BadRequest(result);
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, new ImportPolComResponseDTO
            {
                Success = false,
                Mensaje = $"Error al procesar el archivo: {ex.Message}"
            });
        }
    }
}
