using AutoMapper;
using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;
using NetOrderBackOffice.API.Repositories;

namespace NetOrderBackOffice.API.Services
{
    public class ClienteService : IClienteService
    {
        private readonly IClienteRepository _repository;
        private readonly IMapper _mapper;
        private readonly NetOrderDbContext _context;

        public ClienteService(IClienteRepository repository, IMapper mapper, NetOrderDbContext context)
        {
            _repository = repository;
            _mapper = mapper;
            _context = context;
        }

        public async Task<IEnumerable<ClienteDto>> GetAllAsync()
        {
            var clientes = await _repository.GetAllAsync();
            return _mapper.Map<IEnumerable<ClienteDto>>(clientes);
        }

        public async Task<(IEnumerable<ClienteDto> clientes, int totalCount)> GetFilteredAsync(ClienteFilterDto filter)
        {
            var (clientes, totalCount) = await _repository.GetFilteredAsync(filter);
            var clientesDto = _mapper.Map<IEnumerable<ClienteDto>>(clientes);
            return (clientesDto, totalCount);
        }

        public async Task<ClienteDto?> GetByIdAsync(string codCliente)
        {
            var cliente = await _repository.GetByIdWithDetailsAsync(codCliente);
            return cliente == null ? null : _mapper.Map<ClienteDto>(cliente);
        }

        public async Task<ClienteDto> CreateAsync(ClienteCreateDto clienteDto)
        {
            var exists = await _repository.ExistsAsync(clienteDto.CodCliente);
            if (exists)
            {
                throw new InvalidOperationException($"El cliente con código {clienteDto.CodCliente} ya existe.");
            }

            var cliente = _mapper.Map<Cliente>(clienteDto);
            var createdCliente = await _repository.CreateAsync(cliente);

            return _mapper.Map<ClienteDto>(createdCliente);
        }

        public async Task<ClienteDto> UpdateAsync(string codCliente, ClienteUpdateDto clienteDto)
        {
            var cliente = await _repository.GetByIdAsync(codCliente);
            if (cliente == null)
            {
                throw new KeyNotFoundException($"Cliente con código {codCliente} no encontrado.");
            }

            _mapper.Map(clienteDto, cliente);
            var updatedCliente = await _repository.UpdateAsync(cliente);

            return _mapper.Map<ClienteDto>(updatedCliente);
        }

        public async Task<bool> DeleteAsync(string codCliente)
        {
            return await _repository.DeleteAsync(codCliente);
        }

        public async Task<CuentaCorrienteDto> GetCuentaCorrienteAsync(string codCliente)
        {
            var cliente = await _repository.GetByIdAsync(codCliente);
            if (cliente == null)
            {
                throw new KeyNotFoundException($"Cliente con código {codCliente} no encontrado.");
            }

            var documentos = await _repository.GetCuentaCorrienteAsync(codCliente);
            var documentosDto = documentos.Select(d => new DocumentoDto
            {
                ComproTipo = d.ComproTipo,
                NumeroCompro = d.NumeroCompro,
                FechaCompro = d.FechaCompro,
                VenciFecha = d.VenciFecha,
                Importe = d.Importe,
                Saldo = d.Saldo,
                Sucur = d.Sucur,
                ComproCodi = d.ComproCodi,
                Vencido = d.VenciFecha.HasValue && d.VenciFecha.Value < DateTime.Now,
                DiasVencido = d.VenciFecha.HasValue
                    ? (int)(DateTime.Now - d.VenciFecha.Value).TotalDays
                    : 0
            }).ToList();

            var totalDeuda = documentosDto.Sum(d => d.Saldo ?? 0);
            var totalVencido = documentosDto.Where(d => d.Vencido).Sum(d => d.Saldo ?? 0);
            var totalAVencer = documentosDto.Where(d => !d.Vencido).Sum(d => d.Saldo ?? 0);

            return new CuentaCorrienteDto
            {
                CodCliente = codCliente,
                NombreCliente = cliente.Nombre,
                Documentos = documentosDto,
                TotalDeuda = totalDeuda,
                TotalVencido = totalVencido,
                TotalAVencer = totalAVencer
            };
        }

        public async Task<(IEnumerable<ClienteConDeudaDto> clientes, int totalCount)> GetClientesConDeudaAsync(int pageNumber = 1, int pageSize = 20)
        {
            // Delegar al repositorio que ejecuta el stored procedure optimizado
            return await _repository.GetClientesConDeudaAsync(pageNumber, pageSize);
        }

        public async Task<IEnumerable<EficienciaDto>> GetEfficiencyDataAsync(EficienciaFilterDto filter)
        {
            return await _repository.GetEfficiencyDataAsync(filter);
        }

