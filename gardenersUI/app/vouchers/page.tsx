import React from "react";
import VouchersPage from "@/modules/website/Vouchers";

export const metadata = {
  title: "Kho Voucher & Ưu đãi | Gardeners Vietnam",
  description:
    "Săn mã giảm giá hạt giống F1, đất sạch hữu cơ và mã Freeship toàn quốc tại Gardeners Vietnam.",
};

export default function VouchersRoute() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <VouchersPage />
    </div>
  );
}
