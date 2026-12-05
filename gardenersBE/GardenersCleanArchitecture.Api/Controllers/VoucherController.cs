using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [ApiController]
    [Route("api/vouchers")]
    public class VoucherController : ControllerBase
    {
        private readonly IService_Voucher _voucherService;

        public VoucherController(IService_Voucher voucherService)
        {
            _voucherService = voucherService;
        }

        // RESTful: GET /api/vouchers?discountType=...&keyword=...
        [HttpGet]
        public async Task<ActionResult<ResponseObject<List<DTO_Voucher>>>> GetVouchers(
            [FromQuery] string? discountType = null,
            [FromQuery] string? keyword = null)
        {
            var response = await _voucherService.GetVouchersAsync(discountType, keyword);
            return StatusCode(response.Status, response);
        }

        // RESTful: GET /api/vouchers/{code}
        [HttpGet("{code}")]
        public async Task<ActionResult<ResponseObject<DTO_Voucher>>> GetVoucherByCode(string code)
        {
            var response = await _voucherService.GetVoucherByCodeAsync(code);
            return StatusCode(response.Status, response);
        }

        [HttpGet("/api/admin/vouchers")]
        [Infrastructure.RequirePermission("vouchers.view", "dashboard.view", "import_export.view")]
        public async Task<IActionResult> GetAllVouchersAdmin()
        {
            var res = await _voucherService.GetAllVouchersAdminAsync();
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPost("/api/admin/vouchers")]
        [Infrastructure.RequirePermission("vouchers.manage")]
        public async Task<IActionResult> CreateVoucher([FromBody] VoucherUpsertDto dto)
        {
            var res = await _voucherService.CreateVoucherAsync(dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("/api/admin/vouchers/{id:guid}")]
        [Infrastructure.RequirePermission("vouchers.manage")]
        public async Task<IActionResult> UpdateVoucher(Guid id, [FromBody] VoucherUpsertDto dto)
        {
            var res = await _voucherService.UpdateVoucherAsync(id, dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpDelete("/api/admin/vouchers/{id:guid}")]
        [Infrastructure.RequirePermission("vouchers.manage")]
        public async Task<IActionResult> DeleteVoucher(Guid id)
        {
            var res = await _voucherService.DeleteVoucherAsync(id);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}

