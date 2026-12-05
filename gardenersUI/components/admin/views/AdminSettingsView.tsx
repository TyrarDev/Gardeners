import React from "react";
import SystemSettingsPanel from "@/components/admin/system/SystemSettingsPanel";

export default function AdminSettingsView({ initialSection }: { initialSection?: string } = {}) {
  return (
    <div className="flex-1 flex flex-col animate-in fade-in duration-300">
      <SystemSettingsPanel initialSection={initialSection} />
    </div>
  );
}
