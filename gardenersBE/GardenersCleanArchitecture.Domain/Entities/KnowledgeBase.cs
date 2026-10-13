using Pgvector;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class KnowledgeBase : BaseEntity
    {
        // 1. Tiêu đề của đoạn tài liệu (Ví dụ: "Cách gieo hạt cà chua bi mùa mưa")
        public string Title { get; set; }

        // 2. Nội dung văn bản (Chunk). Đây là đoạn text AI sẽ đọc để lấy ngữ cảnh trả lời khách hàng
        public string Content { get; set; }

        // 3. Nguồn gốc tài liệu (Tùy chọn). Ví dụ: "cam_nang_nong_nghiep_2024.pdf" hoặc URL bài viết
        public string? Source { get; set; }

        // 4. Phân loại tri thức (Tùy chọn). Ví dụ: "Sâu bệnh", "Gieo trồng", "Phân bón"
        public string? Category { get; set; }

        // 5. Vector nhúng (Embedding) sinh ra từ OpenAI/Gemini để thực hiện tìm kiếm ngữ nghĩa
        public Vector? Embedding { get; set; }

        // 6. Trạng thái (Admin có thể tắt các tài liệu cũ/lỗi thời đi để AI không đọc nhầm)
        public bool IsActive { get; set; } = true;
    }
}
