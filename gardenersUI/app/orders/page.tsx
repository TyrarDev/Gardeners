import React from "react";
import OrdersPage from "@/modules/website/Orders";

export const metadata = {
  title: "Đơn mua của tôi | Gardeners Vietnam",
  description:
    "Theo dõi trạng thái giao hàng, lịch sử đơn mua hạt giống và vật tư làm vườn tại Gardeners.",
};

export default function OrdersRoute() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <OrdersPage />
    </div>
  );
}
