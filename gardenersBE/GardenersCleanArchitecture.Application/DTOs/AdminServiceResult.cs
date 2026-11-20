namespace GardenersCleanArchitecture.Application.interfaces
{
    public record AdminServiceResult(
        bool Success,
        int StatusCode = 200,
        object? Payload = null);
}

