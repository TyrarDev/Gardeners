using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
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
            [FromQuery] int limit = 60)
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

        [HttpPost("/api/admin/products")]
        [Infrastructure.RequirePermission("products.manage")]
        public async Task<IActionResult> CreateProduct([FromBody] ProductUpsertDto dto)
        {
            var res = await _serviceProduct.CreateProductAsync(dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("/api/admin/products/{id:guid}")]
        [Infrastructure.RequirePermission("products.manage")]
        public async Task<IActionResult> UpdateProduct(Guid id, [FromBody] ProductUpsertDto dto)
        {
            var res = await _serviceProduct.UpdateProductAsync(id, dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("/api/admin/products/{id:guid}/variants")]
        [Infrastructure.RequirePermission("products.manage")]
        public async Task<IActionResult> UpdateProductVariants(Guid id, [FromBody] List<VariantUpsertDto> variantsDto)
        {
            var res = await _serviceProduct.UpdateProductVariantsAsync(id, variantsDto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpDelete("/api/admin/products/{id:guid}")]
        [Infrastructure.RequirePermission("products.manage")]
        public async Task<IActionResult> DeleteProduct(Guid id)
        {
            var res = await _serviceProduct.DeleteProductAsync(id);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPost("/api/admin/import/products/validate")]
        [Infrastructure.RequirePermission("import_export.manage")]
        public async Task<IActionResult> ValidateProductsImport([FromBody] List<ProductImportRow>? rows)
        {
            var res = await _serviceProduct.ValidateProductsImportAsync(rows);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPost("/api/admin/import/products")]
        [Infrastructure.RequirePermission("import_export.manage")]
        public async Task<IActionResult> ImportProducts([FromBody] List<ProductImportRow>? rows)
        {
            var res = await _serviceProduct.ImportProductsAsync(rows);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}
