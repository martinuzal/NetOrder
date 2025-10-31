using NetOrderBackOffice.API.DTOs;

namespace NetOrderBackOffice.API.Services
{
    public interface IClienteService
    {
        Task<IEnumerable<ClienteDto>> GetAllAsync();
        Task<(IEnumerable<ClienteDto> clientes, int totalCount)> GetFilteredAsync(ClienteFilterDto filter);
        Task<ClienteDto?> GetByIdAsync(string codCliente);
        Task<ClienteDto> CreateAsync(ClienteCreateDto clienteDto);
        Task<ClienteDto> UpdateAsync(string codCliente, ClienteUpdateDto clienteDto);
        Task<bool> DeleteAsync(string codCliente);
        Task<CuentaCorrienteDto> GetCuentaCorrienteAsync(string codCliente);
        Task<(IEnumerable<ClienteConDeudaDto> clientes, int totalCount)> GetClientesConDeudaAsync(int pageNumber = 1, int pageSize = 20);
        Task<IEnumerable<EficienciaDto>> GetEfficiencyDataAsync(EficienciaFilterDto filter);
        Task<ClienteDashboardDto> GetDashboardAsync(string codCliente);
    }
}
