using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Guide : IService_Guide
    {
        private readonly AppDbContext _context;
        private readonly ICacheService? _cache;

        public Service_Guide(AppDbContext context, ICacheService? cache = null)
        {
            _context = context;
            _cache = cache;
        }

        private Task InvalidateGuideCacheAsync() =>
            _cache != null ? _cache.RemoveByPrefixAsync("guides:") : Task.CompletedTask;

        public async Task<ResponseObject<List<DTO_Guide>>> GetGuidesAsync(string? category = null, string? keyword = null)
        {
            var cacheKey = $"guides:list:{category?.Trim().ToLowerInvariant() ?? "all"}:{keyword?.Trim().ToLowerInvariant() ?? "_"}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<List<DTO_Guide>>(cacheKey);
                if (cached != null)
                {
                    return new ResponseObject<List<DTO_Guide>>(
                        StatusCodes.Status200OK,
                        "Lấy danh sách cẩm nang kỹ thuật gieo trồng thành công.",
                        cached);
                }
            }

            await EnsureSeedGuidesAsync();

            var query = _context.KnowledgeBases
                .AsNoTracking()
                .Where(k => k.IsActive);

            if (!string.IsNullOrWhiteSpace(category) && !category.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                var cat = category.Trim().ToLower();
                query = query.Where(k => k.Category != null && k.Category.ToLower() == cat);
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(k =>
                    k.Title.ToLower().Contains(kw) ||
                    k.Content.ToLower().Contains(kw) ||
                    (k.Category != null && k.Category.ToLower().Contains(kw)));
            }

            var entities = await query.ToListAsync();
            var dtos = entities.Select((item, idx) => MapToDto(item, idx)).ToList();
            if (_cache != null) await _cache.SetAsync(cacheKey, dtos, TimeSpan.FromMinutes(15));

            return new ResponseObject<List<DTO_Guide>>(
                StatusCodes.Status200OK,
                "Lấy danh sách cẩm nang kỹ thuật gieo trồng thành công.",
                dtos);
        }

        public async Task<ResponseObject<DTO_Guide>> GetGuideByIdAsync(Guid id)
        {
            var cacheKey = $"guides:detail:{id}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<DTO_Guide>(cacheKey);
                if (cached != null)
                {
                    return new ResponseObject<DTO_Guide>(
                        StatusCodes.Status200OK,
                        "Lấy chi tiết cẩm nang thành công.",
                        cached);
                }
            }

            await EnsureSeedGuidesAsync();

            var item = await _context.KnowledgeBases
                .AsNoTracking()
                .FirstOrDefaultAsync(k => k.Id == id && k.IsActive);

            if (item == null)
            {
                return new ResponseObject<DTO_Guide>(
                    StatusCodes.Status404NotFound,
                    "Không tìm thấy bài viết cẩm nang yêu cầu.",
                    null);
            }

            var dto = MapToDto(item, 0);
            if (_cache != null) await _cache.SetAsync(cacheKey, dto, TimeSpan.FromMinutes(15));

            return new ResponseObject<DTO_Guide>(
                StatusCodes.Status200OK,
                "Lấy chi tiết cẩm nang thành công.",
                dto);
        }

        private static DTO_Guide MapToDto(KnowledgeBase k, int index)
        {
            var images = new[]
            {
                "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=800&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=800&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&auto=format&fit=crop&q=80",
                "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800&auto=format&fit=crop&q=80"
            };

            var summary = k.Content.Length > 140
                ? k.Content.Substring(0, 140).Trim() + "..."
                : k.Content;

            return new DTO_Guide
            {
                Id = k.Id,
                Title = k.Title,
                Summary = summary,
                Content = k.Content,
                Category = string.IsNullOrWhiteSpace(k.Category) ? "Gieo trồng" : k.Category,
                Source = string.IsNullOrWhiteSpace(k.Source) ? "Viện Nông Học Đô Thị Gardeners" : k.Source,
                ImageUrl = images[Math.Abs(k.Title.GetHashCode() + index) % images.Length],
                ReadMinutes = Math.Clamp(k.Content.Length / 90, 3, 10),
                Difficulty = (k.Category ?? "").Contains("Sâu bệnh") ? "Trung bình" : "Dễ áp dụng",
                Tags = new List<string>
                {
                    string.IsNullOrWhiteSpace(k.Category) ? "Nông nghiệp xanh" : k.Category,
                    "Hữu cơ 100%",
                    "Ban công & Sân thượng"
                },
                IsActive = k.IsActive
            };
        }

        private async Task EnsureSeedGuidesAsync()
        {
            if (await _context.KnowledgeBases.AnyAsync()) return;

            var seedGuides = new List<KnowledgeBase>
            {
                new KnowledgeBase
                {
                    Id = Guid.CreateVersion7(),
                    Title = "Quy trình ủ hạt giống F1 nảy mầm đạt tỷ lệ trên 95%",
                    Category = "Gieo trồng",
                    Source = "Cẩm nang Kỹ thuật Hạt giống Gardeners 2026",
                    Content = "1. Xử lý nhiệt: Ngâm hạt giống trong nước ấm theo tỷ lệ 2 sôi : 3 lạnh (khoảng 45°C - 50°C) từ 2 đến 4 giờ đối với hạt vỏ dày như cà chua bi, dưa lưới, ớt chuông.\n2. Ủ ẩm: Vớt hạt ra và ủ trong khăn giấy ẩm đựng trong hộp kín ở nơi thoáng mát tránh nắng gắt.\n3. Gieo vào giá thể: Khi hạt vừa nứt nanh trắng (1-2mm), đem gieo ngay vào viên nén xơ dừa hoặc đất sạch Namix ở độ sâu 0.5cm rồi phun sương giữ ẩm ngày 2 lần.",
                    IsActive = true
                },
                new KnowledgeBase
                {
                    Id = Guid.CreateVersion7(),
                    Title = "Công thức phối trộn đất sạch không nén bí cho chậu ban công",
                    Category = "Giá thể & Đất",
                    Source = "Chuyên gia Thổ nhưỡng Đô thị",
                    Content = "Tỷ lệ vàng giúp rễ cây hô hấp tốt và giữ ẩm bền bỉ trên ban công chung cư:\n- 50% Đất sạch hữu cơ Namix hoặc Tribat đã qua xử lý mầm bệnh.\n- 25% Phân trùn quế nguyên chất giàu hệ vi sinh vật có lợi.\n- 15% Mụn dừa đã xả chát EC thấp giúp giữ ẩm.\n- 10% Đá Perlite hoặc vỏ trấu hun tạo độ tơi xốp, chống ngập úng rễ vào mùa mưa.",
                    IsActive = true
                },
                new KnowledgeBase
                {
                    Id = Guid.CreateVersion7(),
                    Title = "Lịch bón phân trùn quế & dịch chuối Humic theo từng giai đoạn",
                    Category = "Phân bón",
                    Source = "Sổ tay Dinh dưỡng Hữu cơ",
                    Content = "Để rau ăn quả và hoa hồng sai bông mà không dùng hóa chất:\n- Giai đoạn cây con (7-14 ngày sau gieo): Chỉ tưới nước sạch và bổ sung phân trùn quế rải mỏng trên mặt chậu.\n- Giai đoạn phát triển thân lá (15-30 ngày): Bón thúc phân trùn quế định kỳ 10 ngày/lần.\n- Giai đoạn trước ra hoa & đậu quả: Pha 10ml dịch chuối Humic với 1 lít nước sạch, tưới gốc mỗi tuần 1 lần giúp hoa đậm màu, trái ngọt đậm.",
                    IsActive = true
                },
                new KnowledgeBase
                {
                    Id = Guid.CreateVersion7(),
                    Title = "Cách phòng trị rệp sáp, bọ trĩ và nấm lá bằng chế phẩm sinh học",
                    Category = "Sâu bệnh",
                    Source = "Trung tâm Bảo vệ Thực vật Sinh học",
                    Content = "Không sử dụng thuốc bảo vệ thực vật hóa học độc hại trong không gian sống gia đình:\n1. Pha dung dịch dầu Neem nguyên chất (5ml dầu Neem + 2ml nước rửa chén sinh học + 1 lít nước ấm).\n2. Phun đều mặt dưới lá vào chiều mát (sau 17h) định kỳ 5-7 ngày/lần để xua đuổi bọ trĩ, nhện đỏ và rệp sáp.\n3. Cắt tỉa lá già sát gốc để tạo độ thông thoáng, ngăn ngừa nấm phấn trắng khi độ ẩm không khí cao.",
                    IsActive = true
                },
                new KnowledgeBase
                {
                    Id = Guid.CreateVersion7(),
                    Title = "Kỹ thuật trộn giá thể Akadama cho Sen đá & Bonsai trong nhà",
                    Category = "Giá thể & Đất",
                    Source = "Nghệ nhân Bonsai & Kiểng Lá",
                    Content = "Sen đá và cây kiểng nội thất rất nhạy cảm với việc thừa nước:\n- Phối trộn 60% đất nung Akadama Nhật Bản + 20% đá Pumice + 10% đá Perlite + 10% phân trùn quế viên nén.\n- Hạt Akadama sẽ chuyển màu nâu đậm khi ngậm no nước và sáng màu khi khô, giúp bạn nhận biết chính xác thời điểm cần tưới nước tiếp theo mà không sợ thối rễ.",
                    IsActive = true
                },
                new KnowledgeBase
                {
                    Id = Guid.CreateVersion7(),
                    Title = "Thiết lập hệ thống chậu thông minh tự dưỡng khi đi công tác xa",
                    Category = "Gieo trồng",
                    Source = "Giải pháp Nông nghiệp Đô thị Thông minh",
                    Content = "Chậu nhựa thông minh có vỉ ngăn cách đáy 3cm tạo khoang dự trữ nước tự nhiên:\n- Lót một lớp vải địa kỹ thuật hoặc rải sỏi nhẹ lên vỉ nhựa trước khi đổ đất sạch.\n- Rễ cây sẽ tự vươn xuống khoang chứa để hút hơi ẩm theo nhu cầu sinh lý suốt 5-7 ngày mà không cần tưới thủ công mỗi ngày.",
                    IsActive = true
                }
            };

            await _context.KnowledgeBases.AddRangeAsync(seedGuides);
            await _context.SaveChangesAsync();
        }

        // =========================================================================
        // ADMIN: QUẢN LÝ CẨM NANG LÀM VƯỜN
        // =========================================================================

        public async Task<AdminServiceResult> GetAllGuidesAdminAsync()
        {
            var guides = await _context.KnowledgeBases
                .AsNoTracking()
                .OrderByDescending(k => k.Id)
                .Select(k => new
                {
                    id = k.Id.ToString(),
                    title = k.Title,
                    content = k.Content,
                    category = k.Category ?? "Kỹ thuật trồng",
                    author = "Chuyên gia Nông nghiệp",
                    readTime = "5 phút đọc",
                    views = 120,
                    source = k.Source,
                    isActive = k.IsActive
                })
                .ToListAsync();

            return AdminResponseHelper.Ok(guides);
        }

        public async Task<AdminServiceResult> CreateGuideAsync(GuideUpsertDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Title))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tiêu đề cẩm nang không được để trống."));

            if (string.IsNullOrWhiteSpace(dto.Content))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Nội dung bài viết cẩm nang không được để trống."));

            var guide = new KnowledgeBase
            {
                Title = dto.Title.Trim(),
                Content = dto.Content.Trim(),
                Category = dto.Category?.Trim() ?? "Kỹ thuật trồng",
                Source = dto.Source?.Trim() ?? "gardeners.com.vn",
                IsActive = dto.IsActive
            };

            _context.KnowledgeBases.Add(guide);
            await _context.SaveChangesAsync();
            await InvalidateGuideCacheAsync();

            return AdminResponseHelper.Ok(new { success = true, data = guide });
        }

        public async Task<AdminServiceResult> UpdateGuideAsync(Guid id, GuideUpsertDto dto)
        {
            var guide = await _context.KnowledgeBases.FirstOrDefaultAsync(k => k.Id == id);
            if (guide == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("bài cẩm nang"));

            if (string.IsNullOrWhiteSpace(dto.Title))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tiêu đề cẩm nang không được để trống."));

            if (string.IsNullOrWhiteSpace(dto.Content))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Nội dung bài viết cẩm nang không được để trống."));

            guide.Title = dto.Title.Trim();
            guide.Content = dto.Content.Trim();
            guide.Category = dto.Category?.Trim() ?? guide.Category;
            guide.Source = dto.Source?.Trim() ?? guide.Source;
            guide.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();
            await InvalidateGuideCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, data = guide });
        }

        public async Task<AdminServiceResult> DeleteGuideAsync(Guid id)
        {
            var guide = await _context.KnowledgeBases.FirstOrDefaultAsync(k => k.Id == id);
            if (guide == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("bài cẩm nang"));

            _context.KnowledgeBases.Remove(guide);
            await _context.SaveChangesAsync();
            await InvalidateGuideCacheAsync();

            return AdminResponseHelper.Ok(new { success = true, message = $"Đã xóa bài cẩm nang \"{guide.Title}\"." });
        }
    }
}

