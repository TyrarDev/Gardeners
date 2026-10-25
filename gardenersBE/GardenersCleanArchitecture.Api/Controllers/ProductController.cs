using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [Route("api/products")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly IService_Product _serviceProduct;

        public ProductController(IService_Product serviceProduct)
        {
            _serviceProduct = serviceProduct;
        }

        [HttpGet]
        public async Task<ActionResult<List<DTO_Product>>> GetProducts(
            [FromQuery] Guid? categoryId = null,
            [FromQuery] string? keyword = null,
            [FromQuery] bool? isFeatured = null,
            [FromQuery] int limit = 20)
        {
            var products = await _serviceProduct.GetProductsAsync(categoryId, keyword, isFeatured, limit);
            return Ok(products);
        }

        [HttpGet("featured")]
        public async Task<ActionResult<List<DTO_Product>>> GetFeaturedProducts([FromQuery] int limit = 8)
        {
            var products = await _serviceProduct.GetFeaturedProductsAsync(limit);
            return Ok(products);
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<DTO_Product>> GetProductById(Guid id)
        {
            var product = await _serviceProduct.GetProductByIdAsync(id);
            if (product == null)
            {
                return NotFound(new { message = "Không tìm thấy sản phẩm." });
            }
            return Ok(product);
        }

        [HttpGet("{id:guid}/reviews")]
        public async Task<ActionResult<List<DTO_ProductReview>>> GetReviews(Guid id)
        {
            var reviews = await _serviceProduct.GetProductReviewsAsync(id);
            return Ok(reviews);
        }

        [HttpPost("{id:guid}/reviews")]
        public async Task<ActionResult<DTO_ProductReview>> CreateReview(Guid id, [FromBody] DTO_CreateReview dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Comment))
            {
                return BadRequest(new { message = "Nội dung nhận xét không được để trống." });
            }

            var review = await _serviceProduct.AddProductReviewAsync(id, dto);
            return Ok(review);
        }
    }
}
