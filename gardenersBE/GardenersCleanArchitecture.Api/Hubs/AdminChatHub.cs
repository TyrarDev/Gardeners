using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Api.Hubs
{
    [Authorize(Roles = "Admin")]
    public class AdminChatHub : Hub
    {
    }

    public class ChatRealtimeNotifier : IChatRealtimeNotifier
    {
        private readonly IHubContext<AdminChatHub> _hubContext;

        public ChatRealtimeNotifier(IHubContext<AdminChatHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public Task NotifyConversationUpdatedAsync(DTO_ChatRealtimeUpdate update)
        {
            return _hubContext.Clients.All.SendAsync("ConversationUpdated", update);
        }
    }
}

