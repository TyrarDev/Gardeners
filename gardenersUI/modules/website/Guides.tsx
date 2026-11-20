"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Sprout,
  Layers,
  FlaskConical,
  Bug,
  Sparkles,
} from "lucide-react";
import {
  PageHeroBanner,
  FilterToolbar,
  FilterTabOption,
  toast,
} from "@/components/ui";
import { GuideCard, GuideDetailModal } from "@/components/guides";
import { useGuidesQuery } from "@/hooks/useGuidesQuery";
import { useChatBotStore } from "@/stores/useChatBotStore";
import { GuideItem } from "@/types";

type GuideCategoryTab =
  | "all"
  | "Gieo trồng"
  | "Giá thể & Đất"
  | "Phân bón"
  | "Sâu bệnh";

const GUIDE_TABS: FilterTabOption<GuideCategoryTab>[] = [
  { id: "all", label: "Tất cả chủ đề" },
  {
    id: "Gieo trồng",
    label: "Kỹ thuật Gieo trồng",
    icon: <Sprout className="w-3.5 h-3.5" />,
  },
  {
    id: "Giá thể & Đất",
    label: "Giá thể & Đất sạch",
    icon: <Layers className="w-3.5 h-3.5" />,
  },
  {
    id: "Phân bón",
    label: "Phân bón hữu cơ",
    icon: <FlaskConical className="w-3.5 h-3.5" />,
  },
  {
    id: "Sâu bệnh",
    label: "Phòng trị Sâu bệnh",
    icon: <Bug className="w-3.5 h-3.5" />,
  },
];

export default function GuidesPage() {
  const [activeTab, setActiveTab] = useState<GuideCategoryTab>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGuide, setSelectedGuide] = useState<GuideItem | null>(null);

  const { data: guides = [], isLoading } = useGuidesQuery(
    activeTab,
    searchQuery
  );

  const handleAskAI = (guide: GuideItem) => {
    const chatStore = useChatBotStore.getState();
    chatStore.openChat();
    chatStore.sendMessage(
      `Hãy hướng dẫn chi tiết thêm cho tôi về chủ đề: "${guide.title}" và gợi ý vật tư phù hợp.`
    );
    toast.info(
      "Đã kết nối Trợ lý AI Gardeners",
      `Đang phân tích chuyên sâu chủ đề "${guide.title}"...`
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      <PageHeroBanner
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Cẩm nang gieo trồng" },
        ]}
        badgeIcon={<BookOpen className="w-3.5 h-3.5" />}
        badgeText="Thư Viện Tri Thức Nông Nghiệp Đô Thị"
        title="Cẩm Nang Gieo Trồng & Chăm Sóc Cây"
        description="Tổng hợp quy trình chuẩn từ kỹ sư nông nghiệp: cách ủ hạt giống F1 nảy mầm 95%, tỷ lệ phối trộn đất sạch không nén bí và phác đồ trị sâu bệnh sinh học."
        stats={[
          {
            label: "Bài viết kỹ thuật",
            value: `${guides.length} Quy trình chuẩn`,
            accent: "default",
          },
          {
            label: "Trợ lý AI 24/7",
            value: (
              <>
                <Sparkles className="w-3.5 h-3.5" /> Tích hợp RAG Nội bộ
              </>
            ),
            accent: "emerald",
          },
        ]}
      />

      <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 space-y-6">
        <FilterToolbar
          tabs={GUIDE_TABS}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Tìm kỹ thuật (VD: ủ hạt giống, dầu neem, đất sạch, akadama)..."
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-96 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-5 animate-pulse"
              />
            ))}
          </div>
        ) : guides.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
              <BookOpen className="w-8 h-8" />
            </div>
            <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
              Không tìm thấy bài hướng dẫn phù hợp
            </h2>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Hãy thử chọn mục &ldquo;Tất cả chủ đề&rdquo; hoặc hỏi trực tiếp Trợ lý AI Gardeners ở
              góc phải màn hình.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("all");
                setSearchQuery("");
              }}
              className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              Xem tất cả Cẩm nang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {guides.map((guide) => (
              <GuideCard
                key={guide.id}
                guide={guide}
                onReadDetail={setSelectedGuide}
                onAskAI={handleAskAI}
              />
            ))}
          </div>
        )}
      </main>

      <GuideDetailModal
        guide={selectedGuide}
        onClose={() => setSelectedGuide(null)}
        onAskAI={handleAskAI}
      />
    </div>
  );
}

