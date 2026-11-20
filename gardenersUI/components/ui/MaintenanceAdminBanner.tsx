"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, PowerOff, Settings2, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";

export default function MaintenanceAdminBanner() {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const handleTurnOffMaintenance = async () => {
    setLoading(true);
    try {
      const res = await api.put("/api/admin/system/settings", {
        MAINTENANCE_MODE: "false",
      });
      if (res.status === 200 && res.data?.success) {
        toast.success(
          "Đã tắt chế độ bảo trì",
          "Website bán hàng đã được mở lại cho khách hàng bình thường."
        );
        queryClient.invalidateQueries({ queryKey: ["system-settings-public"] });
      } else {
        toast.error("Thao tác thất bại", "Không thể cập nhật cấu hình bảo trì.");
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white py-2 px-4 sm:px-8 text-xs font-semibold shadow-md flex flex-wrap items-center justify-between gap-2.5 z-50 sticky top-0">
      <div className="flex items-center gap-2">
        <span className="p-1 rounded-md bg-white/20 text-white shrink-0">
          <AlertTriangle className="w-3.5 h-3.5" />
        </span>
        <span>
          <strong>CHẾ ĐỘ BẢO TRÌ ĐANG BẬT:</strong> Khách hàng hiện không thể truy cập website. Chỉ tài khoản Quản trị viên mới xem được nội dung.
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTurnOffMaintenance}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-amber-900 hover:bg-amber-50 font-bold transition-all cursor-pointer shadow-xs disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <PowerOff className="w-3 h-3 text-rose-600" />
          )}
          <span>Tắt bảo trì ngay</span>
        </button>

        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-800/60 hover:bg-amber-900 text-white font-medium transition-all"
        >
          <Settings2 className="w-3 h-3" />
          <span>Vào Quản trị</span>
        </Link>
      </div>
    </div>
  );
}

