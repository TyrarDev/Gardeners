import React from "react";
import GuidesPage from "@/modules/website/Guides";

export const metadata = {
  title: "Cẩm nang gieo trồng & Kỹ thuật nông nghiệp | Gardeners Vietnam",
  description:
    "Hướng dẫn kỹ thuật ủ hạt giống F1, công thức phối trộn đất sạch và phòng trị sâu bệnh sinh học từ chuyên gia Gardeners.",
};

export default function GuidesRoute() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <GuidesPage />
    </div>
  );
}
