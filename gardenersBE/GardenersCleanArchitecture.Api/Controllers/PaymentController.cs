using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [ApiController]
    [Route("api/payment/payos")]
    public class PaymentController : ControllerBase
    {
        private readonly IService_PayOS _payOsService;

        public PaymentController(IService_PayOS payOsService)
        {
            _payOsService = payOsService;
        }

        /// <summary>
        /// Tạo link thanh toán PayOS VietQR
        /// </summary>
        [HttpPost("create-link")]
        public async Task<ActionResult<ResponseObject<PayOSPaymentData>>> CreatePaymentLink([FromBody] CreatePayOSPaymentRequest request)
        {
            var result = await _payOsService.CreatePaymentLinkAsync(request);
            return StatusCode(result.Status, result);
        }

        /// <summary>
        /// Lấy thông tin & trạng thái thanh toán PayOS theo orderCode
        /// </summary>
        [HttpGet("{orderCode:long}")]
        public async Task<ActionResult<ResponseObject<PayOSPaymentData>>> GetPaymentInfo(long orderCode)
        {
            var result = await _payOsService.GetPaymentLinkInfoAsync(orderCode);
            return StatusCode(result.Status, result);
        }

        /// <summary>
        /// Hủy liên kết thanh toán PayOS
        /// </summary>
        [HttpPost("cancel/{orderCode:long}")]
        public async Task<ActionResult<ResponseObject<bool>>> CancelPayment(long orderCode, [FromQuery] string? reason = null)
        {
            var result = await _payOsService.CancelPaymentLinkAsync(orderCode, reason);
            return StatusCode(result.Status, result);
        }

        /// <summary>
        /// Webhook IPN nhận kết quả thanh toán tự động từ PayOS
        /// </summary>
        [HttpPost("webhook")]
        [AllowAnonymous]
        public async Task<ActionResult<ResponseObject<bool>>> ReceiveWebhook([FromBody] PayOSWebhookPayload webhook)
        {
            var result = await _payOsService.ProcessWebhookAsync(webhook);
            return StatusCode(result.Status, result);
        }

        /// <summary>
        /// Xác nhận Webhook URL với PayOS
        /// </summary>
        [HttpPost("confirm-webhook")]
        public async Task<ActionResult<ResponseObject<string>>> ConfirmWebhook([FromBody] ConfirmWebhookDto dto)
        {
            var result = await _payOsService.ConfirmWebhookAsync(dto.WebhookUrl);
            return StatusCode(result.Status, result);
        }
    }

    public class ConfirmWebhookDto
    {
        public string WebhookUrl { get; set; } = string.Empty;
    }
}

