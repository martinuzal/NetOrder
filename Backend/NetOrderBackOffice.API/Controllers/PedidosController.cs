using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PedidosController : ControllerBase
    {
        private readonly NetOrderDbContext _context;
        private readonly ILogger<PedidosController> _logger;

        public PedidosController(NetOrderDbContext context, ILogger<PedidosController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Filtra pedidos con paginación
        /// </summary>
        [HttpPost("filter")]
        public async Task<ActionResult<PedidoFilterResponse>> Filter([FromBody] PedidoFilterDto filter)
        {
            try
            {
                // LOG: Registrar los filtros recibidos
                _logger.LogInformation("===== FILTRO DE PEDIDOS RECIBIDO =====");
                _logger.LogInformation("CodCliente: {CodCliente}", filter.CodCliente ?? "NULL");
                _logger.LogInformation("CodVendedor: {CodVendedor}", filter.CodVendedor ?? "NULL");
                _logger.LogInformation("FechaDesde: {FechaDesde}", filter.FechaDesde?.ToString() ?? "NULL");
                _logger.LogInformation("FechaHasta: {FechaHasta}", filter.FechaHasta?.ToString() ?? "NULL");
                _logger.LogInformation("NumeroOC: {NumeroOC}", filter.NumeroOC ?? "NULL");
                _logger.LogInformation("TipoPedido: {TipoPedido}", filter.TipoPedido ?? "NULL");
                _logger.LogInformation("PageNumber: {PageNumber}, PageSize: {PageSize}", filter.PageNumber, filter.PageSize);
                _logger.LogInformation("======================================");

                var query = _context.Pedidos
                    .Include(p => p.Cliente)
                    .Include(p => p.Vendedor)
                    .Include(p => p.Detalles)
                    .AsSplitQuery()
                    .Where(p => p.Status == null || p.Status == false);

                // Apply filters
                if (!string.IsNullOrEmpty(filter.CodCliente))
                {
                    _logger.LogInformation("Aplicando filtro CodCliente: {CodCliente}", filter.CodCliente);
                    query = query.Where(p => p.CodCliente == filter.CodCliente);
                }

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                {
                    _logger.LogInformation("Aplicando filtro CodVendedor: {CodVendedor}", filter.CodVendedor);
                    query = query.Where(p => p.CodVendedor == filter.CodVendedor);
                }

                if (filter.FechaDesde.HasValue)
                    query = query.Where(p => p.Dates >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(p => p.Dates <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.NumeroOC))
                    query = query.Where(p => p.NumeroOC != null && p.NumeroOC.Contains(filter.NumeroOC));

                if (!string.IsNullOrEmpty(filter.TipoPedido))
                    query = query.Where(p => p.TipoPedido == filter.TipoPedido);

                // Calculate statistics from all filtered records (before pagination)
                var totalCount = await query.CountAsync();

                var queryWithDetails = query.SelectMany(p => p.Detalles
                    .Where(d => d.Status == null || d.Status == false)
                    .Select(d => new { p.Exported, d.Cantidad, d.PrecioVenta }));

                var totalItems = await queryWithDetails.SumAsync(x => (int)(x.Cantidad ?? 0));
                var importeTotal = await queryWithDetails.SumAsync(x => (decimal)((x.Cantidad ?? 0) * (x.PrecioVenta ?? 0)));
                var pedidosExportados = await query.CountAsync(p => p.Exported == true);

                var stats = new PedidoStatsDto
                {
                    TotalPedidos = totalCount,
                    TotalItems = totalItems,
                    ImporteTotal = importeTotal,
                    TicketPromedio = totalCount > 0 ? importeTotal / totalCount : 0,
                    PedidosExportados = pedidosExportados
                };

                var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

                var pedidosData = await query
                    .OrderByDescending(p => p.Dates)
                    .Skip((filter.PageNumber - 1) * filter.PageSize)
                    .Take(filter.PageSize)
                    .ToListAsync();

                var pedidos = pedidosData.Select(p => new PedidoDto
                {
                    UserID = p.UserID,
                    CodPedido = p.CodPedido,
                    CodCliente = p.CodCliente ?? string.Empty,
                    NombreCliente = p.Cliente != null ? p.Cliente.RazonSocial ?? string.Empty : string.Empty,
                    CodVendedor = p.CodVendedor ?? string.Empty,
                    NombreVendedor = p.Vendedor != null ? p.Vendedor.Nombre ?? string.Empty : string.Empty,
                    FechaAlta = p.Dates ?? DateTime.MinValue,
                    FechaModificacion = p.Dates,
                    FechaEnviado = p.Exported == true ? p.Dates : null,
                    Descuento = (decimal)(p.Descuento ?? 0),
                    NumeroOC = p.NumeroOC,
                    TipoPedido = p.TipoPedido,
                    Observaciones = p.Observaciones,
                    TotalItems = p.Detalles?.Count(d => d.Status == null || d.Status == false) ?? 0,
                    Exported = p.Exported ?? false,
                    PendienteAprobacion = p.OnlineUserid == null,
                    TotalImporte = p.Detalles?
                        .Where(d => d.Status == null || d.Status == false)
                        .Sum(d => (decimal)((d.Cantidad ?? 0) * (d.PrecioVenta ?? 0))) ?? 0
                }).ToList();

                return Ok(new PedidoFilterResponse
                {
                    Data = pedidos,
                    TotalCount = totalCount,
                    TotalRecords = totalCount,
                    TotalPages = totalPages,
                    CurrentPage = filter.PageNumber,
                    Stats = stats
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al filtrar pedidos");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene todos los pedidos de un cliente
        /// </summary>
        [HttpGet("por-cliente/{codCliente}")]
        public async Task<ActionResult<IEnumerable<PedidoDto>>> GetPedidosByCliente(string codCliente)
        {
            try
            {
                _logger.LogInformation("Obteniendo pedidos para cliente: {CodCliente}", codCliente);

                var pedidos = await _context.Pedidos
                    .Include(p => p.Cliente)
                    .Include(p => p.Vendedor)
                    .Include(p => p.Detalles)
                    .Where(p => p.CodCliente == codCliente && (p.Status == null || p.Status == false))
                    .OrderByDescending(p => p.Dates)
                    .Select(p => new PedidoDto
                    {
                        UserID = p.UserID,
                        CodPedido = p.CodPedido,
                        CodCliente = p.CodCliente ?? string.Empty,
                        NombreCliente = p.Cliente != null ? p.Cliente.RazonSocial ?? string.Empty : string.Empty,
                        CodVendedor = p.CodVendedor ?? string.Empty,
                        NombreVendedor = p.Vendedor != null ? p.Vendedor.Nombre ?? string.Empty : string.Empty,
                        FechaAlta = p.Dates ?? DateTime.MinValue,
                        FechaModificacion = p.Dates,
                        FechaEnviado = p.Exported == true ? p.Dates : null,
                        Descuento = (decimal)(p.Descuento ?? 0),
                        NumeroOC = p.NumeroOC,
                        CodDireccion = p.CodDireccion,
                        DireccionEntrega = p.CodDireccion != null && p.CodCliente != null
                            ? _context.ClienteDirecciones
                                .Where(d => d.CodCliente == p.CodCliente && d.CodDireccion == p.CodDireccion)
                                .Select(d => d.Direccion)
                                .FirstOrDefault()
                            : null,
                        TipoPedido = p.TipoPedido,
                        Observaciones = p.Observaciones,
                        TotalItems = p.Detalles.Count(d => d.Status == null || d.Status == false),
                        Exported = p.Exported ?? false,
                        PendienteAprobacion = p.OnlineUserid == null,
                        TotalImporte = p.Detalles
                            .Where(d => d.Status == null || d.Status == false)
                            .Sum(d => (decimal)((d.Cantidad ?? 0) * (d.PrecioVenta ?? 0)))
                    })
                    .ToListAsync();

                _logger.LogInformation("Se encontraron {Count} pedidos para el cliente {CodCliente}", pedidos.Count, codCliente);
                return Ok(pedidos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener pedidos del cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene un pedido por UserID y CodPedido
        /// </summary>
        [HttpGet("{userId}/{codPedido}")]
        public async Task<ActionResult<PedidoDto>> GetById(int userId, int codPedido)
        {
            try
            {
                var pedido = await _context.Pedidos
                    .Include(p => p.Cliente)
                    .Include(p => p.Vendedor)
                    .Include(p => p.Detalles)
                    .Where(p => p.UserID == userId && p.CodPedido == codPedido)
                    .Select(p => new PedidoDto
                    {
                        UserID = p.UserID,
                        CodPedido = p.CodPedido,
                        CodCliente = p.CodCliente ?? string.Empty,
                        NombreCliente = p.Cliente != null ? p.Cliente.RazonSocial ?? string.Empty : string.Empty,
                        CodVendedor = p.CodVendedor ?? string.Empty,
                        NombreVendedor = p.Vendedor != null ? p.Vendedor.Nombre ?? string.Empty : string.Empty,
                        FechaAlta = p.Dates ?? DateTime.MinValue,
                        FechaModificacion = p.Dates,
                        FechaEnviado = p.Exported == true ? p.Dates : null,
                        Descuento = (decimal)(p.Descuento ?? 0),
                        NumeroOC = p.NumeroOC,
                        TipoPedido = p.TipoPedido,
                        Observaciones = p.Observaciones,
                        TotalItems = p.Detalles.Count(d => d.Status == null || d.Status == false)
                    })
                    .FirstOrDefaultAsync();

                if (pedido == null)
                    return NotFound($"Pedido con UserID {userId} y CodPedido {codPedido} no encontrado");

                return Ok(pedido);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener pedido {UserID}/{CodPedido}", userId, codPedido);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene los detalles de un pedido
        /// </summary>
        [HttpGet("{userId}/{codPedido}/detalles")]
        public async Task<ActionResult<IEnumerable<PedidoDetalleDto>>> GetDetalles(int userId, int codPedido)
        {
            try
            {
                var pedidoExists = await _context.Pedidos
                    .AnyAsync(p => p.UserID == userId && p.CodPedido == codPedido);

                if (!pedidoExists)
                    return NotFound($"Pedido con UserID {userId} y CodPedido {codPedido} no encontrado");

                var detalles = await _context.PedidoDetalles
                    .Include(d => d.Producto)
                    .Where(d => d.UserID == userId && d.CodPedido == codPedido && (d.Status == null || d.Status == false))
                    .Select(d => new PedidoDetalleDto
                    {
                        CodProducto = d.CodProducto,
                        DescripcionProducto = d.Producto != null ? d.Producto.Descripcion ?? string.Empty : string.Empty,
                        Cantidad = (decimal)(d.Cantidad ?? 0),
                        CantBonif = (decimal)(d.CantBonif ?? 0),
                        PrecioLista = (decimal)(d.PrecioLista ?? 0),
                        PrecioVenta = (decimal)(d.PrecioVenta ?? 0),
                        Descuento = (decimal)(d.Descuento ?? 0),
                        Subtotal = (decimal)((d.Cantidad ?? 0) * (d.PrecioVenta ?? 0))
                    })
                    .ToListAsync();

                return Ok(detalles);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener detalles del pedido {UserID}/{CodPedido}", userId, codPedido);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Crea un nuevo pedido con sus detalles
        /// </summary>
        [HttpPost("crear")]
        public async Task<ActionResult<CreatePedidoResponseDto>> CrearPedido([FromBody] CreatePedidoDto createDto)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // Validar que el cliente existe
                var clienteExists = await _context.Clientes.AnyAsync(c => c.CodCliente == createDto.CodCliente);
                if (!clienteExists)
                {
                    return BadRequest(new CreatePedidoResponseDto
                    {
                        Success = false,
                        Message = $"Cliente {createDto.CodCliente} no encontrado"
                    });
                }

                // Validar que hay detalles
                if (createDto.Detalles == null || !createDto.Detalles.Any())
                {
                    return BadRequest(new CreatePedidoResponseDto
                    {
                        Success = false,
                        Message = "El pedido debe tener al menos un producto"
                    });
                }

                // Obtener el próximo código de pedido para este UserID
                const int userId = 1; // Por ahora usamos UserID fijo
                var maxCodPedido = await _context.Pedidos
                    .Where(p => p.UserID == userId)
                    .MaxAsync(p => (int?)p.CodPedido) ?? 0;

                var nuevoCodPedido = maxCodPedido + 1;

                // Crear el pedido
                var pedido = new Models.Pedido
                {
                    UserID = userId,
                    CodPedido = nuevoCodPedido,
                    CodCliente = createDto.CodCliente,
                    CodVendedor = createDto.CodVendedor,
                    NumeroOC = createDto.NumeroOC,
                    CodDireccion = createDto.CodDireccion,
                    TipoPedido = createDto.TipoPedido ?? "Normal",
                    Observaciones = createDto.Observaciones,
                    Descuento = (double)createDto.Descuento,
                    Dates = DateTime.Now,
                    Status = false,
                    Exported = false
                };

                // Deshabilitar triggers temporalmente para evitar error 334
                await _context.Database.ExecuteSqlRawAsync("ALTER TABLE Pedido DISABLE TRIGGER ALL");
                await _context.Database.ExecuteSqlRawAsync("ALTER TABLE PedidoDetalle DISABLE TRIGGER ALL");

                _context.Pedidos.Add(pedido);

                // Crear los detalles
                foreach (var detalle in createDto.Detalles)
                {
                    // Validar que el producto existe
                    var productoExists = await _context.Productos.AnyAsync(p => p.CodProducto == detalle.CodProducto);
                    if (!productoExists)
                    {
                        await transaction.RollbackAsync();
                        return BadRequest(new CreatePedidoResponseDto
                        {
                            Success = false,
                            Message = $"Producto {detalle.CodProducto} no encontrado"
                        });
                    }

                    var pedidoDetalle = new Models.PedidoDetalle
                    {
                        UserID = userId,
                        CodPedido = nuevoCodPedido,
                        CodProducto = detalle.CodProducto,
                        Cantidad = detalle.Cantidad,
                        CantBonif = detalle.CantBonif,
                        PrecioLista = detalle.PrecioLista,
                        PrecioVenta = detalle.PrecioVenta,
                        Descuento = detalle.Descuento,
                        Dates = DateTime.Now,
                        Status = false
                    };

                    _context.PedidoDetalles.Add(pedidoDetalle);
                }

                await _context.SaveChangesAsync();

                // Rehabilitar triggers
                await _context.Database.ExecuteSqlRawAsync("ALTER TABLE Pedido ENABLE TRIGGER ALL");
                await _context.Database.ExecuteSqlRawAsync("ALTER TABLE PedidoDetalle ENABLE TRIGGER ALL");

                await transaction.CommitAsync();

                _logger.LogInformation("Pedido creado exitosamente: UserID={UserID}, CodPedido={CodPedido}", userId, nuevoCodPedido);

                return Ok(new CreatePedidoResponseDto
                {
                    Success = true,
                    Message = "Pedido creado exitosamente",
                    UserID = userId,
                    CodPedido = nuevoCodPedido
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                // Asegurar que los triggers se rehabiliten incluso si hay error
                try
                {
                    await _context.Database.ExecuteSqlRawAsync("ALTER TABLE Pedido ENABLE TRIGGER ALL");
                    await _context.Database.ExecuteSqlRawAsync("ALTER TABLE PedidoDetalle ENABLE TRIGGER ALL");
                }
                catch (Exception triggerEx)
                {
                    _logger.LogError(triggerEx, "Error al rehabilitar triggers");
                }

                _logger.LogError(ex, "Error al crear pedido");
                return StatusCode(500, new CreatePedidoResponseDto
                {
                    Success = false,
                    Message = "Error interno del servidor al crear el pedido"
                });
            }
        }

        /// <summary>
        /// Obtiene productos disponibles para pedidos
        /// </summary>
        [HttpGet("productos-disponibles")]
        public async Task<ActionResult<List<ProductoDisponibleDto>>> GetProductosDisponibles(
            [FromQuery] string? busqueda = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 50)
        {
            try
            {
                var query = _context.Productos
                    .Where(p => p.Status == null || p.Status == false);

                if (!string.IsNullOrEmpty(busqueda))
                {
                    query = query.Where(p =>
                        (p.CodProducto != null && p.CodProducto.Contains(busqueda)) ||
                        (p.Descripcion != null && p.Descripcion.Contains(busqueda)));
                }

                var productos = await query
                    .OrderBy(p => p.Descripcion)
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .Select(p => new ProductoDisponibleDto
                    {
                        CodProducto = p.CodProducto ?? "",
                        Descripcion = p.Descripcion ?? ""
                    })
                    .ToListAsync();

                return Ok(productos);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener productos disponibles");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene las direcciones de entrega de un cliente
        /// </summary>
        [HttpGet("clientes/{codCliente}/direcciones")]
        public async Task<ActionResult<List<ClienteDireccionDto>>> GetClienteDirecciones(string codCliente)
        {
            try
            {
                var direcciones = await _context.ClienteDirecciones
                    .Where(d => d.CodCliente == codCliente && (d.Status == null || d.Status == false))
                    .Select(d => new ClienteDireccionDto
                    {
                        CodDireccion = d.CodDireccion,
                        Direccion = d.Direccion,
                        Status = d.Status
                    })
                    .OrderBy(d => d.CodDireccion)
                    .ToListAsync();

                return Ok(direcciones);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener direcciones del cliente {CodCliente}", codCliente);
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Obtiene información de precio y bonificación para un producto y cliente específico
        /// </summary>
        [HttpPost("producto-info")]
        public async Task<ActionResult<ProductoDisponibleDto>> GetProductoInfo([FromBody] ProductoPrecioRequestDto request)
        {
            try
            {
                var hoy = DateTime.Now;

                // Obtener producto base
                var producto = await _context.Productos
                    .Where(p => p.CodProducto == request.CodProducto && (p.Status == null || p.Status == false))
                    .FirstOrDefaultAsync();

                if (producto == null)
                {
                    return NotFound(new { message = "Producto no encontrado" });
                }

                // Obtener el grupo de precio del cliente
                var cliente = await _context.Clientes
                    .Where(c => c.CodCliente == request.CodCliente && (c.Status == null || c.Status == false))
                    .FirstOrDefaultAsync();

                if (cliente == null)
                {
                    return NotFound(new { message = "Cliente no encontrado" });
                }

                string grupoPrecio = cliente.Precio ?? "";
                string grupoDescuento = cliente.Descuento ?? "";
                string grupoBonificacion = cliente.Bonificacion ?? "";

                _logger.LogInformation($"DEBUG PRICING - Cliente: {request.CodCliente}, Producto: {request.CodProducto}, Cantidad: {request.Cantidad}");
                _logger.LogInformation($"DEBUG PRICING - GrupoPrecio: '{grupoPrecio}', GrupoDescuento: '{grupoDescuento}', GrupoBonificacion: '{grupoBonificacion}'");

                // Primero buscar CUALQUIER precio para este producto (sin filtros de grupo)
                var algunPrecio = await _context.PolComPrecios
                    .Where(p => p.CodProducto == request.CodProducto && (p.Status == null || p.Status == false))
                    .Select(p => new { p.CliPrecioGpoCod, p.CodCliente, p.PrecioTotal })
                    .Take(3)
                    .ToListAsync();
                _logger.LogInformation($"DEBUG PRICING - Ejemplos de precios en BD para producto {request.CodProducto}: {string.Join(", ", algunPrecio.Select(x => $"Grupo:{x.CliPrecioGpoCod ?? "NULL"},Cliente:{x.CodCliente ?? "NULL"},Precio:{x.PrecioTotal}"))}");

                // Buscar precio usando el grupo de precio del cliente
                var precioCliente = await _context.PolComPrecios
                    .Where(p => (p.CliPrecioGpoCod == grupoPrecio || p.CodCliente == request.CodCliente)
                           && p.CodProducto == request.CodProducto
                           && (p.Status == null || p.Status == false)
                           && (p.PrecAplicaDesde == null || p.PrecAplicaDesde <= hoy)
                           && (p.PrecAplicaHasta == null || p.PrecAplicaHasta >= hoy)
                           && (p.CantDesde == null || p.CantDesde <= request.Cantidad)
                           && (p.CantHasta == null || p.CantHasta >= request.Cantidad))
                    .OrderByDescending(p => p.PrecioTotal)
                    .FirstOrDefaultAsync();

                _logger.LogInformation($"DEBUG PRICING - PrecioCliente encontrado: {(precioCliente != null ? "SI" : "NO")}, PrecioTotal: {precioCliente?.PrecioTotal}");
                if (precioCliente != null)
                {
                    _logger.LogInformation($"DEBUG PRICING - Detalle precio encontrado: Grupo={precioCliente.CliPrecioGpoCod}, Cliente={precioCliente.CodCliente}");
                }

                decimal precioLista = 0;

                // Si no se encontró precio específico, buscar el precio MÁS ALTO del producto
                if (precioCliente == null || precioCliente.PrecioTotal == null || precioCliente.PrecioTotal == 0)
                {
                    var precioMaximo = await _context.PolComPrecios
                        .Where(p => p.CodProducto == request.CodProducto
                               && (p.Status == null || p.Status == false)
                               && p.PrecioTotal != null
                               && p.PrecioTotal > 0)
                        .OrderByDescending(p => p.PrecioTotal)
                        .Select(p => p.PrecioTotal)
                        .FirstOrDefaultAsync();

                    if (precioMaximo != null && precioMaximo > 0)
                    {
                        precioLista = (decimal)precioMaximo;
                        _logger.LogInformation($"DEBUG PRICING - Usando precio MÁXIMO del producto: {precioLista}");
                    }
                    else
                    {
                        _logger.LogInformation($"DEBUG PRICING - No se encontró ningún precio para el producto");
                    }
                }
                else
                {
                    precioLista = (decimal)precioCliente.PrecioTotal;
                }
                decimal descuentoPorcentaje = 0;

                // Buscar descuento aplicable usando el grupo de descuento del cliente
                var descuento = await _context.PolComDescuento
                    .Where(d => (d.CliDescGpoCod == grupoDescuento || d.CodCliente == request.CodCliente)
                           && d.CodProducto == request.CodProducto
                           && (d.Status == null || d.Status == false)
                           && (d.DescAplicaDesde == null || d.DescAplicaDesde <= hoy)
                           && (d.DescAplicaHasta == null || d.DescAplicaHasta >= hoy)
                           && (d.CantDesde == null || d.CantDesde <= request.Cantidad)
                           && (d.CantHasta == null || d.CantHasta >= request.Cantidad))
                    .OrderByDescending(d => d.DescTotal)
                    .FirstOrDefaultAsync();

                if (descuento != null && descuento.DescTotal.HasValue)
                {
                    descuentoPorcentaje = (decimal)descuento.DescTotal;
                }

                decimal precioVenta = precioLista * (1 - descuentoPorcentaje / 100);

                // Buscar bonificaciones aplicables usando el grupo de bonificación del cliente
                var bonificacion = await _context.PolComBonifica
                    .Where(b => (b.CliBonGpoCod == grupoBonificacion || b.CodCliente == request.CodCliente)
                           && b.CodProducto == request.CodProducto
                           && (b.Status == null || b.Status == false)
                           && (b.BonAplicaDesde == null || b.BonAplicaDesde <= hoy)
                           && (b.BonAplicaHasta == null || b.BonAplicaHasta >= hoy)
                           && (b.CantMinima == null || b.CantMinima <= request.Cantidad))
                    .FirstOrDefaultAsync();

                int? cantidadBonif = null;
                string? descripcionBonif = null;

                if (bonificacion != null && bonificacion.BonProdCant.HasValue)
                {
                    // Calcular cuántas veces se aplica la bonificación
                    if (bonificacion.CantMultiple.HasValue && bonificacion.CantMultiple > 0)
                    {
                        var multiplos = (int)Math.Floor(request.Cantidad / (decimal)bonificacion.CantMultiple);
                        cantidadBonif = (int)(multiplos * (bonificacion.BonProdCant ?? 0));
                    }
                    else
                    {
                        cantidadBonif = (int)(bonificacion.BonProdCant ?? 0);
                    }

                    descripcionBonif = $"{cantidadBonif} x {bonificacion.BonProdDesc ?? bonificacion.BonProdCode}";
                }

                var result = new ProductoDisponibleDto
                {
                    CodProducto = producto.CodProducto,
                    Descripcion = producto.Descripcion ?? "",
                    ImagenUrl = null, // TODO: Agregar campo de imagen en el futuro
                    PrecioLista = precioLista,
                    PrecioVenta = precioVenta,
                    DescuentoPorcentaje = descuentoPorcentaje,
                    CantidadBonificacion = cantidadBonif,
                    DescripcionBonificacion = descripcionBonif
                };

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al obtener información del producto");
                return StatusCode(500, "Error interno del servidor");
            }
        }

        /// <summary>
        /// Exporta pedidos a Excel
        /// </summary>
        [HttpPost("export-excel")]
        public async Task<IActionResult> ExportToExcel([FromBody] PedidoFilterDto filter)
        {
            try
            {
                var query = _context.Pedidos
                    .Include(p => p.Cliente)
                    .Include(p => p.Vendedor)
                    .Include(p => p.Detalles)
                    .Where(p => p.Status == null || p.Status == false);

                // Apply filters
                if (!string.IsNullOrEmpty(filter.CodCliente))
                    query = query.Where(p => p.CodCliente == filter.CodCliente);

                if (!string.IsNullOrEmpty(filter.CodVendedor))
                    query = query.Where(p => p.CodVendedor == filter.CodVendedor);

                if (filter.FechaDesde.HasValue)
                    query = query.Where(p => p.Dates >= filter.FechaDesde.Value);

                if (filter.FechaHasta.HasValue)
                    query = query.Where(p => p.Dates <= filter.FechaHasta.Value);

                if (!string.IsNullOrEmpty(filter.NumeroOC))
                    query = query.Where(p => p.NumeroOC != null && p.NumeroOC.Contains(filter.NumeroOC));

                if (!string.IsNullOrEmpty(filter.TipoPedido))
                    query = query.Where(p => p.TipoPedido == filter.TipoPedido);

                var pedidosData = await query
                    .OrderByDescending(p => p.Dates)
                    .ToListAsync();

                // Create Excel file
                using var package = new OfficeOpenXml.ExcelPackage();
                var worksheet = package.Workbook.Worksheets.Add("Pedidos");

                // Add headers
                worksheet.Cells[1, 1].Value = "UserID";
                worksheet.Cells[1, 2].Value = "Código Pedido";
                worksheet.Cells[1, 3].Value = "Código Cliente";
                worksheet.Cells[1, 4].Value = "Cliente";
                worksheet.Cells[1, 5].Value = "Código Vendedor";
                worksheet.Cells[1, 6].Value = "Vendedor";
                worksheet.Cells[1, 7].Value = "Fecha";
                worksheet.Cells[1, 8].Value = "Tipo Pedido";
                worksheet.Cells[1, 9].Value = "Número OC";
                worksheet.Cells[1, 10].Value = "Total Items";
                worksheet.Cells[1, 11].Value = "Total Importe";
                worksheet.Cells[1, 12].Value = "Exportado";

                // Style headers
                using (var range = worksheet.Cells[1, 1, 1, 12])
                {
                    range.Style.Font.Bold = true;
                    range.Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    range.Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.LightGray);
                }

                // Add data
                int row = 2;
                foreach (var pedido in pedidosData)
                {
                    worksheet.Cells[row, 1].Value = pedido.UserID;
                    worksheet.Cells[row, 2].Value = pedido.CodPedido;
                    worksheet.Cells[row, 3].Value = pedido.CodCliente ?? "";
                    worksheet.Cells[row, 4].Value = pedido.Cliente?.RazonSocial ?? "";
                    worksheet.Cells[row, 5].Value = pedido.CodVendedor ?? "";
                    worksheet.Cells[row, 6].Value = pedido.Vendedor?.Nombre ?? "";
                    worksheet.Cells[row, 7].Value = pedido.Dates?.ToString("dd/MM/yyyy") ?? "";
                    worksheet.Cells[row, 8].Value = pedido.TipoPedido ?? "";
                    worksheet.Cells[row, 9].Value = pedido.NumeroOC ?? "";
                    worksheet.Cells[row, 10].Value = pedido.Detalles?.Count(d => d.Status == null || d.Status == false) ?? 0;
                    worksheet.Cells[row, 11].Value = pedido.Detalles?
                        .Where(d => d.Status == null || d.Status == false)
                        .Sum(d => (decimal)((d.Cantidad ?? 0) * (d.PrecioVenta ?? 0))) ?? 0;
                    worksheet.Cells[row, 11].Style.Numberformat.Format = "#,##0.00";
                    worksheet.Cells[row, 12].Value = (pedido.Exported ?? false) ? "Sí" : "No";
                    row++;
                }

                worksheet.Cells.AutoFitColumns();

                // Return file
                var stream = new System.IO.MemoryStream(package.GetAsByteArray());
                var fileName = $"Pedidos_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx";
                return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al exportar pedidos");
                return StatusCode(500, "Error interno del servidor");
            }
        }
    }
}
