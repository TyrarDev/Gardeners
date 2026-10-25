"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/useAuthStore";
import MobileNavBottomBar from "./mobile-nav/MobileNavBottomBar";
import MobileMenuModal from "./mobile-nav/MobileMenuModal";
import MobileSearchModal from "./mobile-nav/MobileSearchModal";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  const { user, isAuthenticated, setLogoutModalOpen } = useAuthStore();

  // Active modal state: null (closed) | "menu" | "search"
  const [activeModal, setActiveModal] = useState<"menu" | "search" | null>(null);

  // Close modal when navigating to a new URL
  useEffect(() => {
    setActiveModal(null);
  }, [pathname]);

  // Lock body scroll when any modal is open
  useEffect(() => {
    if (activeModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [activeModal]);

  // Handle toggling menu modal
  const handleToggleMenu = () => {
    setActiveModal((prev) => (prev === "menu" ? null : "menu"));
  };

  // Handle toggling search modal
  const handleToggleSearch = () => {
    setActiveModal((prev) => (prev === "search" ? null : "search"));
  };

  // Handle clicking the Avatar on the right of the bottom nav
  const handleAvatarClick = () => {
    if (isAuthenticated) {
      // Khi nhấn vào avatar sẽ hỏi có muốn đăng xuất không
      setActiveModal(null);
      setLogoutModalOpen(true);
    } else {
      setActiveModal(null);
      router.push("/auth");
    }
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. BOTTOM SHEET MODAL (DRAWER TRƯỢT TỪ DƯỚI LÊN CHO MENU VÀ TÌM KIẾM)      */}
      {/* Chuyển giữa Menu và Tìm kiếm: KHÔNG TRƯỢT lại, chuyển trực tiếp nội dung   */}
      {/* Khi đóng modal: TRƯỢT XUỐNG mượt mà                                        */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {activeModal && (
          <div className="block lg:hidden">
            {/* Backdrop làm mờ toàn màn hình */}
            <motion.div
              key="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setActiveModal(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 cursor-pointer"
              aria-hidden="true"
            />

            {/* Container Sheet Modal - kéo dài xuống tận đáy bottom-0, nội dung có pb-[64px] để dừng ngay trên thanh nav */}
            <motion.div
              key="mobile-nav-modal-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{
                type: "spring",
                damping: 28,
                stiffness: 300,
                mass: 0.8,
              }}
              className="fixed inset-x-0 bottom-0 z-40 max-h-[85vh] bg-white dark:bg-zinc-900 rounded-t-[28px] border-t border-x border-zinc-200/90 dark:border-zinc-800 shadow-[0_-16px_48px_rgba(0,0,0,0.22)] overflow-hidden flex flex-col pb-[64px]"
            >
              {/* Grab Drag Handle */}
              <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto my-3 shrink-0" />

              {/* Nội dung Sheet: Đổi view giữa Menu và Search mượt mà, không bị chớp hay trễ nội dung */}
              <div className="flex-1 overflow-y-auto px-5 pb-4">
                {activeModal === "menu" ? (
                  <MobileMenuModal
                    onClose={() => setActiveModal(null)}
                    onOpenSearch={() => setActiveModal("search")}
                  />
                ) : (
                  <MobileSearchModal
                    onClose={() => setActiveModal(null)}
                    onOpenMenu={() => setActiveModal("menu")}
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* 2. THANH ĐIỀU HƯỚNG DƯỚI GHIM CỐ ĐỊNH Ở MOBILE (CÓ Ô TÌM KIẾM HÕM XUỐNG) */}
      {/* ========================================================================= */}
      <MobileNavBottomBar
        activeModal={activeModal}
        onToggleMenu={handleToggleMenu}
        onToggleSearch={handleToggleSearch}
        user={user}
        isAuthenticated={isAuthenticated}
        onAvatarClick={handleAvatarClick}
      />
    </>
  );
}
