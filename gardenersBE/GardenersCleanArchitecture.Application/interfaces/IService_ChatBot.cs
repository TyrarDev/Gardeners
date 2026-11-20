using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IChatRealtimeNotifier
    {
        Task NotifyConversationUpdatedAsync(DTO_ChatRealtimeUpdate update);
    }

    public interface IService_ChatBot
    {
        Task<DTO_ChatBotResponse> ProcessMessageAsync(DTO_ChatBotRequest request, Guid? userId = null, string? ipAddress = null);
        IAsyncEnumerable<DTO_StreamChunk> ProcessMessageStreamAsync(DTO_ChatBotRequest request, Guid? userId = null, string? ipAddress = null, System.Threading.CancellationToken cancellationToken = default);
        Task<List<DTO_KnowledgeItem>> GetKnowledgeBasesAsync(string? category = null, string? keyword = null);
        Task SeedDefaultKnowledgeIfEmptyAsync();
        Task<object> GetAdminChatSessionsAsync(string? keyword = null, int page = 1, int pageSize = 20);
        Task<DTO_AdminChatSessionDetail?> GetAdminChatSessionDetailAsync(Guid sessionId);
        Task<bool> DeleteAdminChatSessionAsync(Guid sessionId);
    }
}
