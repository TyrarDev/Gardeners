using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.Responses;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Voucher
    {
        Task<ResponseObject<List<DTO_Voucher>>> GetVouchersAsync(string? discountType = null, string? keyword = null);
        Task<ResponseObject<DTO_Voucher>> GetVoucherByCodeAsync(string code);

        // Admin
        Task<AdminServiceResult> GetAllVouchersAdminAsync();
        Task<AdminServiceResult> CreateVoucherAsync(VoucherUpsertDto dto);
        Task<AdminServiceResult> UpdateVoucherAsync(System.Guid id, VoucherUpsertDto dto);
        Task<AdminServiceResult> DeleteVoucherAsync(System.Guid id);
    }
}

