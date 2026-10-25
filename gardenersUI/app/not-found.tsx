import React from "react";
import Link from "next/link";
import { Compass, Home, ShoppingBag, ArrowLeft, Search, Sparkles } from "lucide-react";
import StatusResultCard from "@/components/ui/StatusResultCard";

export default function NotFound() {
  return (
    <StatusResultCard
      status="not-found"
      badgeText="Lỗi 404 • Không tìm thấy trang"
      badgeIcon={<Compass className="w-3.5 h-3.5 text-indigo-500 animate-spin" />}
      icon={<Compass className="w-12 h-12 text-white" />}
      title="Ối! Trang này không tồn tại"
      description="Đường dẫn bạn vừa truy cập có thể đã bị gỡ bỏ, đổi tên hoặc tạm thời không khả dụng. Đừng lo lắng, hãy để Gardeners đồng hành đưa bạn trở lại khu vườn xanh mát."
      primaryAction={{
        label: "Về trang chủ",
        href: "/",
        icon: <Home className="w-4 h-4" />,
      }}
      secondaryAction={{
        label: "Khám phá sản phẩm",
        href: "/products",
        icon: <ShoppingBag className="w-4 h-4" />,
      }}
      tertiaryAction={{
        label: "Xem giỏ hàng",
        href: "/cart",
        icon: <ArrowLeft className="w-3.5 h-3.5" />,
      }}
    >
      {/* Quick Discovery Shortcuts Box */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 text-xs">
        <div className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200 mb-2.5">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <span>Gợi ý các danh mục bạn có thể quan tâm:</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-zinc-600 dark:text-zinc-400">
          <Link
            href="/products?category=cay-canh"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all font-medium text-center truncate"
          >
            🌱 Cây cảnh trong nhà
          </Link>
          <Link
            href="/products?category=cay-an-trai"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all font-medium text-center truncate"
          >
            🍊 Cây ăn trái trĩu quả
          </Link>
          <Link
            href="/products?category=chau-trong"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all font-medium text-center truncate"
          >
            🪴 Chậu & Đất dinh dưỡng
          </Link>
          <Link
            href="/products?category=dung-cu"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all font-medium text-center truncate"
          >
            ✂️ Dụng cụ làm vườn
          </Link>
        </div>
      </div>
    </StatusResultCard>
  );
}
