using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.Models;
using NetOrderBackOffice.API.DTOs;

namespace NetOrderBackOffice.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VendedoresController : ControllerBase
    {
        private readonly NetOrderDbContext _context;

        public VendedoresController(NetOrderDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Vendedor>>> GetAll()
        {
            return await _context.Vendedores
                .Where(v => v.Status == null || v.Status == false)
                .OrderBy(v => v.Nombre)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Vendedor>> GetById(string id)
        {
            var vendedor = await _context.Vendedores.FindAsync(id);

            if (vendedor == null)
            {
                return NotFound();
            }

            return vendedor;
        }

        [HttpGet("{codVendedor}/dashboard")]
        public async Task<ActionResult<VendedorDashboardDto>> GetDashboard(string codVendedor)
        {
            // Verificar que el vendedor existe
            var vendedor = await _context.Vendedores.FindAsync(codVendedor);
            if (vendedor == null)
            {
                return NotFound($"Vendedor {codVendedor} no encontrado");
            }

            // Fecha de hace 12 meses
            var hace12Meses = DateTime.Now.AddMonths(-12);

            // 1. Información del vendedor
            var vendedorInfo = new VendedorInfoDto
            {
                CodVendedor = vendedor.CodVendedor,
                Nombre = vendedor.Nombre ?? string.Empty,
                Email = vendedor.Email,
                Telefono = vendedor.Telefono,
                CodLab = vendedor.CodLab
            };

            // 2. Calcular métricas generales
            var pedidos = await _context.Pedidos
                .Where(p => p.CodVendedor == codVendedor &&
                           (p.Status == null || p.Status == false) &&
                           p.Dates.HasValue &&
                           p.Dates.Value >= hace12Meses)
                .ToListAsync();

            var totalPedidos = pedidos.Count;

            // Calcular total de ventas desde PedidoDetalles
            var totalVentas = await (from pd in _context.PedidoDetalles
                                    join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                                    where p.CodVendedor == codVendedor &&
                                          (p.Status == null || p.Status == false) &&
                                          p.Dates.HasValue &&
                                          p.Dates.Value >= hace12Meses
                                    select (decimal)((pd.Cantidad ?? 0) * (pd.PrecioVenta ?? 0) * (1 - (pd.Descuento ?? 0) / 100)))
                                   .SumAsync();

            var ticketPromedio = totalPedidos > 0 ? totalVentas / totalPedidos : 0;

            // Clientes únicos activos
            var clientesActivos = await _context.Pedidos
                .Where(p => p.CodVendedor == codVendedor &&
                           (p.Status == null || p.Status == false) &&
                           p.Dates.HasValue &&
                           p.Dates.Value >= hace12Meses)
                .Select(p => p.CodCliente)
                .Distinct()
                .CountAsync();

            // Pedidos pendientes (sin exportar)
            var pedidosPendientes = await _context.Pedidos
                .Where(p => p.CodVendedor == codVendedor &&
                           (p.Exported == null || p.Exported == false) &&
                           (p.Status == null || p.Status == false))
                .CountAsync();

            // Tasa de conversión (simulada - podría calcularse con visitas)
            var tasaConversion = clientesActivos > 0 ? (decimal)totalPedidos / clientesActivos * 100 : 0;

            var metricas = new VendedorMetricasDto
            {
                TotalVentas = totalVentas,
                TotalPedidos = totalPedidos,
                TicketPromedio = ticketPromedio,
                ClientesActivos = clientesActivos,
                PedidosPendientes = pedidosPendientes,
                TasaConversion = tasaConversion
            };

            // 3. Ventas mensuales (últimos 12 meses)
            var ventasMensuales = await (from p in _context.Pedidos
                                        join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido }
                                        where p.CodVendedor == codVendedor &&
                                              (p.Status == null || p.Status == false) &&
                                              p.Dates.HasValue &&
                                              p.Dates.Value >= hace12Meses
                                        group new { p, pd } by new { p.Dates.Value.Year, p.Dates.Value.Month } into g
                                        select new VentaMensualDto
                                        {
                                            Año = g.Key.Year,
                                            Mes = g.Key.Month,
                                            NombreMes = new DateTime(g.Key.Year, g.Key.Month, 1).ToString("MMM yyyy"),
                                            Ventas = g.Sum(x => (decimal)((x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0) * (1 - (x.pd.Descuento ?? 0) / 100))),
                                            Pedidos = g.Select(x => x.p.CodPedido).Distinct().Count()
                                        })
                                       .OrderBy(v => v.Año).ThenBy(v => v.Mes)
                                       .ToListAsync();

            // Asegurar que tenemos 12 meses (rellenar meses sin ventas con 0)
            var ventasMensualesCompletas = new List<VentaMensualDto>();
            for (int i = 11; i >= 0; i--)
            {
                var fecha = DateTime.Now.AddMonths(-i);
                var venta = ventasMensuales.FirstOrDefault(v => v.Año == fecha.Year && v.Mes == fecha.Month);
                if (venta != null)
                {
                    ventasMensualesCompletas.Add(venta);
                }
                else
                {
                    ventasMensualesCompletas.Add(new VentaMensualDto
                    {
                        Año = fecha.Year,
                        Mes = fecha.Month,
                        NombreMes = fecha.ToString("MMM yyyy"),
                        Ventas = 0,
                        Pedidos = 0
                    });
                }
            }

            // 4. Performance
            // Ranking (comparar con otros vendedores)
            var todosVendedores = await (from v in _context.Vendedores
                                        join p in _context.Pedidos on v.CodVendedor equals p.CodVendedor into pedidosGroup
                                        from p in pedidosGroup.DefaultIfEmpty()
                                        join pd in _context.PedidoDetalles on new { p.UserID, p.CodPedido } equals new { pd.UserID, pd.CodPedido } into detallesGroup
                                        from pd in detallesGroup.DefaultIfEmpty()
                                        where (p == null || ((p.Status == null || p.Status == false) &&
                                                            p.Dates.HasValue &&
                                                            p.Dates.Value >= hace12Meses))
                                        group new { v, pd } by v.CodVendedor into g
                                        select new
                                        {
                                            CodVendedor = g.Key,
                                            TotalVentas = g.Sum(x => x.pd != null ? (decimal)((x.pd.Cantidad ?? 0) * (x.pd.PrecioVenta ?? 0) * (1 - (x.pd.Descuento ?? 0) / 100)) : 0)
                                        })
                                       .OrderByDescending(x => x.TotalVentas)
                                       .ToListAsync();

            var ranking = todosVendedores.FindIndex(v => v.CodVendedor == codVendedor) + 1;
            var totalVendedores = todosVendedores.Count;

            // Días desde último pedido
            var ultimoPedido = await _context.Pedidos
                .Where(p => p.CodVendedor == codVendedor &&
                           (p.Status == null || p.Status == false) &&
                           p.Dates.HasValue)
                .OrderByDescending(p => p.Dates)
                .FirstOrDefaultAsync();

            int? diasUltimoPedido = ultimoPedido?.Dates.HasValue == true
                ? (int)(DateTime.Now - ultimoPedido.Dates.Value).TotalDays
                : null;

            // Racha activa (días consecutivos con al menos 1 pedido)
            var fechasConPedidos = await _context.Pedidos
                .Where(p => p.CodVendedor == codVendedor &&
                           (p.Status == null || p.Status == false) &&
                           p.Dates.HasValue)
                .Select(p => p.Dates.Value.Date)
                .Distinct()
                .OrderByDescending(d => d)
                .ToListAsync();

            int rachaActiva = 0;
            DateTime fechaEsperada = DateTime.Now.Date;
            foreach (var fecha in fechasConPedidos)
            {
                if (fecha == fechaEsperada || fecha == fechaEsperada.AddDays(-1))
                {
                    rachaActiva++;
                    fechaEsperada = fecha.AddDays(-1);
                }
                else
                {
                    break;
                }
            }

            var performance = new VendedorPerformanceDto
            {
                Ranking = ranking,
                TotalVendedores = totalVendedores,
                DiasUltimoPedido = diasUltimoPedido,
                RachaActivaDias = rachaActiva
            };

            // 5. Construir respuesta final
            var dashboard = new VendedorDashboardDto
            {
                Vendedor = vendedorInfo,
                Metricas = metricas,
                VentasMensuales = ventasMensualesCompletas,
                Performance = performance
            };

            return Ok(dashboard);
        }
    }
}
