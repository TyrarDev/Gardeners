using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Product
    {
        Task<List<DTO_Product>> GetProductsAsync(Guid? categoryId = null, string? keyword = null, bool? isFeatured = null, int limit = 20);
        Task<DTO_Product?> GetProductByIdAsync(Guid id);
        Task<List<DTO_Product>> GetFeaturedProductsAsync(int limit = 8);
        Task<List<DTO_ProductReview>> GetProductReviewsAsync(Guid productId);
        Task<DTO_ProductReview> AddProductReviewAsync(Guid productId, DTO_CreateReview dto, Guid? userId = null);

        // Admin
        Task<AdminServiceResult> CreateProductAsync(ProductUpsertDto dto);
        Task<AdminServiceResult> UpdateProductAsync(Guid id, ProductUpsertDto dto);
        Task<AdminServiceResult> UpdateProductVariantsAsync(Guid id, List<VariantUpsertDto> variantsDto);
        Task<AdminServiceResult> DeleteProductAsync(Guid id);
        Task<AdminServiceResult> ValidateProductsImportAsync(List<ProductImportRow>? rows);
        Task<AdminServiceResult> ImportProductsAsync(List<ProductImportRow>? rows);
    }
}
