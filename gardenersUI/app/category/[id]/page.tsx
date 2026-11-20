import React from "react";
import ProductsPage from "@/modules/website/Products";

export const metadata = {
  title: "Danh mục vật tư nông nghiệp | Gardeners Vietnam",
  description:
    "Khám phá hạt giống F1, đất sạch hữu cơ, phân bón vi sinh và thiết bị làm vườn theo từng danh mục chuyên biệt.",
};

export default async function CategoryRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <ProductsPage initialCategoryId={id} />
    </div>
  );
}
