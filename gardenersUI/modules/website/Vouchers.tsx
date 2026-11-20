"use client";

import React, { useState } from "react";
import {
  TicketPercent,
  Truck,
  Sparkles,
  BadgePercent,
  Banknote,
} from "lucide-react";
import {
  PageHeroBanner,
  FilterToolbar,
  FilterTabOption,
} from "@/components/ui";
import { VoucherCard, VoucherCheckerBar } from "@/components/vouchers";
import { useVouchersQuery } from "@/hooks/useVouchersQuery";

type VoucherFilterTab = "all" | "Percent" | "FixedAmount" | "FreeShip";

const VOUCHER_TABS: FilterTabOption<VoucherFilterTab>[] = [
  { id: "all", label: "Tất cả ưu đãi" },
  {
    id: "Percent",
    label: "Giảm theo %",
    icon: <BadgePercent className="w-3.5 h-3.5" />,
  },
  {
    id: "FixedAmount",
    label: "Giảm tiền mặt",
    icon: <Banknote className="w-3.5 h-3.5" />,
  },
  {
    id: "FreeShip",
    label: "Miễn phí vận chuyển",
    icon: <Truck className="w-3.5 h-3.5" />,
  },
];

export default function VouchersPage() {
  const [activeTab, setActiveTab] = useState<VoucherFilterTab>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const { data: vouchers = [], isLoading } = useVouchersQuery(
    activeTab,
    searchQuery
  );

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      <PageHeroBanner
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Kho Voucher & Ưu đãi" },
        ]}
        badgeIcon={<TicketPercent className="w-3.5 h-3.5" />}
        badgeText="Độc Quyền Thành Viên Gardeners"
        title="Kho Voucher & Ưu Đãi Nông Nghiệp"
        description="Săn mã giảm giá hạt giống F1, đất sạch vi sinh, phân bón hữu cơ và phiếu miễn phí vận chuyển toàn quốc dành riêng cho nhà vườn đô thị."
        stats={[
          {
            label: "Mã đang mở",
            value: `${vouchers.length} Voucher khả dụng`,
            accent: "default",
          },
          {
            label: "Đặc quyền Freeship",
            value: (
              <>
                <Truck className="w-3.5 h-3.5" /> Đơn từ 199K
              </>
            ),
            accent: "emerald",
          },
        ]}
      />

      <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 space-y-6">
        {/* Interactive Voucher Code Validator via GET /api/vouchers/{code} */}
        <VoucherCheckerBar />

        <FilterToolbar
          tabs={VOUCHER_TABS}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Tìm theo mã (GARDEN10, FREESHIP30) hoặc tên chương trình..."
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-60 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-6 animate-pulse"
              />
            ))}
          </div>
        ) : vouchers.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
              Không tìm thấy mã ưu đãi phù hợp
            </h2>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Hãy thử xóa từ khóa tìm kiếm hoặc chọn mục &ldquo;Tất cả ưu đãi&rdquo; để xem toàn bộ
              voucher hiện hành.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("all");
                setSearchQuery("");
              }}
              className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              Xem tất cả Voucher
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {vouchers.map((voucher) => (
              <VoucherCard key={voucher.id} voucher={voucher} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

