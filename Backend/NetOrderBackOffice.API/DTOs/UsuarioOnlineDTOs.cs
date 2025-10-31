namespace NetOrderBackOffice.API.DTOs
{
    public class UsuarioOnlineDto
    {
        public int Code { get; set; }
        public string? Name { get; set; }
        public string? Mail { get; set; }
    }

    public class UsuarioOnlineCreateDto
    {
        public string? Name { get; set; }
        public string? Password { get; set; }
        public string? Mail { get; set; }
    }

    public class UsuarioOnlineUpdateDto
    {
        public string? Name { get; set; }
        public string? Password { get; set; }
        public string? Mail { get; set; }
    }
}
