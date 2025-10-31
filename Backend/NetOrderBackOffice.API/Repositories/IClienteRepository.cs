using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Repositories
{
    public interface IClienteRepository
    {
        Task<IEnumerable<Cliente>> GetAllAsync();
        Task<(IEnumerable<Cliente> clientes, int totalCount)> GetFilteredAsync(ClienteFilterDto filter);
        Task<Cliente?> GetByIdAsync(string codCliente);
        Task<Cliente?> GetByIdWithDetailsAsync(string codCliente);
        Task<Cliente> CreateAsync(Cliente cliente);
        Task<Cliente> UpdateAsync(Cliente cliente);
        Task<bool> DeleteAsync(string codCliente);
        Task<bool> ExistsAsync(string codCliente);
        Task<IEnumerable<Documento>> GetCuentaCorrienteAsync(string codCliente);
        Task<(IEnumerable<ClienteConDeudaDto> clientes, int totalCount)> GetClientesConDeudaAsync(int pageNumber, int pageSize);
        Task<IEnumerable<EficienciaDto>> GetEfficiencyDataAsync(EficienciaFilterDto filter);
    }
}
