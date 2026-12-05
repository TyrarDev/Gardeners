using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using Microsoft.AspNetCore.Authorization;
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

        private Guid? GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (!string.IsNullOrEmpty(userIdClaim) && Guid.TryParse(userIdClaim, out var parsedGuid))
            {
                return parsedGuid;
            }

            return null;
        }

        // RESTful: GET /api/orders
        [HttpGet]
        public async Task<ActionResult<ResponseKeysetPagination<OrderHistoryDto>>> GetOrders(
            [FromQuery] string? cursor = null,
            [FromQuery] int pageSize = 5,
            [FromQuery] bool backward = false,
            [FromQuery] string? status = null,
            [FromQuery] string? keyword = null)
        {
            var request = new KeysetPaginationRequest
            {
                Cursor = cursor,
                PageSize = pageSize,
                Backward = backward
            };

            var result = await _orderService.GetOrderHistoryKeysetAsync(GetCurrentUserId(), request, status, keyword);
            return Ok(result);
        }

        // Backward-compatible: GET /api/orders/history
        [HttpGet("history")]
        public async Task<ActionResult<ResponseKeysetPagination<OrderHistoryDto>>> GetOrderHistory(
            [FromQuery] string? cursor = null,
            [FromQuery] int pageSize = 5,
            [FromQuery] bool backward = false,
            [FromQuery] string? status = null,
            [FromQuery] string? keyword = null)
        {
            var request = new KeysetPaginationRequest
            {
                Cursor = cursor,
                PageSize = pageSize,
                Backward = backward
            };

            var result = await _orderService.GetOrderHistoryKeysetAsync(GetCurrentUserId(), request, status, keyword);
            return Ok(result);
        }

        // RESTful: POST /api/orders
        [HttpPost]
        public async Task<ActionResult<ResponseObject<OrderHistoryDto>>> CreateOrder([FromBody] CreateOrderRequest request)
        {
            var response = await _orderService.CreateOrderAsync(GetCurrentUserId(), request);
            return StatusCode(response.Status, response);
        }

        // RESTful: GET /api/orders/{id}
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ResponseObject<OrderHistoryDto>>> GetOrderById(Guid id)
        {
            var response = await _orderService.GetOrderByIdAsync(id);
            return StatusCode(response.Status, response);
        }

        // RESTful: PATCH /api/orders/{id}/status
        [HttpPatch("{id:guid}/status")]
        public async Task<ActionResult<ResponseObject<OrderHistoryDto>>> UpdateOrderStatus(
            Guid id,
            [FromBody] UpdateOrderStatusDto dto)
        {
            var response = await _orderService.UpdateOrderStatusAsync(id, dto);
            return StatusCode(response.Status, response);
        }

        [HttpGet("/api/admin/orders")]
        [Infrastructure.RequirePermission("orders.view", "dashboard.view")]
        public async Task<IActionResult> GetAllOrdersAdmin(
            [FromQuery] string? status = null,
            [FromQuery] string? keyword = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 50)
        {
            var res = await _orderService.GetAllOrdersAdminAsync(status, keyword, page, pageSize);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("/api/admin/orders/{id:guid}/status")]
        [Infrastructure.RequirePermission("orders.manage")]
        public async Task<IActionResult> UpdateOrderStatusAdmin(Guid id, [FromBody] OrderStatusUpdateDto dto)
        {
            var res = await _orderService.UpdateOrderStatusAdminAsync(id, dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpDelete("/api/admin/orders/{id:guid}")]
        [Infrastructure.RequirePermission("orders.manage")]
        public async Task<IActionResult> DeleteOrderAdmin(Guid id)
        {
            var res = await _orderService.DeleteOrderAdminAsync(id);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}
