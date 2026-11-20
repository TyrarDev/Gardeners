using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Infrastructure.Helper;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Garden : IService_Garden
    {
        // Danh sách các cây gieo trồng trong khu vườn (kèm chu kỳ khoa học)
        private static readonly List<GardenCropDto> _inMemoryGardenCrops = new()
        {
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_1"),
                Name = "Cà chua bi Cherry F1",
                Category = "Rau ăn quả",
                ImageUrl = "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-4),
                SproutDays = 5,
                TransplantDays = 18,
                FertilizeDays = 32,
                HarvestDays = 70,
                Sunlight = "Nắng trực tiếp 6h+/ngày",
                Watering = "Tưới ẩm nhẹ 1-2 lần/ngày",
                Notes = "Sau khi nảy mầm, đưa khay ra nắng sáng sớm để cây con không bị vống thân."
            },
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_2"),
                Name = "Xà lách xoăn Lollo Bionda",
                Category = "Rau ăn lá",
                ImageUrl = "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-15),
                SproutDays = 3,
                TransplantDays = 12,
                FertilizeDays = 20,
                HarvestDays = 35,
                Sunlight = "Nắng dịu bán phần 4-5h",
                Watering = "Phun sương giữ ẩm đất mát",
                Notes = "Rau ưa mát, tránh để dưới nắng gắt trưa hè dễ bị đắng lá."
            },
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_3"),
                Name = "Dưa leo Baby F1 nhiệt đới",
                Category = "Rau ăn quả",
                ImageUrl = "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-22),
                SproutDays = 4,
                TransplantDays = 14,
                FertilizeDays = 25,
                HarvestDays = 45,
                Sunlight = "Nắng trực tiếp 6-7h",
                Watering = "Tưới đẫm gốc buổi sáng",
                Notes = "Cần cắm cọc hoặc giàn lưới leo khi cây bắt đầu ra tua cuốn ở ngày thứ 14."
            },
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_4"),
                Name = "Dâu tây Hana Nhật Bản",
                Category = "Cây ăn trái",
                ImageUrl = "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-35),
                SproutDays = 8,
                TransplantDays = 25,
                FertilizeDays = 45,
                HarvestDays = 85,
                Sunlight = "Nắng sớm dịu nhẹ 5h",
                Watering = "Tưới vào gốc, tránh đọng hoa",
                Notes = "Khi ra hoa cần bón thêm Kali hữu cơ để quả đỏ mọng và ngọt đậm."
            },
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_5"),
                Name = "Ớt chuông ngọt Sweet Pepper",
                Category = "Rau ăn quả",
                ImageUrl = "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-42),
                SproutDays = 6,
                TransplantDays = 20,
                FertilizeDays = 38,
                HarvestDays = 75,
                Sunlight = "Nắng trực tiếp 6h",
                Watering = "Giữ ẩm đều, thoát nước tốt",
                Notes = "Cần giàn đỡ khi cây đậu nhiều quả lớn để tránh gãy cành."
            },
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_6"),
                Name = "Rau muống lá tre siêu mầm",
                Category = "Rau ăn lá",
                ImageUrl = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-55),
                SproutDays = 2,
                TransplantDays = 8,
                FertilizeDays = 15,
                HarvestDays = 25,
                Sunlight = "Nắng trực tiếp 5-6h",
                Watering = "Độ ẩm cao, tưới 2 lần/ngày",
                Notes = "Rất dễ trồng cho người mới. Có thể thu hoạch cắt ngọn để cây tiếp tục đâm nhánh lứa sau."
            },
            new GardenCropDto
            {
                Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("Garden_Crop_7"),
                Name = "Húng quế Tây Sweet Basil",
                Category = "Gia vị & Thảo mộc",
                ImageUrl = "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=400&auto=format&fit=crop&q=80",
                SownDate = DateTime.UtcNow.AddDays(-65),
                SproutDays = 4,
                TransplantDays = 16,
                FertilizeDays = 28,
                HarvestDays = 40,
                Sunlight = "Nắng 5-6h/ngày",
                Watering = "Tưới ẩm vừa phải",
                Notes = "Ngắt ngọn hoa thường xuyên để cây đâm nhiều nhánh lá thơm ngát."
            }
        };

        public Task<ResponseKeysetPagination<GardenCropDto>> GetGardenCropsKeysetAsync(Guid? userId, KeysetPaginationRequest request)
        {
            var pageSize = Math.Clamp(request.PageSize, 1, 50);
            var cursorData = KeysetCursorHelper.ParseCursor(request.Cursor);

            IEnumerable<GardenCropDto> query = _inMemoryGardenCrops;
            var totalCount = _inMemoryGardenCrops.Count;

            List<GardenCropDto> rawItems;

            if (cursorData.HasValue)
            {
                var (cursorTime, cursorId) = cursorData.Value;

                if (request.Backward)
                {
                    // Lùi về trang trước (những cây có SownDate mới hơn cursor):
                    rawItems = query
                        .Where(c => c.SownDate > cursorTime || (c.SownDate == cursorTime && c.Id.CompareTo(cursorId) > 0))
                        .OrderBy(c => c.SownDate)
                        .ThenBy(c => c.Id)
                        .Take(pageSize + 1)
                        .ToList();
                }
                else
                {
                    // Tiến tới trang sau (những cây có SownDate cũ hơn cursor):
                    rawItems = query
                        .Where(c => c.SownDate < cursorTime || (c.SownDate == cursorTime && c.Id.CompareTo(cursorId) < 0))
                        .OrderByDescending(c => c.SownDate)
                        .ThenByDescending(c => c.Id)
                        .Take(pageSize + 1)
                        .ToList();
                }
            }
            else
            {
                // Trang đầu: các cây được gieo gần đây nhất
                rawItems = query
                    .OrderByDescending(c => c.SownDate)
                    .ThenByDescending(c => c.Id)
                    .Take(pageSize + 1)
                    .ToList();
            }

            bool hasMore = rawItems.Count > pageSize;
            var pageItems = rawItems.Take(pageSize).ToList();

            if (request.Backward)
            {
                pageItems.Reverse();
            }

            string? nextCursor = null;
            string? prevCursor = null;
            bool hasNext = false;
            bool hasPrev = false;

            if (pageItems.Count > 0)
            {
                var firstItem = pageItems.First();
                var lastItem = pageItems.Last();

                if (cursorData.HasValue)
                {
                    if (request.Backward)
                    {
                        hasPrev = hasMore;
                        hasNext = true;
                    }
                    else
                    {
                        hasPrev = true;
                        hasNext = hasMore;
                    }
                }
                else
                {
                    hasPrev = false;
                    hasNext = hasMore;
                }

                if (hasNext)
                {
                    nextCursor = KeysetCursorHelper.CreateCursor(lastItem.SownDate, lastItem.Id);
                }

                if (hasPrev)
                {
                    prevCursor = KeysetCursorHelper.CreateCursor(firstItem.SownDate, firstItem.Id);
                }
            }

            var response = new ResponseKeysetPagination<GardenCropDto>
            {
                Items = pageItems,
                PageSize = pageSize,
                HasNextPage = hasNext,
                HasPreviousPage = hasPrev,
                NextCursor = nextCursor,
                PreviousCursor = prevCursor,
                TotalCount = totalCount
            };

            return Task.FromResult(response);
        }
    }
}
