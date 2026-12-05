"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import AdminProfileSidebar from "../profile/AdminProfileSidebar";
import { AdminProfileTabId } from "../profile/types";
import { EditableFieldType, EditableProfileData } from "@/components/profile/types";

// Shared Profile Section Tabs (Calling the exact same auth endpoints)
import PersonalInfoSection from "@/components/profile/PersonalInfoSection";
import DefaultInfoSection from "@/components/profile/DefaultInfoSection";
import EditProfileModal from "@/components/profile/EditProfileModal";
import SecurityTab from "@/components/profile/SecurityTab";
import LoginMethodsTab from "@/components/profile/LoginMethodsTab";
import DevicesManagementTab from "@/components/profile/DevicesManagementTab";
import AdminPrivacyTab from "../profile/AdminPrivacyTab";
import AdminNotificationsTab from "../profile/AdminNotificationsTab";
import SecuritySessionBanner from "@/components/profile/SecuritySessionBanner";
import SecurityVerificationModal from "@/components/profile/SecurityVerificationModal";
import { useSecuritySessionStore } from "@/stores/useSecuritySessionStore";

const VALID_ADMIN_PROFILE_TABS: AdminProfileTabId[] = [
  "personal",
  "security",
  "login_methods",
  "devices",
  "privacy",
  "notifications",
];

export default function AdminProfileView({ initialTab }: { initialTab?: string } = {}) {
  const { user, updateUserProfile } = useAuthStore();
  const searchParams = useSearchParams();
  const [tabOverride, setTabOverride] = useState<{
    search: string;
    tab: AdminProfileTabId;
  } | null>(null);

  const currentSearch = searchParams.toString();
  const urlTab = searchParams.get("ptab") as AdminProfileTabId | null;

  const activeTab: AdminProfileTabId =
    tabOverride && tabOverride.search === currentSearch
      ? tabOverride.tab
      : urlTab && VALID_ADMIN_PROFILE_TABS.includes(urlTab)
      ? urlTab
      : !currentSearch && initialTab && VALID_ADMIN_PROFILE_TABS.includes(initialTab as AdminProfileTabId)
      ? (initialTab as AdminProfileTabId)
      : "personal";

  const handleSelectProfileTab = (nextTab: AdminProfileTabId) => {
    try {
      const url = new URL(window.location.href);
      if (nextTab === "personal") {
        url.searchParams.delete("ptab");
      } else {
        url.searchParams.set("ptab", nextTab);
      }
      setTabOverride({ search: url.searchParams.toString(), tab: nextTab });
      window.history.replaceState(null, "", url.toString());
    } catch {
      setTabOverride({ search: currentSearch, tab: nextTab });
    }
  };

  const [editableData, setEditableData] = useState<EditableProfileData>({
    fullName: user?.fullName || "Quản trị viên",
    gender: "Khác",
    phoneNumber: user?.phoneNumber || "",
    avatarUrl: user?.avatarUrl || "",
  });

  // Đồng bộ thông tin khi user store thay đổi
  useEffect(() => {
    if (user) {
      setEditableData((prev) => ({
        ...prev,
        fullName: user.fullName || prev.fullName,
        phoneNumber: user.phoneNumber || prev.phoneNumber,
        avatarUrl: user.avatarUrl || prev.avatarUrl,
      }));
    }
  }, [user]);

  // Modal editing state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeField, setActiveField] = useState<EditableFieldType | null>(null);
  const requireVerification = useSecuritySessionStore((state) => state.requireVerification);

  const handleOpenEditField = (field: EditableFieldType) => {
    requireVerification("Chỉnh sửa thông tin quản trị viên", () => {
      setActiveField(field);
      setEditModalOpen(true);
    });
  };

  const handleSaveField = async (field: EditableFieldType, value: string) => {
    setEditableData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === "fullName") {
      updateUserProfile({ fullName: value });
    } else if (field === "phoneNumber") {
      updateUserProfile({ phoneNumber: value });
    } else if (field === "avatar") {
      updateUserProfile({ avatarUrl: value });
    }

    try {
      const payload: { fullName?: string; phoneNumber?: string; avatarUrl?: string } = {};
      if (field === "fullName") payload.fullName = value;
      if (field === "phoneNumber") payload.phoneNumber = value;
      if (field === "avatar") payload.avatarUrl = value;

      const res = await api.put<{ success: boolean; user?: typeof user }>(
        "/api/auth/profile",
        payload
      );
      if (res.status === 200 && res.data?.user) {
        updateUserProfile(res.data.user);
        toast.success("Thành công", "Đã cập nhật hồ sơ quản trị viên.");
      }
    } catch (err: any) {
      toast.error(
        "Cập nhật thất bại",
        err?.response?.data?.message || "Không thể lưu thông tin hồ sơ lên máy chủ."
      );
    }
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sidebar for Admin Profile */}
        <AdminProfileSidebar activeTab={activeTab} onSelectTab={handleSelectProfileTab} />

        {/* Right Main Content Area */}
        <main className="flex-1 w-full min-w-0">
          <div key={activeTab}>
            {activeTab === "personal" && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
                    Thông tin cá nhân quản trị
                  </h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Quản lý tên hiển thị, số điện thoại, ảnh đại diện và vai trò tài khoản quản trị viên.
                  </p>
                </div>

                {/* 60-Minute Security Session Banner */}
                <SecuritySessionBanner />

                {/* Thông tin cơ bản có thể sửa */}
                <PersonalInfoSection
                  data={editableData}
                  onEditField={handleOpenEditField}
                />

                {/* Thông tin mặc định (Email, Cấp bậc Admin, Ngày tạo) */}
                <DefaultInfoSection user={user} />
              </div>
            )}

            {activeTab === "security" && <SecurityTab />}

            {activeTab === "login_methods" && <LoginMethodsTab />}

            {activeTab === "devices" && <DevicesManagementTab />}

            {activeTab === "privacy" && <AdminPrivacyTab />}

            {activeTab === "notifications" && <AdminNotificationsTab />}
          </div>
        </main>
      </div>

      {/* Field Editing Modal */}
      <EditProfileModal
        isOpen={editModalOpen}
        activeField={activeField}
        currentData={editableData}
        onClose={() => setEditModalOpen(false)}
        onSave={handleSaveField}
      />

      {/* 60-Minute Security Session Verification Modal */}
      <SecurityVerificationModal />
    </div>
  );
}

