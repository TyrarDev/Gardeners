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
    [Route("api/garden")]
    public class GardenController : ControllerBase
    {
        private readonly IService_Garden _gardenService;

        public GardenController(IService_Garden gardenService)
        {
            _gardenService = gardenService;
        }

        [HttpGet("crops")]
        public async Task<ActionResult<ResponseKeysetPagination<GardenCropDto>>> GetGardenCrops(
            [FromQuery] string? cursor = null,
            [FromQuery] int pageSize = 3,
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

            var result = await _gardenService.GetGardenCropsKeysetAsync(userId, request);
            return Ok(result);
        }
    }
}
