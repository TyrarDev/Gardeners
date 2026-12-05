import React, { Suspense } from "react";
import AdminDashboard from "@/modules/admin/AdminDashboard";
import AdminGuard from "@/components/admin/AdminGuard";
import type { AdminTaskKey } from "@/components/admin/AdminSidebar";

export const metadata = {
  title: "Hệ thống Quản trị Gardeners Vietnam | Admin Dashboard",
  description:
    "Bảng điều khiển quản trị viên Gardeners Vietnam: Quản lý sản phẩm, đơn đặt hàng, danh mục vật tư nông nghiệp và cấu hình toàn hệ thống.",
};

interface AdminRouteProps {
  searchParams: Promise<{
    task?: string;
    section?: string;
    ptab?: string;
  }>;
}

async function AdminContent({ searchParams }: AdminRouteProps) {
  const sp = await searchParams;
  return (
    <AdminGuard>
      <AdminDashboard
        initialTask={sp?.task as AdminTaskKey | undefined}
        initialSection={sp?.section}
        initialProfileTab={sp?.ptab}
      />
    </AdminGuard>
  );
}

export default function AdminRoute({ searchParams }: AdminRouteProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-zinc-950" />}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
