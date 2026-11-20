using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.Responses;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_PayOS
    {
        Task<ResponseObject<PayOSPaymentData>> CreatePaymentLinkAsync(CreatePayOSPaymentRequest request);
        Task<ResponseObject<PayOSPaymentData>> GetPaymentLinkInfoAsync(long orderCode);
        Task<ResponseObject<bool>> CancelPaymentLinkAsync(long orderCode, string? reason = null);
        Task<ResponseObject<bool>> ProcessWebhookAsync(PayOSWebhookPayload webhook);
        Task<ResponseObject<string>> ConfirmWebhookAsync(string webhookUrl);
    }
}

