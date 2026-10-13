using System;
using System.Collections.Generic;
using System.Threading.Tasks;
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
    }
}
