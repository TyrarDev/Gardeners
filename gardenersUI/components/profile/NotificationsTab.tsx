"use client";

import React, { useState } from "react";
import { Bell, ShoppingBag, Tag, ShieldAlert } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import Checkbox from "@/components/ui/Checkbox";

export default function NotificationsTab() {
  const [orderNotifs, setOrderNotifs] = useState(true);
  const [promoNotifs, setPromoNotifs] = useState(true);
  const [securityNotifs, setSecurityNotifs] = useState(true);

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
          Cài đặt thông báo
        </h2>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Lựa chọn các loại thông báo bạn muốn nhận qua ứng dụng và email.
        </p>
      </div>

      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800 shadow-xs overflow-hidden">
        {/* Row 1 */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Cập nhật đơn hàng & Vận chuyển
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Thông báo khi đơn hàng được xác nhận, đóng gói và đang giao tới bạn.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={orderNotifs}
            onChange={(e) => {
              setOrderNotifs(e.target.checked);
              toast.success("Thông báo", "Đã cập nhật cài đặt thông báo đơn hàng");
            }}
            aria-label="Cập nhật đơn hàng & Vận chuyển"
          />
        </div>

        {/* Row 2 */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Ưu đãi, mã giảm giá & Khuyến mãi
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Nhận voucher độc quyền và các chương trình giảm giá nông sản, cây cảnh.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={promoNotifs}
            onChange={(e) => {
              setPromoNotifs(e.target.checked);
              toast.success("Thông báo", "Đã cập nhật cài đặt thông báo khuyến mãi");
            }}
            aria-label="Ưu đãi, mã giảm giá & Khuyến mãi"
          />
        </div>

        {/* Row 3 */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Cảnh báo bảo mật tài khoản
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Nhận email cảnh báo ngay lập tức nếu phát hiện đăng nhập từ vị trí mới.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={securityNotifs}
            onChange={(e) => {
              setSecurityNotifs(e.target.checked);
              toast.success("Thông báo", "Đã cập nhật cài đặt bảo mật");
            }}
            aria-label="Cảnh báo bảo mật tài khoản"
          />
        </div>
      </div>
    </div>
  );
}
