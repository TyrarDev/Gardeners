"use client";

import React, { useState } from "react";
import {
  Shield,
  EyeOff,
  FileText,
  UserCheck,
  Clock,
  Download,
  AlertOctagon,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import Checkbox from "@/components/ui/Checkbox";
import { useAuthStore } from "@/stores/useAuthStore";

export default function AdminPrivacyTab() {
  const { user } = useAuthStore();

  // State các thiết lập bảo mật dữ liệu và quyền riêng tư quản trị
  const [auditLogging, setAuditLogging] = useState(true);
  const [dataMasking, setDataMasking] = useState(true);
  const [anonymousStaff, setAnonymousStaff] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState(true);

  const [isExporting, setIsExporting] = useState(false);

  const handleExportMyAuditLogs = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      // Tạo mock file download log cá nhân của admin
      const logData = {
        adminId: user?.id || "admin-01",
        adminEmail: user?.email || "admin@gardeners.vn",
        role: "Super Admin",
        exportTime: new Date().toISOString(),
        note: "Trích xuất nhật ký thao tác cá nhân hợp lệ theo quy chuẩn bảo mật Gardeners",
        recentActivities: [
          { action: "LOGIN", status: "SUCCESS", timestamp: new Date(Date.now() - 3600000).toISOString(), ip: "127.0.0.1" },
          { action: "UPDATE_CONFIG", status: "SUCCESS", timestamp: new Date(Date.now() - 1800000).toISOString(), table: "SystemSettings" },
        ],
      };
      const blob = new Blob([JSON.stringify(logData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gardeners-admin-audit-log-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Đã trích xuất nhật ký", "Tập tin nhật ký kiểm toán cá nhân đã được tải về máy của bạn.");
    }, 600);
  };

  return (
    <div className="space-y-8 w-full animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
          Quyền riêng tư & Quản trị dữ liệu
        </h2>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Kiểm soát chính sách bảo vệ dữ liệu nhạy cảm của khách hàng, ghi vết kiểm toán (Audit Trail) và danh tính phản hồi.
        </p>
      </div>

      {/* CARD 1: CÁC THIẾT LẬP BẢO MẬT VÀ QUYỀN RIÊNG TƯ DỮ LIỆU */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800 shadow-xs overflow-hidden">
        {/* Row 1: Ghi nhật ký thao tác (Audit Log) */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Ghi nhật ký kiểm toán thao tác (Audit Trail)
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Tự động lưu lại mọi thao tác thêm, cập nhật, xóa dữ liệu và địa chỉ IP vào Nhật ký hệ thống để đối soát minh bạch.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={auditLogging}
            onChange={(e) => {
              setAuditLogging(e.target.checked);
              toast.success("Cập nhật", "Đã lưu cài đặt ghi vết kiểm toán hệ thống");
            }}
            aria-label="Ghi nhật ký kiểm toán thao tác"
          />
        </div>

        {/* Row 2: Che giấu thông tin khách hàng (Data Masking) */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <EyeOff className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Che giấu thông tin nhạy cảm của khách hàng (Data Masking)
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Ẩn bớt ký tự số điện thoại (ví dụ: 0912***456) và địa chỉ nhà trên bảng đơn hàng cho đến khi bấm vào xem chi tiết.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={dataMasking}
            onChange={(e) => {
              setDataMasking(e.target.checked);
              toast.success("Cập nhật", "Đã lưu cài đặt che giấu dữ liệu nhạy cảm");
            }}
            aria-label="Che giấu thông tin khách hàng"
          />
        </div>

        {/* Row 3: Danh tính hiển thị khi hỗ trợ */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Ẩn danh tính cá nhân khi phản hồi khách hàng
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Hiển thị đại diện là &ldquo;Ban Quản Trị Gardeners&rdquo; thay vì họ tên và email cá nhân của bạn khi trả lời phản hồi khách hàng.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={anonymousStaff}
            onChange={(e) => {
              setAnonymousStaff(e.target.checked);
              toast.success("Cập nhật", "Đã lưu cài đặt danh tính phản hồi");
            }}
            aria-label="Ẩn danh tính cá nhân khi phản hồi"
          />
        </div>

        {/* Row 4: Tự động khóa phiên khi không thao tác */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Khóa phiên làm việc tự động sau 30 phút không hoạt động
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Yêu cầu xác thực lại nếu quản trị viên rời khỏi bàn làm việc hoặc không có thao tác trong 30 phút để tránh truy cập trái phép.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={sessionTimeout}
            onChange={(e) => {
              setSessionTimeout(e.target.checked);
              toast.success("Cập nhật", "Đã lưu cài đặt tự động khóa phiên làm việc");
            }}
            aria-label="Khóa phiên làm việc tự động sau 30 phút"
          />
        </div>
      </div>

      {/* CARD 2: ĐẶC QUYỀN QUẢN TRỊ & QUY CHẾ TÀI KHOẢN ADMIN */}
      <div className="p-6 sm:p-7 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center">
            <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              Chính sách & Đặc quyền Quản trị viên
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Super Admin
              </span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Quy chế an toàn dữ liệu nội bộ và quản lý vòng đời tài khoản vận hành hệ thống.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 flex items-start gap-3">
          <AlertOctagon className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            Để đảm bảo hệ thống vận hành liên tục và chống xâm hại ngoài ý muốn, tài khoản Super Admin không thể tự xóa hoặc tự vô hiệu hóa tự do như tài khoản khách hàng thông thường. Mọi thao tác bàn giao, hủy quyền hoặc đổi người quản trị bắt buộc phải được điều phối qua ban kiểm soát kỹ thuật.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-100 dark:border-zinc-800">
          <div className="text-xs text-zinc-500">
            Bạn có thể tải về bản sao lưu nhật ký các thao tác kiểm toán của mình dưới dạng JSON để phục vụ lưu trữ cá nhân.
          </div>

          <button
            onClick={handleExportMyAuditLogs}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold transition-all cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>{isExporting ? "Đang chuẩn bị file..." : "Xuất nhật ký thao tác cá nhân"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

