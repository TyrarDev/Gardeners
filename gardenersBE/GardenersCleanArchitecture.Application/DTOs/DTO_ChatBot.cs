using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_ChatMessage
    {
        public string Role { get; set; } = "user"; // "user" or "model"
        public string Content { get; set; } = string.Empty;
    }

    public class DTO_ChatBotRequest
    {
        public string Message { get; set; } = string.Empty;
        public string? SessionToken { get; set; }
        public string? ImageBase64 { get; set; }
        public string? ImageMimeType { get; set; }
        public string? ImageUrl { get; set; }
        public List<DTO_ChatMessage>? History { get; set; } = new();
        public bool? EnableWebSearch { get; set; } = true;
    }

    public class DTO_ChatSource
    {
        public string Type { get; set; } = "document"; // "document" or "web"
        public string Title { get; set; } = string.Empty;
        public string? Snippet { get; set; }
        public string? Url { get; set; }
    }

    public class DTO_RecommendedProduct
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? ImageUrl { get; set; }
        public string? CategoryName { get; set; }
        public string? Description { get; set; }
        public string? UsageInstruction { get; set; }
        public string? VariantsSummary { get; set; }
    }

    public class DTO_ChatBotResponse
    {
        public string Reply { get; set; } = string.Empty;
        public List<DTO_ChatSource> Sources { get; set; } = new();
        public List<DTO_RecommendedProduct> RecommendedProducts { get; set; } = new();
        public bool UsedInternalKnowledge { get; set; }
        public bool UsedGoogleSearch { get; set; }
        public List<string> SuggestedFollowUps { get; set; } = new();
    }

    public class DTO_KnowledgeItem
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? Category { get; set; }
        public string? Source { get; set; }
        public bool IsActive { get; set; }
    }

    public class DTO_StreamChunk
    {
        public string Type { get; set; } = "chunk"; // "chunk", "meta", "done", "error"
        public string? Text { get; set; }
        public List<DTO_ChatSource>? Sources { get; set; }
        public List<DTO_RecommendedProduct>? RecommendedProducts { get; set; }
        public List<string>? SuggestedFollowUps { get; set; }
        public bool? UsedInternalKnowledge { get; set; }
        public bool? UsedGoogleSearch { get; set; }
    }

    public class DTO_AdminChatSessionItem
    {
        public Guid Id { get; set; }
        public string SessionToken { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public Guid? UserId { get; set; }
        public string UserName { get; set; } = "Khách vãng lai";
        public string? UserEmail { get; set; }
        public string? IpAddress { get; set; }
        public int MessageCount { get; set; }
        public string LastMessage { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime LastActivityAt { get; set; }
    }

    public class DTO_AdminChatMessageItem
    {
        public Guid Id { get; set; }
        public string Role { get; set; } = "user";
        public string Contents { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class DTO_AdminChatSessionDetail
    {
        public Guid Id { get; set; }
        public string SessionToken { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string UserName { get; set; } = "Khách vãng lai";
        public string? UserEmail { get; set; }
        public string? IpAddress { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<DTO_AdminChatMessageItem> Messages { get; set; } = new();
    }

    public class DTO_ChatRealtimeUpdate
    {
        public DTO_AdminChatSessionItem Session { get; set; } = new();
        public List<DTO_AdminChatMessageItem> NewMessages { get; set; } = new();
    }
}
