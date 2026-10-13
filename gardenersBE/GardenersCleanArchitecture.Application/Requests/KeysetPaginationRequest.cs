namespace GardenersCleanArchitecture.Application.Requests
{
    public class KeysetPaginationRequest
    {
        public string? Cursor { get; set; }
        public int PageSize { get; set; } = 5;
        public bool Backward { get; set; } = false;
    }
}
