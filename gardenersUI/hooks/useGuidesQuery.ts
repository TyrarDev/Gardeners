"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { GuideItem, ApiResponseObject } from "@/types";
import { matchAnyField } from "@/lib/searchUtils";

export const FALLBACK_GUIDES: GuideItem[] = [
  {
    id: "g-1",
    title: "Quy trình ủ hạt giống F1 nảy mầm đạt tỷ lệ trên 95%",
    summary:
      "Hướng dẫn chi tiết 3 bước ngâm ấm 2 sôi 3 lạnh, ủ khăn ẩm và gieo vào viên nén xơ dừa giúp hạt nảy mầm đồng đều.",
    content:
      "1. Xử lý nhiệt: Ngâm hạt giống trong nước ấm theo tỷ lệ 2 sôi : 3 lạnh (khoảng 45°C - 50°C) từ 2 đến 4 giờ đối với hạt vỏ dày như cà chua bi, dưa lưới, ớt chuông.\n2. Ủ ẩm: Vớt hạt ra và ủ trong khăn giấy ẩm đựng trong hộp kín ở nơi thoáng mát tránh nắng gắt.\n3. Gieo vào giá thể: Khi hạt vừa nứt nanh trắng (1-2mm), đem gieo ngay vào viên nén xơ dừa hoặc đất sạch Namix ở độ sâu 0.5cm rồi phun sương giữ ẩm ngày 2 lần.",
    category: "Gieo trồng",
    source: "Cẩm nang Kỹ thuật Hạt giống Gardeners 2026",
    imageUrl:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=800&auto=format&fit=crop&q=80",
    readMinutes: 4,
    difficulty: "Dễ áp dụng",
    tags: ["Gieo trồng", "Hạt giống F1", "Nảy mầm 95%"],
    isActive: true,
  },
  {
    id: "g-2",
    title: "Công thức phối trộn đất sạch không nén bí cho chậu ban công",
    summary:
      "Tỷ lệ vàng phối trộn đất sạch Namix, phân trùn quế, mụn dừa xả chát và đá Perlite giúp rễ cây thở khỏe mạnh.",
    content:
      "Tỷ lệ vàng giúp rễ cây hô hấp tốt và giữ ẩm bền bỉ trên ban công chung cư:\n- 50% Đất sạch hữu cơ Namix hoặc Tribat đã qua xử lý mầm bệnh.\n- 25% Phân trùn quế nguyên chất giàu hệ vi sinh vật có lợi.\n- 15% Mụn dừa đã xả chát EC thấp giúp giữ ẩm.\n- 10% Đá Perlite hoặc vỏ trấu hun tạo độ tơi xốp, chống ngập úng rễ vào mùa mưa.",
    category: "Giá thể & Đất",
    source: "Chuyên gia Thổ nhưỡng Đô thị",
    imageUrl:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&auto=format&fit=crop&q=80",
    readMinutes: 5,
    difficulty: "Dễ áp dụng",
    tags: ["Giá thể & Đất", "Ban công", "Chống úng rễ"],
    isActive: true,
  },
  {
    id: "g-3",
    title: "Lịch bón phân trùn quế & dịch chuối Humic theo từng giai đoạn",
    summary:
      "Bí quyết thúc cây ăn quả và hoa hồng ra bông sai trĩu cành hoàn toàn bằng dinh dưỡng hữu cơ vi sinh.",
    content:
      "Để rau ăn quả và hoa hồng sai bông mà không dùng hóa chất:\n- Giai đoạn cây con (7-14 ngày sau gieo): Chỉ tưới nước sạch và bổ sung phân trùn quế rải mỏng trên mặt chậu.\n- Giai đoạn phát triển thân lá (15-30 ngày): Bón thúc phân trùn quế định kỳ 10 ngày/lần.\n- Giai đoạn trước ra hoa & đậu quả: Pha 10ml dịch chuối Humic với 1 lít nước sạch, tưới gốc mỗi tuần 1 lần giúp hoa đậm màu, trái ngọt đậm.",
    category: "Phân bón",
    source: "Sổ tay Dinh dưỡng Hữu cơ",
    imageUrl:
      "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&auto=format&fit=crop&q=80",
    readMinutes: 5,
    difficulty: "Dễ áp dụng",
    tags: ["Phân bón", "Trùn quế", "Dịch chuối Humic"],
    isActive: true,
  },
  {
    id: "g-4",
    title: "Cách phòng trị rệp sáp, bọ trĩ và nấm lá bằng chế phẩm sinh học",
    summary:
      "Bảo vệ vườn rau gia đình an toàn tuyệt đối bằng công thức dầu Neem ép lạnh và tỉa lá thông thoáng.",
    content:
      "Không sử dụng thuốc bảo vệ thực vật hóa học độc hại trong không gian sống gia đình:\n1. Pha dung dịch dầu Neem nguyên chất (5ml dầu Neem + 2ml nước rửa chén sinh học + 1 lít nước ấm).\n2. Phun đều mặt dưới lá vào chiều mát (sau 17h) định kỳ 5-7 ngày/lần để xua đuổi bọ trĩ, nhện đỏ và rệp sáp.\n3. Cắt tỉa lá già sát gốc để tạo độ thông thoáng, ngăn ngừa nấm phấn trắng khi độ ẩm không khí cao.",
    category: "Sâu bệnh",
    source: "Trung tâm Bảo vệ Thực vật Sinh học",
    imageUrl:
      "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=800&auto=format&fit=crop&q=80",
    readMinutes: 6,
    difficulty: "Trung bình",
    tags: ["Sâu bệnh", "Dầu Neem", "An toàn sinh học"],
    isActive: true,
  },
  {
    id: "g-5",
    title: "Kỹ thuật trộn giá thể Akadama cho Sen đá & Bonsai trong nhà",
    summary:
      "Cách nhận biết độ ẩm qua màu hạt đất nung Akadama Nhật Bản để không bao giờ tưới dư nước cho sen đá.",
    content:
      "Sen đá và cây kiểng nội thất rất nhạy cảm với việc thừa nước:\n- Phối trộn 60% đất nung Akadama Nhật Bản + 20% đá Pumice + 10% đá Perlite + 10% phân trùn quế viên nén.\n- Hạt Akadama sẽ chuyển màu nâu đậm khi ngậm no nước và sáng màu khi khô, giúp bạn nhận biết chính xác thời điểm cần tưới nước tiếp theo mà không sợ thối rễ.",
    category: "Giá thể & Đất",
    source: "Nghệ nhân Bonsai & Kiểng Lá",
    imageUrl:
      "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&auto=format&fit=crop&q=80",
    readMinutes: 4,
    difficulty: "Dễ áp dụng",
    tags: ["Akadama", "Sen đá & Bonsai", "Cây trong nhà"],
    isActive: true,
  },
  {
    id: "g-6",
    title: "Thiết lập hệ thống chậu thông minh tự dưỡng khi đi công tác xa",
    summary:
      "Cơ chế mao dẫn tự nhiên từ khoang trữ nước đáy chậu giúp vườn rau xanh mướt suốt 5-7 ngày không cần tưới.",
    content:
      "Chậu nhựa thông minh có vỉ ngăn cách đáy 3cm tạo khoang dự trữ nước tự nhiên:\n- Lót một lớp vải địa kỹ thuật hoặc rải sỏi nhẹ lên vỉ nhựa trước khi đổ đất sạch.\n- Rễ cây sẽ tự vươn xuống khoang chứa để hút hơi ẩm theo nhu cầu sinh lý suốt 5-7 ngày mà không cần tưới thủ công mỗi ngày.",
    category: "Gieo trồng",
    source: "Giải pháp Nông nghiệp Đô thị Thông minh",
    imageUrl:
      "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800&auto=format&fit=crop&q=80",
    readMinutes: 4,
    difficulty: "Dễ áp dụng",
    tags: ["Chậu thông minh", "Tự dưỡng", "Tiết kiệm thời gian"],
    isActive: true,
  },
];

export function useGuidesQuery(category?: string, keyword?: string) {
  return useQuery({
    queryKey: ["guides", { category: category || "all", keyword: keyword || "" }],
    queryFn: async (): Promise<GuideItem[]> => {
      try {
        const res = await api.get<ApiResponseObject<GuideItem[]>>("/api/guides", {
          params: {
            category: category && category !== "all" ? category : undefined,
            keyword: keyword?.trim() || undefined,
          },
        });
        if (res.status === 200 && res.data?.data && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {
        // Fallback below
      }

      let list = [...FALLBACK_GUIDES];
      if (category && category !== "all") {
        list = list.filter((g) => g.category.toLowerCase() === category.toLowerCase());
      }
      if (keyword?.trim()) {
        list = list.filter((g) =>
          matchAnyField(
            [g.title, g.summary, g.content, g.category, ...(g.tags || [])],
            keyword
          )
        );
      }
      return list;
    },
    staleTime: 1000 * 60 * 5,
  });
}

