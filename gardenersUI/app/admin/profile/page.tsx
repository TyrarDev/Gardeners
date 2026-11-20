import React from "react";
import AdminDashboard from "@/modules/admin/AdminDashboard";
import AdminGuard from "@/components/admin/AdminGuard";

export const metadata = {
  title: "Hồ sơ Quản trị viên | Gardeners Vietnam Admin",
  description: "Quản lý thông tin cá nhân, bảo mật tài khoản, thiết bị và quyền riêng tư của Quản trị viên.",
};

export default function AdminProfilePage() {
  return (
    <AdminGuard>
      <AdminDashboard initialTask="profile" />
    </AdminGuard>
  );
}

