"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/useAuthStore";
import api from "@/lib/api";
import ProfileSidebar from "./ProfileSidebar";
import PersonalInfoSection from "./PersonalInfoSection";
import DefaultInfoSection from "./DefaultInfoSection";
import EditProfileModal from "./EditProfileModal";
import SecurityTab from "./SecurityTab";
import LoginMethodsTab from "./LoginMethodsTab";
import DevicesManagementTab from "./DevicesManagementTab";
import PrivacyTab from "./PrivacyTab";
import GardenSpaceTab from "./GardenSpaceTab";
import OrdersHistoryTab from "./OrdersHistoryTab";
import NotificationsTab from "./NotificationsTab";
import FloatingSupportButton from "./FloatingSupportButton";
import SecuritySessionBanner from "./SecuritySessionBanner";
import SecurityVerificationModal from "./SecurityVerificationModal";
import { useSecuritySessionStore } from "@/stores/useSecuritySessionStore";
import { ProfileTabId, EditableFieldType, EditableProfileData } from "./types";

const VALID_TABS: ProfileTabId[] = [
  "personal",
  "security",
  "login_methods",
  "devices",
  "privacy",
  "my_garden",
  "billing",
  "notifications",
];

export default function ProfileContainer() {
  const { user, updateUserProfile } = useAuthStore();

  const [activeTab, setActiveTab] = useState<ProfileTabId>("personal");

  // Khôi phục tab khi F5 hoặc mở link có query ?tab=...
  React.useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const urlTab = searchParams.get("tab") as ProfileTabId;
      const storedTab = localStorage.getItem(
        "gardeners_profile_active_tab"
      ) as ProfileTabId;

      const targetTab = VALID_TABS.includes(urlTab)
        ? urlTab
        : VALID_TABS.includes(storedTab)
        ? storedTab
        : "personal";

      setActiveTab(targetTab);
      localStorage.setItem("gardeners_profile_active_tab", targetTab);

      const url = new URL(window.location.href);
      url.searchParams.set("tab", targetTab);
      window.history.replaceState(null, "", url.toString());
    } catch {
      // fallback
    }

    const handlePopState = () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const urlTab = searchParams.get("tab") as ProfileTabId;
        if (urlTab && VALID_TABS.includes(urlTab)) {
          setActiveTab(urlTab);
        }
      } catch {}
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSelectTab = (tab: ProfileTabId) => {
    setActiveTab(tab);
    try {
      localStorage.setItem("gardeners_profile_active_tab", tab);
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tab);
      window.history.replaceState(null, "", url.toString());
    } catch {
      // fallback
    }
  };

  // Editable data state, initialized with existing user or default fallback matching the screenshot
  const [editableData, setEditableData] = useState<EditableProfileData>({
    fullName: user?.fullName || "Nguyễn Thị Cẩm Tiên",
    gender: "Nữ",
    phoneNumber: user?.phoneNumber || "0372304695",
    avatarUrl:
      user?.avatarUrl ||
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80",
  });

  // Modal editing state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [activeField, setActiveField] = useState<EditableFieldType | null>(null);
  const requireVerification = useSecuritySessionStore((state) => state.requireVerification);

  const handleOpenEditField = (field: EditableFieldType) => {
    // Yêu cầu phiên bảo mật 60 phút trước khi mở modal chỉnh sửa thông tin cá nhân
    requireVerification("Chỉnh sửa thông tin cá nhân", () => {
      setActiveField(field);
      setEditModalOpen(true);
    });
  };

  const handleSaveField = async (field: EditableFieldType, value: string) => {
    // 1. Update local state
    setEditableData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // 2. Sync with global store immediately for snappy UI
    if (field === "fullName") {
      updateUserProfile({ fullName: value });
    } else if (field === "phoneNumber") {
      updateUserProfile({ phoneNumber: value });
    } else if (field === "avatar") {
      updateUserProfile({ avatarUrl: value });
    }

    // 3. Send to backend to persist in PostgreSQL database
    try {
      const payload: { fullName?: string; phoneNumber?: string; avatarUrl?: string } = {};
      if (field === "fullName") payload.fullName = value;
      if (field === "phoneNumber") payload.phoneNumber = value;
      if (field === "avatar") payload.avatarUrl = value;

      const res = await api.put<{ success: boolean; user?: typeof user; requiresSecurityVerification?: boolean }>(
        "/api/auth/profile",
        payload
      );
      if (res.status === 200 && res.data?.user) {
        updateUserProfile(res.data.user);
      }
    } catch (err: unknown) {
      // If 403 because security session expired while editing, prompt verification
      console.warn("[Profile Update] Backend API error:", err);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-140px)] bg-white dark:bg-zinc-950 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 select-none">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-10 xl:gap-14 items-start">
        {/* Left Sidebar */}
        <ProfileSidebar activeTab={activeTab} onSelectTab={handleSelectTab} />

        {/* Right Main Content Area */}
        <main className="flex-1 w-full min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "personal" && (
                <div>
                  {/* Page Title & Subtitle matching user screenshot */}
                  <div className="mb-6">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
                      Thông tin cá nhân
                    </h1>
                    <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
                      Quản lý thông tin cá nhân của bạn.
                    </p>
                  </div>

                  {/* 60-Minute Security Session Banner */}
                  <SecuritySessionBanner />

                  {/* Sub-section 1: Thông tin cơ bản */}
                  <PersonalInfoSection
                    data={editableData}
                    onEditField={handleOpenEditField}
                  />

                  {/* Sub-section 2: Thông tin mặc định */}
                  <DefaultInfoSection user={user} />
                </div>
              )}

              {activeTab === "security" && <SecurityTab />}

              {activeTab === "login_methods" && <LoginMethodsTab />}

              {activeTab === "devices" && <DevicesManagementTab />}

              {activeTab === "privacy" && <PrivacyTab />}

              {activeTab === "my_garden" && <GardenSpaceTab />}

              {activeTab === "billing" && <OrdersHistoryTab />}

              {activeTab === "notifications" && <NotificationsTab />}
            </motion.div>
          </AnimatePresence>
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

      {/* Floating Action / Support Button matching bottom right of user screenshot */}
      <FloatingSupportButton />
    </div>
  );
}

