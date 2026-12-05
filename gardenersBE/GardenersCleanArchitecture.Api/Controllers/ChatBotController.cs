using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [Route("api/chatbot")]
    [ApiController]
    public class ChatBotController : ControllerBase
    {
        private readonly IService_ChatBot _serviceChatBot;

        public ChatBotController(IService_ChatBot serviceChatBot)
        {
            _serviceChatBot = serviceChatBot;
        }

        [HttpPost("ask")]
        public async Task<ActionResult<DTO_ChatBotResponse>> Ask([FromBody] DTO_ChatBotRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Message) && string.IsNullOrWhiteSpace(request.ImageBase64))
            {
                return BadRequest(new { message = "Nội dung câu hỏi hoặc hình ảnh không được để trống." });
            }

            var response = await _serviceChatBot.ProcessMessageAsync(request, GetCurrentUserId(), GetClientIp());
            return Ok(response);
        }

        [HttpPost("ask-stream")]
        public async Task AskStream([FromBody] DTO_ChatBotRequest request, System.Threading.CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Message) && string.IsNullOrWhiteSpace(request.ImageBase64))
            {
                Response.StatusCode = 400;
                await Response.WriteAsync("Nội dung câu hỏi hoặc hình ảnh không được để trống.", cancellationToken);
                return;
            }

            Response.ContentType = "text/event-stream; charset=utf-8";
            Response.Headers.Append("Cache-Control", "no-cache, no-transform");
            Response.Headers.Append("Connection", "keep-alive");
            Response.Headers.Append("X-Accel-Buffering", "no");

            var options = new System.Text.Json.JsonSerializerOptions
            {
                PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase
            };

            await foreach (var chunk in _serviceChatBot.ProcessMessageStreamAsync(request, GetCurrentUserId(), GetClientIp(), cancellationToken))
            {
                var json = System.Text.Json.JsonSerializer.Serialize(chunk, options);
                await Response.WriteAsync($"data: {json}\n\n", cancellationToken);
                await Response.Body.FlushAsync(cancellationToken);
            }
        }

        [HttpGet("knowledge")]
        public async Task<ActionResult<List<DTO_KnowledgeItem>>> GetKnowledge([FromQuery] string? category = null, [FromQuery] string? keyword = null)
        {
            var items = await _serviceChatBot.GetKnowledgeBasesAsync(category, keyword);
            return Ok(items);
        }

        [HttpPost("seed")]
        public async Task<IActionResult> SeedKnowledge()
        {
            await _serviceChatBot.SeedDefaultKnowledgeIfEmptyAsync();
            return Ok(new { message = "Đã khởi tạo tri thức tài liệu nội bộ thành công." });
        }

        [HttpGet("quick-prompts")]
        public ActionResult<List<object>> GetQuickPrompts()
        {
            var prompts = new List<object>
            {
                new { text = "Cây Monstera bị vàng lá, thối rễ phải làm sao?", category = "Kiểng lá" },
                new { text = "Cách ươm mầm hạt giống cà chua bi nảy mầm nhanh?", category = "Hạt giống" },
                new { text = "Công thức pha dầu Neem trị bọ trĩ, rệp sáp?", category = "Sâu bệnh" },
                new { text = "Chính sách đổi trả cây giống và freeship?", category = "Chính sách" },
                new { text = "Hệ thống tưới tự động IoT hoạt động như thế nào?", category = "Thiết bị" }
            };
            return Ok(prompts);
        }

        [HttpGet("/api/admin/chatbot/sessions")]
        [Infrastructure.RequirePermission("conversations.view")]
        public async Task<IActionResult> GetAdminSessions(
            [FromQuery] string? keyword = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var result = await _serviceChatBot.GetAdminChatSessionsAsync(keyword, page, pageSize);
            return Ok(result);
        }

        [HttpGet("/api/admin/chatbot/sessions/{id:guid}")]
        [Infrastructure.RequirePermission("conversations.view")]
        public async Task<IActionResult> GetAdminSessionDetail(Guid id)
        {
            var detail = await _serviceChatBot.GetAdminChatSessionDetailAsync(id);
            if (detail == null) return NotFound(new { message = "Không tìm thấy phiên hội thoại." });
            return Ok(detail);
        }

        [HttpDelete("/api/admin/chatbot/sessions/{id:guid}")]
        [Infrastructure.RequirePermission("conversations.manage")]
        public async Task<IActionResult> DeleteAdminSession(Guid id)
        {
            var deleted = await _serviceChatBot.DeleteAdminChatSessionAsync(id);
            if (!deleted) return NotFound(new { message = "Không tìm thấy phiên hội thoại." });
            return Ok(new { success = true, message = "Đã xóa phiên hội thoại." });
        }

        private Guid? GetCurrentUserId()
        {
            var val = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(val, out var uid) ? uid : null;
        }

        private string? GetClientIp()
        {
            var forwarded = Request.Headers["X-Forwarded-For"].ToString();
            if (!string.IsNullOrWhiteSpace(forwarded))
            {
                return forwarded.Split(',')[0].Trim();
            }
            var ip = HttpContext.Connection.RemoteIpAddress;
            if (ip == null) return null;
            return ip.IsIPv4MappedToIPv6 ? ip.MapToIPv4().ToString() : ip.ToString();
        }
    }
}
