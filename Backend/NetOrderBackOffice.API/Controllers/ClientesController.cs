using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Services;
using NetOrderBackOffice.API.Data;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClientesController : ControllerBase
    {
        private readonly IClienteService _clienteService;
        private readonly ILogger<ClientesController> _logger;
        private readonly NetOrderDbContext _context;

        public ClientesController(IClienteService clienteService, ILogger<ClientesController> logger, NetOrderDbContext context)
        {
            _clienteService = clienteService;
            _logger = logger;
            _context = context;
        }

        /// <summary>
        /// Obtiene todos los clientes activos
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ClienteDto>>> GetAll()
        {
            try
            {
                var clientes = await _clienteService.GetAllAsync();
                return Ok(clientes);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener clientes");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene clientes filtrados con paginación
        /// </summary>
        [HttpPost("filter")]
        public async Task<ActionResult<object>> GetFiltered([FromBody] ClienteFilterDto filter)
        {
            try
            {
                var (clientes, totalCount) = await _clienteService.GetFilteredAsync(filter);

                return Ok(new
                {
                    data = clientes,
                    totalCount = totalCount,
                    pageNumber = filter.PageNumber,
                    pageSize = filter.PageSize,
                    totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize)
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al filtrar clientes");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene todos los clientes con deuda ordenados de mayor a menor
        /// </summary>
        [HttpGet("con-deuda")]
        public async Task<ActionResult<object>> GetClientesConDeuda([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20)
        {
            try
            {
                var (clientes, totalCount) = await _clienteService.GetClientesConDeudaAsync(pageNumber, pageSize);

                return Ok(new
                {
                    data = clientes,
                    totalCount = totalCount,
                    pageNumber = pageNumber,
                    pageSize = pageSize,
                    totalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener clientes con deuda");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene datos de eficiencia (visitas, cobranzas, pedidos, recibos, devoluciones) con georreferenciación
        /// </summary>
        [HttpGet("eficiencia")]
        public async Task<ActionResult<IEnumerable<EficienciaDto>>> GetEfficiencyData(
            [FromQuery] int entityTypeCode = 0,
            [FromQuery] int installCode = 0,
            [FromQuery] string clientCode = "",
            [FromQuery] string sellerCode = "",
            [FromQuery] int maxRows = 100000,
            [FromQuery] string dateFrom = "",
            [FromQuery] string dateTo = "",
            [FromQuery] int webUserCode = 0)
        {
            try
            {
                var filter = new EficienciaFilterDto
                {
                    EntityTypeCode = entityTypeCode,
                    InstallCode = installCode,
                    ClientCode = clientCode,
                    SellerCode = sellerCode,
                    MaxRows = maxRows,
                    DateFrom = dateFrom,
                    DateTo = dateTo,
                    WebUserCode = webUserCode
                };

                var data = await _clienteService.GetEfficiencyDataAsync(filter);
                return Ok(data);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener datos de eficiencia");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene un cliente por su código
        /// </summary>
        [HttpGet("{codCliente}")]
        public async Task<ActionResult<ClienteDto>> GetById(string codCliente)
        {
            try
            {
                var cliente = await _clienteService.GetByIdAsync(codCliente);

                if (cliente == null)
                    return NotFound($"Cliente con código {codCliente} no encontrado");

                return Ok(cliente);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Crea un nuevo cliente
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<ClienteDto>> Create([FromBody] ClienteCreateDto clienteDto)
        {
            try
            {
                var cliente = await _clienteService.CreateAsync(clienteDto);
                return CreatedAtAction(nameof(GetById), new { codCliente = cliente.CodCliente }, cliente);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al crear cliente");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Actualiza un cliente existente
        /// </summary>
        [HttpPut("{codCliente}")]
        public async Task<ActionResult<ClienteDto>> Update(string codCliente, [FromBody] ClienteUpdateDto clienteDto)
        {
            try
            {
                var cliente = await _clienteService.UpdateAsync(codCliente, clienteDto);
                return Ok(cliente);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al actualizar cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Elimina un cliente (soft delete)
        /// </summary>
        [HttpDelete("{codCliente}")]
        public async Task<ActionResult> Delete(string codCliente)
        {
            try
            {
                var result = await _clienteService.DeleteAsync(codCliente);

                if (!result)
                    return NotFound($"Cliente con código {codCliente} no encontrado");

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al eliminar cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene la cuenta corriente de un cliente
        /// </summary>
        [HttpGet("{codCliente}/cuenta-corriente")]
        public async Task<ActionResult<CuentaCorrienteDto>> GetCuentaCorriente(string codCliente)
        {
            try
            {
                var cuentaCorriente = await _clienteService.GetCuentaCorrienteAsync(codCliente);
                return Ok(cuentaCorriente);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener cuenta corriente del cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene el dashboard de un cliente
        /// </summary>
        [HttpGet("{codCliente}/dashboard")]
        public async Task<ActionResult<ClienteDashboardDto>> GetDashboard(string codCliente)
        {
            try
            {
                var dashboard = await _clienteService.GetDashboardAsync(codCliente);
                return Ok(dashboard);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener dashboard del cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene la evolución mensual de ventas de un cliente (últimos 5 años)
        /// </summary>
        [HttpGet("{codCliente}/evolucion-mensual")]
        public async Task<ActionResult> GetEvolucionMensual(string codCliente)
        {
            try
            {
                var hace5Años = DateTime.Now.AddYears(-5);

                var evolucion = await (from pd in _context.PedidoDetalles
                                      join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                                      where p.CodCliente == codCliente &&
                                            (p.Status == null || p.Status == false) &&
                                            p.Dates.HasValue &&
                                            p.Dates.Value >= hace5Años
                                      group new { pd, p } by new {
                                          Año = p.Dates.Value.Year,
                                          Mes = p.Dates.Value.Month
                                      } into g
                                      orderby g.Key.Año, g.Key.Mes
                                      select new
                                      {
                                          año = g.Key.Año,
                                          mes = g.Key.Mes,
                                          nombreMes = new DateTime(g.Key.Año, g.Key.Mes, 1).ToString("MMM yyyy"),
                                          totalCompras = g.Sum(x => (decimal)((x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0) * (1 - (x.pd.Descuento ?? 0) / 100))),
                                          totalUnidades = g.Sum(x => x.pd.Cantidad ?? 0),
                                          cantidadPedidos = g.Select(x => x.p.CodPedido).Distinct().Count()
                                      }).ToListAsync();

                return Ok(evolucion);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener evolución mensual del cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene los productos más comprados por un cliente (top 10)
        /// </summary>
        [HttpGet("{codCliente}/productos-mas-comprados")]
        public async Task<ActionResult> GetProductosMasComprados(string codCliente)
        {
            try
            {
                var productosMasComprados = await (from pd in _context.PedidoDetalles
                                                  join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                                                  join prod in _context.Productos on pd.CodProducto equals prod.CodProducto into prodGroup
                                                  from prod in prodGroup.DefaultIfEmpty()
                                                  where p.CodCliente == codCliente &&
                                                        (p.Status == null || p.Status == false)
                                                  group new { pd, prod } by new {
                                                      pd.CodProducto,
                                                      Nombre = prod != null ? prod.Descripcion : pd.CodProducto
                                                  } into g
                                                  orderby g.Sum(x => x.pd.Cantidad ?? 0) descending
                                                  select new
                                                  {
                                                      codProducto = g.Key.CodProducto,
                                                      nombre = g.Key.Nombre,
                                                      cantidadTotal = g.Sum(x => x.pd.Cantidad ?? 0),
                                                      totalCompras = g.Sum(x => (decimal)((x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0) * (1 - (x.pd.Descuento ?? 0) / 100))),
                                                      frecuencia = g.Count()
                                                  }).Take(10).ToListAsync();

                return Ok(productosMasComprados);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener productos más comprados del cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
