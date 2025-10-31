using Microsoft.EntityFrameworkCore;
using NetOrderBackOffice.API.Data;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Repositories
{
    public class ClienteRepository : IClienteRepository
    {
        private readonly NetOrderDbContext _context;

        public ClienteRepository(NetOrderDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Cliente>> GetAllAsync()
        {
            return await _context.Clientes
                .Include(c => c.Vendedor)
                .Where(c => c.Status == false || c.Status == null)
                .OrderBy(c => c.Nombre)
                .ToListAsync();
        }

        public async Task<(IEnumerable<Cliente> clientes, int totalCount)> GetFilteredAsync(ClienteFilterDto filter)
        {
            var query = _context.Clientes
                .Include(c => c.Vendedor)
                .Where(c => c.Status == false || c.Status == null)
                .AsQueryable();

            // Aplicar filtros
            if (!string.IsNullOrEmpty(filter.CodCliente))
            {
                query = query.Where(c => c.CodCliente.Contains(filter.CodCliente));
            }

            if (!string.IsNullOrEmpty(filter.Nombre))
            {
                query = query.Where(c => c.Nombre != null && c.Nombre.Contains(filter.Nombre));
            }

            if (!string.IsNullOrEmpty(filter.CodVendedor))
            {
                query = query.Where(c => c.CodVendedor == filter.CodVendedor);
            }

            var totalCount = await query.CountAsync();

            // Paginación
            var clientes = await query
                .OrderBy(c => c.Nombre)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToListAsync();

            return (clientes, totalCount);
        }

        public async Task<Cliente?> GetByIdAsync(string codCliente)
        {
            return await _context.Clientes
                .Include(c => c.Vendedor)
                .FirstOrDefaultAsync(c => c.CodCliente == codCliente);
        }

        public async Task<Cliente?> GetByIdWithDetailsAsync(string codCliente)
        {
            return await _context.Clientes
                .Include(c => c.Vendedor)
                .Include(c => c.Direcciones.Where(d => d.Status == false || d.Status == null))
                .FirstOrDefaultAsync(c => c.CodCliente == codCliente);
        }

        public async Task<Cliente> CreateAsync(Cliente cliente)
        {
            cliente.Status = false;
            cliente.Dates = DateTime.Now;

            _context.Clientes.Add(cliente);
            await _context.SaveChangesAsync();

            return cliente;
        }

        public async Task<Cliente> UpdateAsync(Cliente cliente)
        {
            _context.Entry(cliente).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            return cliente;
        }

        public async Task<bool> DeleteAsync(string codCliente)
        {
            var cliente = await _context.Clientes.FindAsync(codCliente);
            if (cliente == null)
                return false;

            // Soft delete
            cliente.Status = true;
            _context.Entry(cliente).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> ExistsAsync(string codCliente)
        {
            return await _context.Clientes.AnyAsync(c => c.CodCliente == codCliente);
        }

        public async Task<IEnumerable<Documento>> GetCuentaCorrienteAsync(string codCliente)
        {
            return await _context.Documentos
                .Where(d => d.Cliente == codCliente && (d.Status == false || d.Status == null))
                .OrderByDescending(d => d.FechaCompro)
                .ToListAsync();
        }

        public async Task<(IEnumerable<ClienteConDeudaDto> clientes, int totalCount)> GetClientesConDeudaAsync(int pageNumber, int pageSize)
        {
            var sql = "EXEC SP_GetClientesConDeuda @PageNumber = {0}, @PageSize = {1}";

            // Ejecutar el stored procedure y obtener los resultados
            var resultados = await _context.Database
                .SqlQueryRaw<ClienteConDeudaResult>(sql, pageNumber, pageSize)
                .ToListAsync();

            if (!resultados.Any())
            {
                return (new List<ClienteConDeudaDto>(), 0);
            }

            // El TotalCount viene en cada fila del resultado
            var totalCount = resultados.First().TotalCount;

            // Mapear a DTOs
            var clientes = resultados.Select(r => new ClienteConDeudaDto
            {
                CodCliente = r.CodCliente,
                Nombre = r.Nombre,
                Telefono = r.Telefono,
                Mail = r.Mail,
                CalleNum = r.CalleNum,
                Status = r.Status,
                TotalDeuda = r.TotalDeuda,
                TotalVencido = r.TotalVencido,
                TotalAVencer = r.TotalAVencer,
                CantidadDocumentos = r.CantidadDocumentos,
                DiasPromedioVencido = r.DiasPromedioVencido
            }).ToList();

            return (clientes, totalCount);
        }

        public async Task<IEnumerable<EficienciaDto>> GetEfficiencyDataAsync(EficienciaFilterDto filter)
        {
            var sql = @"EXEC Web_Net_GetEfficiencyEntityData_Wrapper
                @entityTypeCode = {0},
                @installCode = {1},
                @clientCode = {2},
                @sellerCode = {3},
                @maxRows = {4},
                @dateFrom = {5},
                @dateTo = {6},
                @webUserCode = {7}";

            var results = await _context.Database
                .SqlQueryRaw<EficienciaDto>(sql,
                    filter.EntityTypeCode,
                    filter.InstallCode,
                    filter.ClientCode,
                    filter.SellerCode,
                    filter.MaxRows,
                    filter.DateFrom,
                    filter.DateTo,
                    filter.WebUserCode)
                .ToListAsync();

            return results;
        }
    }

    // Clase interna para mapear los resultados del stored procedure
    public class ClienteConDeudaResult
    {
        public string CodCliente { get; set; } = string.Empty;
        public string? Nombre { get; set; }
        public string? Telefono { get; set; }
        public string? Mail { get; set; }
        public string? CalleNum { get; set; }
        public bool? Status { get; set; }
        public double TotalDeuda { get; set; }
        public double TotalVencido { get; set; }
        public double TotalAVencer { get; set; }
        public int CantidadDocumentos { get; set; }
        public int DiasPromedioVencido { get; set; }
        public int TotalCount { get; set; }
    }
}
