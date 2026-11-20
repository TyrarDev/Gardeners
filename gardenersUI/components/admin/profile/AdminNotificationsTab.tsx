"use client";

import React, { useState } from "react";
import {
  Bell,
  ShoppingBag,
  PackageCheck,
  MessageSquareMore,
  BarChart3,
  ShieldAlert,
  Mail,
  Smartphone,
  Save,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import Checkbox from "@/components/ui/Checkbox";

export default function AdminNotificationsTab() {
  // Trạng thái các thông báo dành riêng cho Quản trị viên
  const [newOrderNotif, setNewOrderNotif] = useState(true);
  const [stockAlertNotif, setStockAlertNotif] = useState(true);
  const [customerReviewNotif, setCustomerReviewNotif] = useState(true);
  const [weeklyReportNotif, setWeeklyReportNotif] = useState(false);
  const [securityBreachNotif, setSecurityBreachNotif] = useState(true);

  // Kênh nhận thông báo
  const [channelBrowser, setChannelBrowser] = useState(true);
  const [channelEmail, setChannelEmail] = useState(true);

  const handleSavePreferences = () => {
    toast.success(
      "Đã lưu cài đặt thông báo",
      "Cấu hình nhận cảnh báo và thông báo quản trị đã được đồng bộ thành công."
    );
  };

  return (
    <div className="space-y-8 w-full animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Cài đặt thông báo quản trị
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Tùy chỉnh các sự kiện đơn hàng, cảnh báo kho vật tư và thông báo bảo mật hệ thống bạn muốn nhận.
          </p>
        </div>

        <button
          onClick={handleSavePreferences}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Lưu cài đặt</span>
        </button>
      </div>

      {/* Section 1: Kênh nhận thông báo */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1">
          Kênh nhận cảnh báo
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Chuông thông báo (Web App)
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Hiện thông báo trên thanh tiêu đề Admin
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={channelBrowser}
              onChange={(e) => {
                setChannelBrowser(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật kênh thông báo trình duyệt");
              }}
              aria-label="Chuông thông báo Web App"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Thư điện tử (Email Quản trị)
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Gửi các cảnh báo quan trọng về hòm thư
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={channelEmail}
              onChange={(e) => {
                setChannelEmail(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật kênh thông báo qua Email");
              }}
              aria-label="Thư điện tử Email Quản trị"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Danh mục sự kiện cần thông báo */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1">
          Sự kiện hệ thống & Nghiệp vụ bán hàng
        </h3>

        <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800 shadow-xs overflow-hidden">
          {/* Row 1: Đơn hàng mới */}
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Đơn đặt hàng mới & Cần xử lý
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Thông báo tức thì khi có khách đặt đơn hàng mới, thanh toán thành công hoặc yêu cầu hủy đơn.
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={newOrderNotif}
              onChange={(e) => {
                setNewOrderNotif(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật cài đặt thông báo đơn hàng mới");
              }}
              aria-label="Đơn đặt hàng mới & Cần xử lý"
            />
          </div>

          {/* Row 2: Cảnh báo tồn kho */}
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Cảnh báo tồn kho & Sắp hết hàng
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Cảnh báo ngay khi số lượng tồn kho của bất kỳ biến thể sản phẩm/vật tư nào giảm xuống dưới ngưỡng an toàn (dưới 5).
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={stockAlertNotif}
              onChange={(e) => {
                setStockAlertNotif(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật cảnh báo tồn kho");
              }}
              aria-label="Cảnh báo tồn kho & Sắp hết hàng"
            />
          </div>

          {/* Row 3: Đánh giá & Phản hồi */}
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <MessageSquareMore className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Đánh giá & Khiếu nại từ khách hàng
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Nhận tin thông báo khi có đánh giá chất lượng sản phẩm mới được gửi hoặc phát sinh khiếu nại đơn hàng.
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={customerReviewNotif}
              onChange={(e) => {
                setCustomerReviewNotif(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật thông báo đánh giá");
              }}
              aria-label="Đánh giá & Khiếu nại từ khách hàng"
            />
          </div>

          {/* Row 4: Báo cáo định kỳ */}
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Báo cáo tổng kết doanh thu & đơn hàng tuần
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Gửi email tổng hợp doanh thu, lượng khách mua và hiệu suất bán hàng tự động vào sáng thứ Hai mỗi tuần.
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={weeklyReportNotif}
              onChange={(e) => {
                setWeeklyReportNotif(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật thông báo báo cáo định kỳ");
              }}
              aria-label="Báo cáo tổng kết doanh thu & đơn hàng tuần"
            />
          </div>

          {/* Row 5: An ninh & Bảo mật hệ thống */}
          <div className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Cảnh báo an ninh & Đăng nhập bất thường
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Nhận email và thông báo khẩn cấp khi phát hiện đăng nhập quản trị từ IP/thiết bị mới hoặc vượt ngưỡng thử mật khẩu.
                </p>
              </div>
            </div>
            <Checkbox
              size="lg"
              checked={securityBreachNotif}
              onChange={(e) => {
                setSecurityBreachNotif(e.target.checked);
                toast.success("Thông báo", "Đã cập nhật cảnh báo bảo mật hệ thống");
              }}
              aria-label="Cảnh báo an ninh & Đăng nhập bất thường"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

