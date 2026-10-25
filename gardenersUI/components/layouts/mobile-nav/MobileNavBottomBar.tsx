"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, Home, Search, Store, User } from "lucide-react";
import { UserProfile } from "@/types";

interface MobileNavBottomBarProps {
  activeModal: "menu" | "search" | null;
  onToggleMenu: () => void;
  onToggleSearch: () => void;
  user: UserProfile | null;
  isAuthenticated: boolean;
  onAvatarClick: () => void;
}

export default function MobileNavBottomBar({
  activeModal,
  onToggleMenu,
  onToggleSearch,
  user,
  isAuthenticated,
  onAvatarClick,
}: MobileNavBottomBarProps) {
  const pathname = usePathname();

  const isModalOpen = activeModal !== null;
  const isHomeActive = pathname === "/" && activeModal === null;
  const isStoreActive =
    (pathname === "/category/all" ||
      pathname?.startsWith("/category") ||
      pathname?.startsWith("/product")) &&
    activeModal === null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 w-full block lg:hidden select-none">
      {/* 
        1. NỀN THANH NAV ĐA LỚP BIẾN THIÊN:
        - Khi CHƯA MỞ (isModalOpen = false): Lớp kính mờ xuyên thấu (backdrop-blur-md bg-white/75 dark:bg-zinc-950/75) nhìn mờ nội dung trang bên dưới
        - Khi ĐÃ MỞ (isModalOpen = true): Tăng opacity lên ĐỤC 100% (solid opaque bg-white dark:bg-zinc-950), che chắn tuyệt đối không cho chữ/ảnh lọt qua
      */}
      {/* Tấm chắn đục hoàn toàn (Solid Shield): chỉ hiện khi modal mở để che phủ 100% kín đáy */}
      <motion.div
        animate={{
          opacity: isModalOpen ? 1 : 0,
        }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-white dark:bg-zinc-950 pointer-events-none z-0 border-t border-zinc-200/90 dark:border-zinc-800"
      />

      {/* Lớp nền SVG morphing đường cong */}
      <div className="absolute inset-x-0 bottom-0 top-0 flex pointer-events-none z-0">
        {/* Cánh bên trái */}
        <div
          className={`flex-1 border-t border-zinc-200/90 dark:border-zinc-800 transition-colors duration-200 ${
            isModalOpen
              ? "bg-white dark:bg-zinc-950"
              : "backdrop-blur-md bg-white/75 dark:bg-zinc-950/75"
          }`}
        />

        {/* Khối chính giữa 94px: Morphing SVG chuyển đổi mượt mà giữa lõm sâu và phẳng */}
        <div className="w-[94px] h-full shrink-0 relative">
          <svg
            viewBox="0 0 94 64"
            className="w-full h-full"
            preserveAspectRatio="none"
          >
            {/* Vùng fill bên dưới đường cong */}
            <motion.path
              animate={{
                d: isModalOpen
                  ? "M 0 0 L 94 0 L 94 64 L 0 64 Z"
                  : "M 0 0 C 18 0, 22 33, 47 33 C 72 33, 76 0, 94 0 L 94 64 L 0 64 Z",
              }}
              transition={{ type: "spring", damping: 24, stiffness: 280 }}
              className={`transition-colors duration-200 ${
                isModalOpen
                  ? "fill-white dark:fill-zinc-950"
                  : "fill-white/80 dark:fill-zinc-950/80"
              }`}
            />
            {/* Đường viền nét phía trên */}
            <motion.path
              animate={{
                d: isModalOpen
                  ? "M 0 0.5 L 94 0.5"
                  : "M 0 0.5 C 18 0.5, 22 33.5, 47 33.5 C 72 33.5, 76 0.5, 94 0.5",
              }}
              transition={{ type: "spring", damping: 24, stiffness: 280 }}
              fill="none"
              stroke="currentColor"
              className="text-zinc-200/90 dark:text-zinc-800"
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Cánh bên phải */}
        <div
          className={`flex-1 border-t border-zinc-200/90 dark:border-zinc-800 transition-colors duration-200 ${
            isModalOpen
              ? "bg-white dark:bg-zinc-950"
              : "backdrop-blur-md bg-white/75 dark:bg-zinc-950/75"
          }`}
        />
      </div>

      {/* 2. HÀNG 5 NÚT ĐIỀU HƯỚNG */}
      <nav
        aria-label="Thanh điều hướng di động"
        className="relative z-10 w-full h-[62px] max-w-lg mx-auto flex items-stretch justify-between px-2 pb-[max(env(safe-area-inset-bottom),0.35rem)]"
      >
        {/* TAB 1: MENU (Bên trái) */}
        <button
          type="button"
          onClick={onToggleMenu}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeModal === "menu"
              ? "text-emerald-600 dark:text-emerald-400 font-bold"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <motion.div whileTap={{ scale: 0.85 }}>
            <Menu className="w-5 h-5 stroke-[2.2]" />
          </motion.div>
          <span className="text-[10px] tracking-tight leading-none">Menu</span>
        </button>

        {/* TAB 2: TRANG CHỦ */}
        <Link
          href="/"
          onClick={() => {
            if (activeModal !== null) onToggleMenu();
          }}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            isHomeActive
              ? "text-emerald-600 dark:text-emerald-400 font-bold"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <motion.div whileTap={{ scale: 0.85 }}>
            <Home className="w-5 h-5 stroke-[2.2]" />
          </motion.div>
          <span className="text-[10px] tracking-tight leading-none">Trang chủ</span>
        </Link>

        {/* 
          TAB 3: TÌM KIẾM (CHÍNH GIỮA)
          - Lúc chưa mở: Vòng tròn xanh hoàn hảo (aspect-square không bao giờ dẹp), chữ "Tìm kiếm" nằm ở CHÍNH GIỮA đè lên icon
          - Lúc mở: Chữ trượt xuống trước (delay 0s) vào vị trí nhãn, icon trượt xuống sau (delay 0.05s) vào hàng icon
          - Khoảng cách icon và chữ đồng đều tuyệt đối với các tab khác
        */}
        <button
          type="button"
          onClick={onToggleSearch}
          className="w-[94px] flex flex-col items-center justify-center gap-0.5 cursor-pointer relative shrink-0"
        >
          {/* Vùng Icon Search & Vòng tròn nổi */}
          <div className="w-5 h-5 flex items-center justify-center relative shrink-0">
            {/* Vòng tròn xanh nổi - 56px (w-14 h-14) to hơn, luôn giữ tỷ lệ 1:1 hoàn hảo */}
            <motion.div
              animate={{
                y: isModalOpen ? 0 : -25,
                scale: isModalOpen ? 0.36 : 1,
                opacity: isModalOpen ? 0 : 1,
              }}
              transition={{
                type: "spring",
                damping: 24,
                stiffness: 280,
                mass: 0.8,
                delay: isModalOpen ? 0.05 : 0,
              }}
              className="absolute w-14 h-14 aspect-square rounded-full bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 shadow-xl shadow-emerald-600/40 pointer-events-none shrink-0"
              style={{ width: 56, height: 56, aspectRatio: "1 / 1", flexShrink: 0 }}
            />

            {/* Icon Search - to hơn (scale 1.45), nét đậm stroke 3.2 */}
            <motion.div
              animate={{
                y: isModalOpen ? 0 : -25,
                scale: isModalOpen ? 1 : 1.45,
                color: !isModalOpen
                  ? "#ffffff"
                  : activeModal === "search"
                  ? "#059669"
                  : "#71717a",
              }}
              transition={{
                type: "spring",
                damping: 24,
                stiffness: 280,
                mass: 0.8,
                delay: isModalOpen ? 0.05 : 0,
              }}
              className="w-5 h-5 aspect-square flex items-center justify-center shrink-0 relative z-10"
              style={{ width: 20, height: 20, aspectRatio: "1 / 1", flexShrink: 0 }}
            >
              <Search
                className={`w-5 h-5 transition-all duration-200 ${
                  !isModalOpen
                    ? "opacity-85 stroke-[3.2] drop-shadow-xs"
                    : "opacity-100 stroke-[2.2]"
                }`}
              />
            </motion.div>
          </div>

          {/* Vùng Chữ "Tìm kiếm" - khi chưa mở nằm ngay CHÍNH GIỮA vòng tròn 56px, khi mở trượt xuống sớm hơn icon 1 nhịp */}
          <motion.span
            animate={{
              y: isModalOpen ? 0 : -43,
              color: !isModalOpen
                ? "#ffffff"
                : activeModal === "search"
                ? "#059669"
                : "#71717a",
            }}
            transition={{
              type: "spring",
              damping: 24,
              stiffness: 280,
              mass: 0.7,
              delay: isModalOpen ? 0 : 0.05, // Khi mở: chữ trượt xuống trước (delay 0s)! Khi đóng: chữ theo sau!
            }}
            className={`text-[10px] tracking-tight leading-none relative z-20 pointer-events-none select-none ${
              !isModalOpen
                ? "font-black drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.9)] text-[10.5px]"
                : activeModal === "search"
                ? "font-bold text-emerald-600 dark:text-emerald-400"
                : "font-medium text-zinc-500 dark:text-zinc-400"
            }`}
          >
            Tìm kiếm
          </motion.span>
        </button>

        {/* TAB 4: CỬA HÀNG */}
        <Link
          href="/category/all"
          onClick={() => {
            if (activeModal !== null) onToggleMenu();
          }}
          className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            isStoreActive
              ? "text-emerald-600 dark:text-emerald-400 font-bold"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <motion.div whileTap={{ scale: 0.85 }}>
            <Store className="w-5 h-5 stroke-[2.2]" />
          </motion.div>
          <span className="text-[10px] tracking-tight leading-none">Cửa hàng</span>
        </Link>

        {/* TAB 5: AVATAR / TÀI KHOẢN (Bên phải, nhấn vào hỏi đăng xuất) */}
        <button
          type="button"
          onClick={onAvatarClick}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
        >
          <motion.div whileTap={{ scale: 0.85 }}>
            {isAuthenticated && user ? (
              <div className="w-5.5 h-5.5 rounded-full ring-1.5 ring-emerald-500 dark:ring-emerald-400 bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-[10px] flex items-center justify-center shadow-xs overflow-hidden">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user.fullName.charAt(0).toUpperCase()
                )}
              </div>
            ) : (
              <User className="w-5 h-5 stroke-[2.2]" />
            )}
          </motion.div>
          <span className="text-[10px] tracking-tight leading-none">
            {isAuthenticated ? "Đăng xuất" : "Tài khoản"}
          </span>
        </button>
      </nav>
    </div>
  );
}
