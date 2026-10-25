using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using GardenersCleanArchitecture.Domain.Entities;

namespace GardenersCleanArchitecture.Persistence.Configurations
{
    public class ProductPriceHistoryConfiguration : IEntityTypeConfiguration<ProductPriceHistory>
    {
        public void Configure(EntityTypeBuilder<ProductPriceHistory> builder)
        {
            builder.HasKey(x => x.Id);

            builder.Property(x => x.Price)
                   .HasColumnType("decimal(18,2)")
                   .IsRequired();

            builder.Property(x => x.StartDate)
                   .IsRequired();

            // Index tối ưu truy vấn mốc giá của biến thể
            builder.HasIndex(x => new { x.ProductVariantId, x.StartDate, x.EndDate });

            // Quan hệ với ProductVariant
            builder.HasOne(x => x.ProductVariant)
                   .WithMany(v => v.PriceHistories)
                   .HasForeignKey(x => x.ProductVariantId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
