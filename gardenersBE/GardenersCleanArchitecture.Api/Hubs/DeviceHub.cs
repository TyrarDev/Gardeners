using System;
using System.Security.Claims;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace GardenersCleanArchitecture.Api.Hubs
{
    [Authorize]
    public class DeviceHub : Hub
    {
        public override async Task OnConnectedAsync()
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? Context.User?.FindFirst("sub")?.Value;

            if (!string.IsNullOrEmpty(userId))
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
            }

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? Context.User?.FindFirst("sub")?.Value;

            if (!string.IsNullOrEmpty(userId))
            {
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user_{userId}");
            }

            await base.OnDisconnectedAsync(exception);
        }
    }

    public class OrderRealtimeNotifier : IOrderRealtimeNotifier
    {
        private readonly IHubContext<DeviceHub> _hubContext;

        public OrderRealtimeNotifier(IHubContext<DeviceHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public Task NotifyOrderStatusChangedAsync(
            Guid userId,
            Guid orderId,
            string orderCode,
            string orderStatus,
            string paymentStatus)
        {
            return _hubContext.Clients.Group($"user_{userId}").SendAsync("OrderStatusChanged", new
            {
                orderId = orderId.ToString(),
                orderCode,
                orderStatus,
                paymentStatus,
                updatedAt = DateTime.UtcNow
            });
        }
    }
}
