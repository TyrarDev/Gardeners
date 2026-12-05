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
    [Route("api/guides")]
    public class GuideController : ControllerBase
    {
        private readonly IService_Guide _guideService;

        public GuideController(IService_Guide guideService)
        {
            _guideService = guideService;
        }

        // RESTful: GET /api/guides?category=...&keyword=...
        [HttpGet]
        public async Task<ActionResult<ResponseObject<List<DTO_Guide>>>> GetGuides(
            [FromQuery] string? category = null,
            [FromQuery] string? keyword = null)
        {
            var response = await _guideService.GetGuidesAsync(category, keyword);
            return StatusCode(response.Status, response);
        }

        // RESTful: GET /api/guides/{id}
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ResponseObject<DTO_Guide>>> GetGuideById(Guid id)
        {
            var response = await _guideService.GetGuideByIdAsync(id);
            return StatusCode(response.Status, response);
        }

        [HttpGet("/api/admin/guides")]
        [Infrastructure.RequirePermission("guides.view", "dashboard.view", "import_export.view")]
        public async Task<IActionResult> GetAllGuidesAdmin()
        {
            var res = await _guideService.GetAllGuidesAdminAsync();
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPost("/api/admin/guides")]
        [Infrastructure.RequirePermission("guides.manage")]
        public async Task<IActionResult> CreateGuide([FromBody] GuideUpsertDto dto)
        {
            var res = await _guideService.CreateGuideAsync(dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("/api/admin/guides/{id:guid}")]
        [Infrastructure.RequirePermission("guides.manage")]
        public async Task<IActionResult> UpdateGuide(Guid id, [FromBody] GuideUpsertDto dto)
        {
            var res = await _guideService.UpdateGuideAsync(id, dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpDelete("/api/admin/guides/{id:guid}")]
        [Infrastructure.RequirePermission("guides.manage")]
        public async Task<IActionResult> DeleteGuide(Guid id)
        {
            var res = await _guideService.DeleteGuideAsync(id);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}

