using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using GardenersCleanArchitecture.Domain.Entities;

namespace GardenersCleanArchitecture.Persistence.Configurations
{
    public class OrderDetailConfiguration : IEntityTypeConfiguration<OrderDetail>
    {
        public void Configure(EntityTypeBuilder<OrderDetail> builder)
        {
            builder.HasKey(x => x.Id);

            builder.Property(x => x.Quantity)
                   .IsRequired();

            // Quan hệ khóa ngoại tới ProductPriceHistory (Snapshot giá)
            builder.HasOne(x => x.ProductPriceHistory)
                   .WithMany(h => h.OrderDetails)
                   .HasForeignKey(x => x.ProductPriceHistoryId)
                   .OnDelete(DeleteBehavior.Restrict);

            // Quan hệ với Order
            builder.HasOne(x => x.Order)
                   .WithMany(o => o.OrderDetails)
                   .HasForeignKey(x => x.OrderId)
                   .OnDelete(DeleteBehavior.Cascade);

            // Quan hệ với ProductVariant
            builder.HasOne(x => x.ProductVariant)
                   .WithMany(v => v.OrderDetails)
                   .HasForeignKey(x => x.ProductVariantId)
                   .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
