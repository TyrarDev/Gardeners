using System;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_ProductReview
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public Guid UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class DTO_CreateReview
    {
        public int Rating { get; set; } = 5;
        public string Comment { get; set; } = string.Empty;
        public string? UserName { get; set; }
    }
}
