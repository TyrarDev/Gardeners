"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { VoucherItem, ApiResponseObject } from "@/types";
import { matchAnyField } from "@/lib/searchUtils";

export const FALLBACK_VOUCHERS: VoucherItem[] = [
  {
    id: "v-1",
    code: "GARDEN10",
    title: "Giảm 10% Đơn Hàng Hạt Giống & Vật Tư",
    description: "Áp dụng cho toàn bộ hạt giống F1, đất sạch Namix và phân bón hữu cơ.",
    discountType: "Percent",
    discountValue: 10,
    minOrderValue: 150000,
    maxDiscountValue: 50000,
    startDate: new Date(Date.now() - 5 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    isExpired: false,
    badgeText: "Ưu đãi thành viên",
  },
  {
    id: "v-2",
    code: "FREESHIP30",
    title: "Miễn Phí Vận Chuyển Tối Đa 30.000đ",
    description: "Hỗ trợ phí giao hàng toàn quốc cho đơn hàng từ 199.000đ.",
    discountType: "FreeShip",
    discountValue: 30000,
    minOrderValue: 199000,
    maxDiscountValue: 30000,
    startDate: new Date(Date.now() - 5 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 25 * 86400000).toISOString(),
    isExpired: false,
    badgeText: "Freeship Xtra",
  },
  {
    id: "v-3",
    code: "NAMIX50K",
    title: "Giảm 50.000đ Combo Đất & Phân Vi Sinh",
    description: "Dành cho đơn hàng mua combo giá thể đất sạch, mụn dừa và phân trùn quế.",
    discountType: "FixedAmount",
    discountValue: 50000,
    minOrderValue: 350000,
    maxDiscountValue: 50000,
    startDate: new Date(Date.now() - 5 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 20 * 86400000).toISOString(),
    isExpired: false,
    badgeText: "Combo Nhà Vườn",
  },
  {
    id: "v-4",
    code: "NEWGARDEN20",
    title: "Giảm 20% Đơn Đầu Tiên Khách Hàng Mới",
    description: "Chào mừng nông gia mới gia nhập hệ sinh thái Gardeners Vietnam.",
    discountType: "Percent",
    discountValue: 20,
    minOrderValue: 200000,
    maxDiscountValue: 80000,
    startDate: new Date(Date.now() - 3 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 45 * 86400000).toISOString(),
    isExpired: false,
    badgeText: "Độc quyền",
  },
  {
    id: "v-5",
    code: "HARVEST100K",
    title: "Giảm Ngay 100.000đ Đơn Vật Tư Lớn",
    description: "Áp dụng cho đơn hàng thiết kế giàn sân thượng hoặc chậu thông minh từ 800.000đ.",
    discountType: "FixedAmount",
    discountValue: 100000,
    minOrderValue: 800000,
    maxDiscountValue: 100000,
    startDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    endDate: new Date(Date.now() + 15 * 86400000).toISOString(),
    isExpired: false,
    badgeText: "Siêu Sale",
  },
];

export function useVouchersQuery(discountType?: string, keyword?: string) {
  return useQuery({
    queryKey: ["vouchers", { discountType: discountType || "all", keyword: keyword || "" }],
    queryFn: async (): Promise<VoucherItem[]> => {
      try {
        const res = await api.get<ApiResponseObject<VoucherItem[]>>("/api/vouchers", {
          params: {
            discountType: discountType && discountType !== "all" ? discountType : undefined,
            keyword: keyword?.trim() || undefined,
          },
        });
        if (res.status === 200 && res.data?.data && Array.isArray(res.data.data)) {
          return res.data.data;
        }
      } catch {
        // Fallback below
      }

      let list = [...FALLBACK_VOUCHERS];
      if (discountType && discountType !== "all") {
        list = list.filter((v) => v.discountType.toLowerCase() === discountType.toLowerCase());
      }
      if (keyword?.trim()) {
        list = list.filter((v) =>
          matchAnyField(
            [v.code, v.title, v.description, v.discountType, v.badgeText],
            keyword
          )
        );
      }
      return list;
    },
    staleTime: 1000 * 60 * 5,
  });
}

