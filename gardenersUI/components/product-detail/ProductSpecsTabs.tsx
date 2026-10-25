"use client";

import React, { useState } from "react";
import {
  FileText,
  Sprout,
  ListFilter,
  ShieldAlert,
  Droplets,
  Sun,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { ProductItem } from "@/types";

interface ProductSpecsTabsProps {
  product: ProductItem;
}

export const ProductSpecsTabs: React.FC<ProductSpecsTabsProps> = ({ product }) => {
  const [activeTab, setActiveTab] = useState<"desc" | "guide" | "specs" | "policy">("desc");

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-10 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
      {/* Tabs Navigation */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar gap-2 sm:gap-6">
        <button
          type="button"
          onClick={() => setActiveTab("desc")}
          className={`pb-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "desc"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Mô tả chi tiết</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("guide")}
          className={`pb-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "guide"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <Sprout className="w-4 h-4" />
          <span>Hướng dẫn canh tác</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("specs")}
          className={`pb-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "specs"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <ListFilter className="w-4 h-4" />
          <span>Thông số kỹ thuật</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("policy")}
          className={`pb-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "policy"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Cam kết & Đổi trả</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="pt-6 text-left">
        {/* 1. MÔ TẢ CHI TIẾT */}
        {activeTab === "desc" && (
          <div className="space-y-6 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
              {product.description ||
                "Sản phẩm được tuyển chọn và kiểm định chất lượng nghiêm ngặt bởi đội ngũ chuyên gia nông nghiệp Gardeners. Phù hợp cho cả ban công căn hộ, sân thượng đô thị và trang trại nhà vườn sinh thái."}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>100% Hữu cơ & Tự nhiên</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Không pha tạp chất hóa học độc hại, an toàn tuyệt đối cho rau ăn lá và cây gia vị gia đình.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Năng suất vượt trội</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Được kiểm tra thực tế đạt tỷ lệ nảy mầm và sinh trưởng đồng đều trong điều kiện khí hậu Việt Nam.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                  <Sprout className="w-4 h-4 shrink-0" />
                  <span>Dễ trồng & Tiết kiệm thời gian</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Thích hợp cho cả người mới bắt đầu làm vườn và các nhà vườn chuyên canh kinh nghiệm.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 2. HƯỚNG DẪN CANH TÁC */}
        {activeTab === "guide" && (
          <div className="space-y-6">
            {product.usageInstruction ? (
              <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40">
                <h4 className="font-bold text-emerald-800 dark:text-emerald-400 text-sm mb-2">
                  Hướng dẫn chi tiết từ nhà cung cấp:
                </h4>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {product.usageInstruction}
                </p>
              </div>
            ) : null}

            {/* Quick 4 Steps Guide */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-xs">
                  1
                </div>
                <h5 className="font-bold text-xs text-zinc-900 dark:text-zinc-100">Chuẩn bị giá thể</h5>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Trộn đất tơi xốp, thoát nước tốt. Có thể bổ sung thêm xơ dừa hoặc trùn quế tạo độ ẩm.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-xs">
                  2
                </div>
                <h5 className="font-bold text-xs text-zinc-900 dark:text-zinc-100">Gieo trồng & Bón lót</h5>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Ngâm ủ hạt giống ấm hoặc rải đều phân bón theo liều lượng khuyến nghị trên bao bì.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-xs">
                  3
                </div>
                <h5 className="font-bold text-xs text-zinc-900 dark:text-zinc-100">Tưới nước & Ánh sáng</h5>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Tưới phun sương 2 lần/ngày (sáng sớm và chiều mát). Đặt nơi có ánh sáng mặt trời 4-6h/ngày.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-xs">
                  4
                </div>
                <h5 className="font-bold text-xs text-zinc-900 dark:text-zinc-100">Chăm sóc & Thu hoạch</h5>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Bón thúc vi sinh định kỳ 10-15 ngày/lần. Thu hoạch đúng độ tuổi để giữ trọn dinh dưỡng và hương vị.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. THÔNG SỐ KỸ THUẬT */}
        {activeTab === "specs" && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                <tr>
                  <td className="py-3 px-4 w-1/3 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Tên sản phẩm
                  </td>
                  <td className="py-3 px-4 font-semibold text-zinc-800 dark:text-zinc-200 rounded-r-xl">
                    {product.name}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Danh mục chuyên ngành
                  </td>
                  <td className="py-3 px-4 font-semibold text-zinc-800 dark:text-zinc-200 rounded-r-xl">
                    {product.categoryName}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Thương hiệu phân phối
                  </td>
                  <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400 rounded-r-xl">
                    Gardeners Vietnam (Chính Hãng)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Quy chuẩn đóng gói
                  </td>
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300 rounded-r-xl">
                    Bao bì tráng bạc chống ẩm, kín khí theo tiêu chuẩn ISO Nông Nghiệp
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Tỷ lệ nảy mầm / Hiệu quả
                  </td>
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300 rounded-r-xl">
                    ≥ 85% (Kiểm nghiệm theo quy chuẩn TCVN)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Hạn sử dụng
                  </td>
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300 rounded-r-xl">
                    24 tháng kể từ ngày sản xuất in trên bao bì
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-zinc-500 bg-slate-50/60 dark:bg-zinc-800/40 rounded-l-xl">
                    Điều kiện bảo quản
                  </td>
                  <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300 rounded-r-xl">
                    Nơi khô ráo, thoáng mát (dưới 30°C), tránh ánh nắng trực tiếp
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* 4. CAM KẾT & CHÍNH SÁCH */}
        {activeTab === "policy" && (
          <div className="space-y-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <h4 className="font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                Cam kết 100% nảy mầm & tươi tốt
              </h4>
              <p>
                Nếu sản phẩm hạt giống hoặc cây giống không nảy mầm khi người trồng làm đúng theo tờ hướng dẫn canh tác đi kèm, Gardeners cam kết gửi bù sản phẩm mới hoàn toàn miễn phí hoặc hoàn tiền trong vòng 14 ngày.
              </p>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-zinc-900 dark:text-zinc-100">Quy trình đổi trả sản phẩm lỗi vận chuyển:</h5>
              <ul className="list-disc pl-5 space-y-1 text-zinc-500 dark:text-zinc-400">
                <li>Quay video khi mở kiện hàng giao từ shipper.</li>
                <li>Liên hệ hotline hỗ trợ kỹ thuật trong vòng 48 giờ kể từ khi nhận kiện hàng.</li>
                <li>Gardeners sẽ cho shipper thu hồi và giao kiện hàng mới ngay lập tức.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
