using AutoMapper;
using NetOrderBackOffice.API.DTOs;
using NetOrderBackOffice.API.Models;

namespace NetOrderBackOffice.API.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Cliente mappings
            CreateMap<Cliente, ClienteDto>()
                .ForMember(dest => dest.NombreVendedor, opt => opt.MapFrom(src => src.Vendedor != null ? src.Vendedor.Nombre : null))
                .ForMember(dest => dest.Direcciones, opt => opt.MapFrom(src => src.Direcciones));

            CreateMap<ClienteCreateDto, Cliente>();

            CreateMap<ClienteUpdateDto, Cliente>()
                .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

            // ClienteDireccion mappings
            CreateMap<ClienteDireccion, ClienteDireccionDto>();
            CreateMap<ClienteDireccionDto, ClienteDireccion>();
        }
    }
}
