namespace NetOrderBackOffice.API.DTOs
{
    public class BancoDto
    {
        public string Code { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class BancoCreateDto
    {
        public string Code { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class BancoUpdateDto
    {
        public string Description { get; set; } = string.Empty;
    }
}
