import ProductsPage from "@/modules/website/Products";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cửa hàng Nông Nghiệp & Vật Tư Làm Vườn | Gardeners",
  description:
    "Danh mục hạt giống F1 thuần chủng, đất sạch hữu cơ Namix, phân bón sinh học và dụng cụ làm vườn chính hãng. Giao hàng toàn quốc.",
};

export default function ProductsRoute() {
  return <ProductsPage />;
}
