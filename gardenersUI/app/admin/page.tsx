import React from "react";
import AdminDashboard from "@/modules/admin/AdminDashboard";
import AdminGuard from "@/components/admin/AdminGuard";

export const metadata = {
  title: "Hệ thống Quản trị Gardeners Vietnam | Admin Dashboard",
  description:
    "Bảng điều khiển quản trị viên Gardeners Vietnam: Quản lý sản phẩm, đơn đặt hàng, danh mục vật tư nông nghiệp và cấu hình toàn hệ thống.",
};

export default function AdminRoute() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}
