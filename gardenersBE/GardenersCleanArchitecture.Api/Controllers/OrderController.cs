using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [ApiController]
    [Route("api/orders")]
    public class OrderController : ControllerBase
    {
        private readonly IService_Order _orderService;

        public OrderController(IService_Order orderService)
        {
            _orderService = orderService;
        }

        [HttpGet("history")]
        public async Task<ActionResult<ResponseKeysetPagination<OrderHistoryDto>>> GetOrderHistory(
            [FromQuery] string? cursor = null,
            [FromQuery] int pageSize = 5,
            [FromQuery] bool backward = false)
        {
            Guid? userId = null;
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (!string.IsNullOrEmpty(userIdClaim) && Guid.TryParse(userIdClaim, out var parsedGuid))
            {
                userId = parsedGuid;
            }

            var request = new KeysetPaginationRequest
            {
                Cursor = cursor,
                PageSize = pageSize,
                Backward = backward
            };

            var result = await _orderService.GetOrderHistoryKeysetAsync(userId, request);
            return Ok(result);
        }
    }
}
