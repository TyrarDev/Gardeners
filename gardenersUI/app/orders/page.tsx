import React, { Suspense } from "react";
import OrdersPage from "@/modules/website/Orders";

export const metadata = {
  title: "Đơn mua của tôi | Gardeners Vietnam",
  description:
    "Theo dõi trạng thái giao hàng, lịch sử đơn mua hạt giống và vật tư làm vườn tại Gardeners.",
};

async function OrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  return <OrdersPage initialTab={sp?.tab} />;
}

export default function OrdersRoute({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-zinc-950" />}>
        <OrdersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