        public async Task<ClienteDashboardDto> GetDashboardAsync(string codCliente)
        {
            var cliente = await _repository.GetByIdAsync(codCliente);
            if (cliente == null)
                throw new KeyNotFoundException($"Cliente con código {codCliente} no encontrado");

            // Obtener cuenta corriente para resumen financiero
            var cuentaCorriente = await GetCuentaCorrienteAsync(codCliente);

            // Obtener información de pedidos
            var pedidosQuery = _context.Pedidos
                .Where(p => p.CodCliente == codCliente && (p.Status == null || p.Status == false));

            var totalPedidos = await pedidosQuery.CountAsync();
            var pedidosPendientes = await pedidosQuery.CountAsync(p => p.Exported == false || p.Exported == null);
            var pedidosEntregados = await pedidosQuery.CountAsync(p => p.Exported == true);
            var ultimoPedido = await pedidosQuery.OrderByDescending(p => p.Dates).Select(p => p.Dates).FirstOrDefaultAsync();

            var pedidosResumen = new PedidosResumenDto
            {
                TotalPedidos = totalPedidos,
                PedidosPendientes = pedidosPendientes,
                PedidosEntregados = pedidosEntregados,
                UltimoPedido = ultimoPedido
            };

            // Obtener información de compras (basado en el total de los pedidos)
            var fechaActual = DateTime.Now;
            var hace12Meses = fechaActual.AddMonths(-12);
            var inicioMesActual = new DateTime(fechaActual.Year, fechaActual.Month, 1);
            var inicioMesAnterior = inicioMesActual.AddMonths(-1);
            var finMesAnterior = inicioMesActual.AddDays(-1);

            // Calcular totales de compras directamente desde la base de datos usando join explícito
            var totalComprasAño = await (from pd in _context.PedidoDetalles
                                         join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                                         where p.CodCliente == codCliente &&
                                               (p.Status == null || p.Status == false) &&
                                               p.Dates.HasValue &&
                                               p.Dates.Value >= hace12Meses
                                         select (pd.Cantidad ?? 0) * (pd.PrecioVenta ?? 0) * (1 - (pd.Descuento ?? 0) / 100))
                                        .SumAsync();

            var compraMesActual = await (from pd in _context.PedidoDetalles
                                         join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                                         where p.CodCliente == codCliente &&
                                               (p.Status == null || p.Status == false) &&
                                               p.Dates.HasValue &&
                                               p.Dates.Value >= inicioMesActual
                                         select (pd.Cantidad ?? 0) * (pd.PrecioVenta ?? 0) * (1 - (pd.Descuento ?? 0) / 100))
                                        .SumAsync();

            var compraMesAnterior = await (from pd in _context.PedidoDetalles
                                           join p in _context.Pedidos on new { pd.UserID, pd.CodPedido } equals new { p.UserID, p.CodPedido }
                                           where p.CodCliente == codCliente &&
                                                 (p.Status == null || p.Status == false) &&
                                                 p.Dates.HasValue &&
                                                 p.Dates.Value >= inicioMesAnterior &&
                                                 p.Dates.Value <= finMesAnterior
                                           select (pd.Cantidad ?? 0) * (pd.PrecioVenta ?? 0) * (1 - (pd.Descuento ?? 0) / 100))
                                          .SumAsync();

            var promedioMensual = totalComprasAño / 12;

            var comprasResumen = new ComprasResumenDto
            {
                TotalCompras = (decimal)totalComprasAño,
                PromedioMensual = (decimal)promedioMensual,
                MesActual = (decimal)compraMesActual,
                MesAnterior = (decimal)compraMesAnterior
            };

            // Calcular límite de crédito y crédito disponible
            decimal limiteCredito = 100000m; // TODO: obtener de la tabla real
            decimal creditoDisponible = limiteCredito - (decimal)cuentaCorriente.TotalDeuda;

            return new ClienteDashboardDto
            {
                Cliente = new ClienteInfoDto
                {
                    CodCliente = cliente.CodCliente,
                    Nombre = cliente.Nombre ?? string.Empty,
                    Direccion = cliente.CalleNum,
                    Telefono = cliente.Telefono,
                    Email = cliente.Mail,
                    Vendedor = cliente.CodVendedor
                },
                ResumenFinanciero = new ResumenFinancieroDto
                {
                    TotalDeuda = (decimal)cuentaCorriente.TotalDeuda,
                    TotalVencido = (decimal)cuentaCorriente.TotalVencido,
                    TotalAVencer = (decimal)cuentaCorriente.TotalAVencer,
                    LimiteCredito = limiteCredito,
                    CreditoDisponible = creditoDisponible
                },
                Pedidos = pedidosResumen,
                Compras = comprasResumen
            };
        }
    }
}
