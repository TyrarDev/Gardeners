using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [Route("api/categories")]
    [ApiController]
    public class CategoryController : ControllerBase
    {
        private readonly IService_Category _serviceCategory;

        public CategoryController(IService_Category serviceCategory)
        {
            _serviceCategory = serviceCategory;
        }

        [HttpGet]
        public async Task<ActionResult<List<DTO_Category>>> GetCategories([FromQuery] string? keyword)
        {
            var categories = await _serviceCategory.GetCategoriesAsync(keyword);
            return Ok(categories);
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<DTO_Category>> GetCategoryById(Guid id)
        {
            var category = await _serviceCategory.GetCategoryByIdAsync(id);
            if (category == null)
            {
                return NotFound();
            }

            return Ok(category);
        }

        [HttpPost("/api/admin/categories")]
        [Infrastructure.RequirePermission("categories.manage")]
        public async Task<IActionResult> CreateCategory([FromBody] CategoryUpsertDto dto)
        {
            var res = await _serviceCategory.CreateCategoryAsync(dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("/api/admin/categories/{id:guid}")]
        [Infrastructure.RequirePermission("categories.manage")]
        public async Task<IActionResult> UpdateCategory(Guid id, [FromBody] CategoryUpsertDto dto)
        {
            var res = await _serviceCategory.UpdateCategoryAsync(id, dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpDelete("/api/admin/categories/{id:guid}")]
        [Infrastructure.RequirePermission("categories.manage")]
        public async Task<IActionResult> DeleteCategory(Guid id)
        {
            var res = await _serviceCategory.DeleteCategoryAsync(id);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPost("/api/admin/import/categories/validate")]
        [Infrastructure.RequirePermission("import_export.manage")]
        public async Task<IActionResult> ValidateCategoriesImport([FromBody] List<CategoryImportRow>? rows)
        {
            var res = await _serviceCategory.ValidateCategoriesImportAsync(rows);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPost("/api/admin/import/categories")]
        [Infrastructure.RequirePermission("import_export.manage")]
        public async Task<IActionResult> ImportCategories([FromBody] List<CategoryImportRow>? rows)
        {
            var res = await _serviceCategory.ImportCategoriesAsync(rows);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}
