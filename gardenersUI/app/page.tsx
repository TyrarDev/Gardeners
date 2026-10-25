import Home from "@/modules/website/Home";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gardeners - Cửa hàng Nông Nghiệp & Vật Tư Trồng Cây",
  description: "Chuyên cung cấp hạt giống F1, đất sạch, giá thể, phân bón hữu cơ và dụng cụ làm vườn chính hãng.",
  other: {
    "zalo-platform-site-verification": "P-QaBhAI3oHJb9SSaeGG54-sbW-Zm4rJEJ8n",
  },

};
export default function App() {
  return (
    <Home />
  );
}
