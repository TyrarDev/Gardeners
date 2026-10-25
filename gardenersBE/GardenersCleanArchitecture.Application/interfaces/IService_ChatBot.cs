using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_ChatBot
    {
        Task<DTO_ChatBotResponse> ProcessMessageAsync(DTO_ChatBotRequest request);
        IAsyncEnumerable<DTO_StreamChunk> ProcessMessageStreamAsync(DTO_ChatBotRequest request, System.Threading.CancellationToken cancellationToken = default);
        Task<List<DTO_KnowledgeItem>> GetKnowledgeBasesAsync(string? category = null, string? keyword = null);
        Task SeedDefaultKnowledgeIfEmptyAsync();
    }
}
