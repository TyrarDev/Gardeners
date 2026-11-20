"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Home,
  LogIn,
  User,
  ArrowUp,
  Sparkles,
  Maximize2,
  Minimize2,
  Flower2,
  Sprout,
  Leaf,
  Layers,
  Droplets,
} from "lucide-react";
import { CategoryItem } from "@/types";
import { useAuthStore } from "@/stores/useAuthStore";

interface TreeNavigatorProps {
  categories: CategoryItem[];
  onOpenLogin: () => void;
  onOpenUserNav?: () => void;
  isLoggedIn?: boolean;
  user?: { name: string; email: string; avatarUrl?: string | null; fullName?: string } | null;
}

export const TreeNavigator: React.FC<TreeNavigatorProps> = ({
  categories,
  onOpenLogin,
  onOpenUserNav,
  isLoggedIn,
  user,
}) => {
  const [scrollY, setScrollY] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [forceExpand, setForceExpand] = useState<boolean>(false);
  const [hoveredBranchIndex, setHoveredBranchIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);

      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        totalHeight > 0
          ? Math.min(1, Math.max(0, currentScrollY / totalHeight))
          : 0;
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Only display when user scrolls past 80px
  const isVisible = scrollY > 80;

  // Build items from Home + DB Categories + Login in a compact 420px height canvas
  const items = useMemo(() => {
    const iconList = [Sprout, Leaf, Flower2, Droplets, Layers];

    const baseList = [
      {
        id: "home",
        name: "Trang chủ",
        href: "/",
        isAuth: false,
        badge: "Chính",
        icon: Home,
        color: "#10b981",
        accentBg: "from-emerald-500 to-teal-600",
        yPos: 345,
        branchPath: "M 38 362 C 60 364, 82 354, 105 345",
        tendrilPath: "M 105 345 C 113 340, 117 335, 114 332 C 111 329, 105 331, 107 337",
        nodeX: 105,
        nodeY: 345,
        cardX: 112,
        leafAngle: 12,
      },
      ...categories.map((cat, i) => {
        // Space categories evenly between Y=290 and Y=105
        const step = categories.length > 1 ? 185 / Math.max(categories.length - 1, 1) : 45;
        const y = Math.round(290 - i * Math.min(step, 50));

        const startX = 35 + Math.sin(i * 1.3) * 4;
        const startY = y + 15;
        const endX = 108 + (i % 2 === 0 ? 0 : 5);

        const CurIcon = iconList[i % iconList.length];

        return {
          id: cat.id,
          name: cat.name,
          href: `/category/${cat.id}`,
          isAuth: false,
          badge: cat.subCategories?.length ? `${cat.subCategories.length} loại` : undefined,
          icon: CurIcon,
          color: i % 2 === 0 ? "#059669" : "#0d9488",
          accentBg: i % 2 === 0 ? "from-emerald-600 to-green-600" : "from-teal-600 to-emerald-600",
          yPos: y,
          branchPath: `M ${startX} ${startY} C ${startX + 25} ${startY + 2}, ${startX + 48} ${y + 8}, ${endX} ${y}`,
          tendrilPath: `M ${endX} ${y} C ${endX + 9} ${y - 5}, ${endX + 12} ${y - 10}, ${endX + 8} ${y - 12} C ${endX + 4} ${y - 13}, ${endX + 2} ${y - 8}, ${endX + 5} ${y - 5}`,
          nodeX: endX,
          nodeY: y,
          cardX: endX + 8,
          leafAngle: (i % 2 === 0 ? 1 : -1) * 14,
        };
      }),
      {
        id: "auth",
        name: isLoggedIn ? (user?.name || "Tài khoản") : "Đăng nhập",
        href: "#",
        isAuth: true,
        badge: isLoggedIn ? "Online" : undefined,
        icon: isLoggedIn ? User : LogIn,
        color: "#d97706",
        accentBg: "from-amber-500 to-emerald-600",
        yPos: 58,
        branchPath: "M 32 75 C 50 73, 75 66, 100 58",
        tendrilPath: "M 100 58 C 108 53, 112 47, 109 43 C 105 40, 99 44, 102 49",
        nodeX: 100,
        nodeY: 58,
        cardX: 108,
        leafAngle: -18,
      },
    ];
    return baseList;
  }, [categories, isLoggedIn, user]);

  const totalBranches = items.length;

  return (
    <div
      className={`hidden lg:block fixed bottom-0 left-0 z-40 pointer-events-none transition-all duration-700 ease-out select-none ${
        isVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-10 pointer-events-none"
      }`}
    >
      {/* Compact container: reduced to 340px width and 420px height */}
      <div className="relative w-[310px] sm:w-[350px] h-[420px]">
        {/* ========================================================= */}
        {/* INLINE CSS FOR GENTLE BOTANICAL BREEZE ANIMATIONS */}
        {/* ========================================================= */}
        <style jsx>{`
          @keyframes gentleTreeBreeze {
            0%, 100% {
              transform: rotate(0deg);
            }
            50% {
              transform: rotate(1deg);
            }
          }
          @keyframes foliageRustle {
            0%, 100% {
              transform: rotate(0deg) scale(1);
            }
            50% {
              transform: rotate(-2.5deg) scale(1.03);
            }
          }
          @keyframes sporeDrift {
            0%, 100% {
              transform: translate(0, 0) scale(0.8);
              opacity: 0.3;
            }
            50% {
              transform: translate(5px, -10px) scale(1.1);
              opacity: 0.8;
            }
          }
          .animate-tree-sway {
            animation: gentleTreeBreeze 7s ease-in-out infinite;
            transform-origin: 30px 400px;
          }
          .animate-spore-pulse {
            animation: sporeDrift 5s ease-in-out infinite;
          }
        `}</style>

        {/* ========================================================= */}
        {/* SVG ARTISTIC COMPACT BOTANICAL TREE (CÂY THU GỌN TINH TẾ) */}
        {/* ========================================================= */}
        <svg
          viewBox="0 0 350 420"
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none filter drop-shadow-[0_8px_16px_rgba(6,78,59,0.16)]"
        >
          <defs>
            {/* Rich Bark Wood Gradient */}
            <linearGradient id="compactBarkGrad" x1="0%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#1e331f" />
              <stop offset="30%" stopColor="#2c4c2a" />
              <stop offset="65%" stopColor="#1e4620" />
              <stop offset="90%" stopColor="#0f5132" />
              <stop offset="100%" stopColor="#198754" />
            </linearGradient>

            {/* Climbing Vine Gradient */}
            <linearGradient id="compactVineGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#1b4332" />
              <stop offset="50%" stopColor="#2d6a4f" />
              <stop offset="100%" stopColor="#52b788" />
            </linearGradient>

            {/* Glowing Vital Sap Stream */}
            <linearGradient id="compactSapGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#6ee7b7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.95" />
            </linearGradient>

            {/* Lush Botanical Leaf Gradient */}
            <linearGradient id="compactLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="35%" stopColor="#10b981" />
              <stop offset="80%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>

            {/* Young Tender Sprout Leaf Gradient */}
            <linearGradient id="compactSproutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bef264" />
              <stop offset="50%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>

            {/* Blossom Bud Radial */}
            <radialGradient id="compactBudGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="85%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </radialGradient>

            {/* Dewdrop Specular Highlight */}
            <radialGradient id="compactDewdropGrad" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#a7f3d0" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.1" />
            </radialGradient>

            {/* Soft Ambient Glow Filter */}
            <filter id="compactSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ========================================================= */}
          {/* MOSS ROCK BED & ROOTS (MỎM ĐÁ RÊU PHONG THU GỌN) */}
          {/* ========================================================= */}
          <g>
            {/* Primary Ground Mound */}
            <path
              d="M -15 420 C 12 375, 42 380, 66 395 C 90 406, 105 415, 116 420 Z"
              fill="#132415"
            />
            {/* Layered Mossy Bed */}
            <path
              d="M -5 420 C 15 385, 38 388, 58 402 C 78 411, 92 416, 102 420 Z"
              fill="#1e4620"
            />
            {/* Velvet Emerald Moss Patches */}
            <ellipse cx="28" cy="398" rx="16" ry="5" fill="#2d6a4f" opacity="0.95" />
            <ellipse cx="60" cy="408" rx="13" ry="4.5" fill="#1b4332" opacity="0.85" />
            <ellipse cx="20" cy="402" rx="8" ry="3" fill="#52b788" opacity="0.7" />

            {/* Graceful Gnarled Taproots */}
            <path
              d="M 24 404 C 16 411, 10 416, -2 418"
              stroke="#2c4c2a"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 40 405 C 52 413, 66 417, 85 419"
              stroke="#2c4c2a"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Tiny Mushrooms */}
            <path d="M 48 409 C 48 406, 50 404, 52 402 C 54 404, 56 406, 56 409 Z" fill="#e2e8f0" />
            <ellipse cx="52" cy="402" rx="4.5" ry="2.5" fill="#ef4444" />
            <circle cx="50.5" cy="401" r="0.6" fill="#ffffff" />
            <circle cx="53.5" cy="402" r="0.5" fill="#ffffff" />

            <path d="M 68 412 C 68 409, 69 407, 70 405 C 71 407, 72 409, 72 412 Z" fill="#e2e8f0" />
            <ellipse cx="70" cy="405" rx="3.5" ry="2" fill="#34d399" filter="url(#compactSoftGlow)" opacity="0.9" />
          </g>

          {/* ========================================================= */}
          {/* FLOATING MAGIC SPORES / FIREFLIES */}
          {/* ========================================================= */}
          <g className="pointer-events-none">
            <circle cx="72" cy="350" r="1.8" fill="#fde047" className="animate-spore-pulse" filter="url(#compactSoftGlow)" />
            <circle cx="38" cy="275" r="1.5" fill="#6ee7b7" className="animate-spore-pulse" filter="url(#compactSoftGlow)" />
            <circle cx="68" cy="200" r="2" fill="#fde047" className="animate-spore-pulse" filter="url(#compactSoftGlow)" />
            <circle cx="42" cy="130" r="1.6" fill="#34d399" className="animate-spore-pulse" filter="url(#compactSoftGlow)" />
            <circle cx="58" cy="65" r="1.9" fill="#fef08a" className="animate-spore-pulse" filter="url(#compactSoftGlow)" />
          </g>

          {/* ========================================================= */}
          {/* COMPACT LIVING TRUNK */}
          {/* ========================================================= */}
          {/* Height growth revealed naturally with scroll progress */}
          <clipPath id="compactTrunkGrowthClip">
            <rect
              x="0"
              y={forceExpand ? 0 : 420 - Math.max(65, scrollProgress * 420)}
              width="350"
              height="420"
              className="transition-all duration-300 ease-out"
            />
          </clipPath>

          <g clipPath="url(#compactTrunkGrowthClip)" className="animate-tree-sway">
            {/* Primary Bark Silhouette */}
            <path
              d="M 22 410 C 25 355, 45 325, 36 265 C 27 205, 42 160, 32 108 C 26 65, 30 40, 24 18 Q 28 16, 34 22 C 42 52, 38 82, 47 125 C 57 170, 40 215, 48 270 C 56 325, 38 355, 42 410 Z"
              fill="url(#compactBarkGrad)"
            />

            {/* Inner Bark Woodgrain & Depth Shading */}
            <path
              d="M 26 405 C 30 360, 41 330, 36 270 C 30 212, 40 165, 34 112 C 28 70, 30 45, 26 22"
              stroke="#0f2b14"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.65"
            />

            {/* Twin Climbing Vine */}
            <path
              d="M 34 405 C 21 350, 48 315, 27 255 C 47 200, 26 150, 42 100 C 31 60, 34 35, 25 18"
              stroke="url(#compactVineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Glowing Vital Sap Stream */}
            <path
              d="M 29 400 C 32 352, 40 322, 36 265 C 31 208, 40 160, 35 108 C 30 68, 31 38, 26 20"
              stroke="url(#compactSapGrad)"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
              className="opacity-80"
              filter="url(#compactSoftGlow)"
            />

            {/* Knots on Trunk */}
            <ellipse cx="34" cy="310" rx="2.5" ry="4" fill="#122413" stroke="#2d6a4f" strokeWidth="0.6" />
            <ellipse cx="39" cy="185" rx="2" ry="3.2" fill="#122413" stroke="#2d6a4f" strokeWidth="0.6" />

            {/* Tree Crown: Sprout Buds & Blossom at the Top */}
            <g transform="translate(25, 18)">
              <path
                d="M 0 0 C -8 -12, -4 -24, 0 -28 C 4 -24, 8 -12, 0 0 Z"
                fill="url(#compactSproutGrad)"
                filter="url(#compactSoftGlow)"
              />
              <path
                d="M 0 0 C 8 -6, 14 -5, 19 -1 C 14 5, 8 4, 0 0 Z"
                fill="url(#compactLeafGrad)"
              />
              <path
                d="M 0 0 C -8 -6, -14 -5, -19 -1 C -14 5, -8 4, 0 0 Z"
                fill="#10b981"
                opacity="0.95"
              />
              <circle cx="0" cy="-6" r="3.2" fill="url(#compactBudGrad)" className="animate-pulse" />
              <circle cx="0" cy="-6" r="1.4" fill="#ffffff" opacity="0.9" />
            </g>
          </g>

          {/* ========================================================= */}
          {/* COMPACT BOTANICAL BRANCHES & LUSH FOLIAGE */}
          {/* ========================================================= */}
          {items.map((item, index) => {
            const unlockThreshold = (index + 0.25) / totalBranches;
            const isUnlocked = forceExpand || scrollProgress >= unlockThreshold;
            const isHovered = hoveredBranchIndex === index;

            return (
              <g
                key={item.id}
                className={`transition-all duration-700 ease-out ${
                  isUnlocked
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-75 pointer-events-none"
                }`}
                style={{
                  transformOrigin: "32px 250px",
                  transitionDelay: `${index * 50}ms`,
                }}
              >
                {/* 1. Branch Base Bark */}
                <path
                  d={item.branchPath}
                  stroke={isHovered ? "#047857" : "#1a3d24"}
                  strokeWidth={isHovered ? 3.8 : 2.8}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-300"
                />

                {/* 2. Top Bark Highlight */}
                <path
                  d={item.branchPath}
                  stroke={isHovered ? "#34d399" : "#40916c"}
                  strokeWidth={isHovered ? 1.8 : 1.2}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-300"
                />

                {/* 3. Curly Tendril Spiral */}
                <path
                  d={item.tendrilPath}
                  stroke="#52b788"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-300 opacity-90"
                />

                {/* 4. Foliage Cluster */}
                <g
                  transform={`translate(${item.nodeX - 12}, ${item.nodeY}) rotate(${item.leafAngle})`}
                  className={`transition-transform duration-500 ease-out origin-center ${
                    isHovered ? "scale-120" : ""
                  }`}
                >
                  {/* Main Emerald Leaf */}
                  <path
                    d="M 0 0 C -11 -8, -19 -19, -10 -25 C -2 -20, 2 -8, 0 0 Z"
                    fill="url(#compactLeafGrad)"
                    className="filter drop-shadow-xs"
                  />
                  {/* Leaf Veins */}
                  <path
                    d="M 0 0 C -6 -11, -9 -20, -10 -24"
                    stroke="#a7f3d0"
                    strokeWidth="0.7"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.85"
                  />
                  <line x1="-3" y1="-7" x2="-8" y2="-9" stroke="#a7f3d0" strokeWidth="0.4" opacity="0.6" />
                  <line x1="-6" y1="-13" x2="-11" y2="-15" stroke="#a7f3d0" strokeWidth="0.4" opacity="0.6" />

                  {/* Young Sprout Leaf */}
                  <path
                    d="M 2 2 C 9 -5, 15 -4, 18 2 C 13 7, 6 6, 2 2 Z"
                    fill="url(#compactSproutGrad)"
                    opacity="0.92"
                  />

                  {/* Morning Dewdrop */}
                  <ellipse cx="-8" cy="-16" rx="1.8" ry="1.4" fill="url(#compactDewdropGrad)" />
                  <circle cx="-8.6" cy="-16.4" r="0.4" fill="#ffffff" />

                  {/* Blossom / Fruit */}
                  {item.isAuth ? (
                    <g transform="translate(4, -9)">
                      <circle cx="0" cy="0" r="3" fill="url(#compactBudGrad)" className="animate-pulse" />
                      <circle cx="0" cy="0" r="1.4" fill="#ffffff" />
                    </g>
                  ) : (
                    <circle cx="3" cy="-4" r="1.4" fill="#fef08a" stroke="#10b981" strokeWidth="0.4" opacity="0.9" />
                  )}
                </g>

                {/* 5. Connecting Stem to card */}
                <line
                  x1={item.nodeX - 2}
                  y1={item.nodeY}
                  x2={item.cardX}
                  y2={item.yPos}
                  stroke={isHovered ? "#10b981" : "#34d399"}
                  strokeWidth={isHovered ? 1.8 : 1.2}
                  strokeDasharray="2 2"
                  strokeLinecap="round"
                  className="transition-all duration-300 opacity-75"
                />

                {/* Dewdrop Pin */}
                <circle
                  cx={item.cardX}
                  cy={item.yPos}
                  r={isHovered ? 2.8 : 2}
                  fill={item.color}
                  stroke="#ffffff"
                  strokeWidth="0.8"
                  className="transition-all duration-300"
                />
              </g>
            );
          })}
        </svg>

        {/* ========================================================= */}
        {/* COMPACT BOTANICAL NAV BADGES (THẺ MENU THU GỌN VỪA VẶN) */}
        {/* ========================================================= */}
        <div className="absolute inset-0 pointer-events-none">
          {items.map((item, index) => {
            const unlockThreshold = (index + 0.25) / totalBranches;
            const isUnlocked = forceExpand || scrollProgress >= unlockThreshold;
            const isHovered = hoveredBranchIndex === index;
            const ItemIcon = item.icon;

            return (
              <div
                key={item.id}
                style={{
                  top: `${item.yPos - 15}px`,
                  left: `${item.cardX + 4}px`,
                }}
                className={`absolute transition-all duration-500 ease-out pointer-events-auto ${
                  isUnlocked
                    ? "opacity-100 translate-x-0 scale-100"
                    : "opacity-0 -translate-x-5 scale-75 pointer-events-none"
                }`}
                onMouseEnter={() => setHoveredBranchIndex(index)}
                onMouseLeave={() => setHoveredBranchIndex(null)}
              >
                {/* Botanical Glassmorphic Plaque - Slim & Compact */}
                {item.isAuth ? (
                  <button
                    onClick={() => {
                      if (isLoggedIn) {
                        if (onOpenUserNav) {
                          onOpenUserNav();
                        } else {
                          useAuthStore.getState().setUserNavOpen(true);
                        }
                      } else {
                        onOpenLogin();
                      }
                    }}
                    title={isLoggedIn ? `Mở menu tài khoản: ${user?.name || "Cá nhân"}` : "Đăng nhập tài khoản"}
                    aria-label={isLoggedIn ? "Mở menu tài khoản cá nhân" : "Đăng nhập tài khoản"}
                    className={`group relative flex items-center gap-2 px-2.5 py-1 rounded-xl rounded-tr-xs bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl border border-amber-300/70 dark:border-amber-600/60 shadow-[0_4px_14px_rgba(217,119,6,0.16)] hover:shadow-[0_6px_18px_rgba(217,119,6,0.28)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer overflow-hidden ${
                      isHovered ? "ring-2 ring-amber-400/60" : ""
                    }`}
                  >
                    <div className="absolute top-0 left-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-400 to-emerald-500" />

                    <div className="w-5 h-5 rounded-md bg-gradient-to-br from-amber-500 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:rotate-6 transition-transform overflow-hidden">
                      {isLoggedIn && user?.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.name || "Avatar"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ItemIcon className="w-3 h-3" />
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className="text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <Sparkles className="w-2.5 h-2.5 text-amber-500 opacity-70 group-hover:rotate-12 transition-transform ml-0.5" />
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    className={`group relative flex items-center gap-2 px-2.5 py-1 rounded-xl rounded-tr-xs bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl border border-emerald-300/70 dark:border-emerald-700/70 shadow-[0_4px_14px_rgba(6,78,59,0.14)] hover:shadow-[0_6px_18px_rgba(16,185,129,0.22)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer overflow-hidden ${
                      isHovered ? "ring-2 ring-emerald-400/60" : ""
                    }`}
                  >
                    <div className="absolute top-0 left-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-400 to-teal-600" />

                    <div
                      className={`w-5 h-5 rounded-md bg-gradient-to-br ${item.accentBg} text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:rotate-6 transition-transform`}
                    >
                      <ItemIcon className="w-3 h-3" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className="text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <div
                      style={{ backgroundColor: item.color }}
                      className="w-1.5 h-1.5 rounded-full ring-1 ring-emerald-200 dark:ring-emerald-800 shrink-0 ml-0.5 group-hover:scale-125 transition-transform"
                    />
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* COMPACT ROOT CONTROLLER (ĐIỀU KHIỂN GỐC CÂY GỌN GÀNG) */}
        {/* ========================================================= */}
        <div className="absolute bottom-2 left-3 pointer-events-auto flex items-center gap-1.5">
          {/* Tree Growth Status */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl border border-emerald-300/70 dark:border-stone-800 shadow-sm text-[10px] font-semibold text-stone-800 dark:text-stone-200">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
              {forceExpand
                ? "Bung nở"
                : scrollProgress >= 0.8
                ? "Đơm hoa"
                : scrollProgress >= 0.4
                ? "Cành biếc"
                : "Ươm mầm"}
            </span>
            <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-emerald-50 dark:bg-stone-800 text-emerald-700 dark:text-emerald-400 font-bold">
              {Math.round(scrollProgress * 100)}%
            </span>
          </div>

          {/* Quick Bloom All Toggle */}
          <button
            onClick={() => setForceExpand(!forceExpand)}
            title={forceExpand ? "Thu gọn theo nhịp scroll" : "Bung nở toàn bộ"}
            className="p-1 rounded-lg bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl border border-emerald-300/70 dark:border-stone-800 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-stone-800 transition-all shadow-sm cursor-pointer"
          >
            {forceExpand ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>

          {/* Scroll To Top Jump */}
          <button
            onClick={scrollToTop}
            title="Lướt về đầu trang"
            className="p-1 rounded-lg bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl border border-emerald-300/70 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-stone-800 transition-all shadow-sm cursor-pointer"
          >
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TreeNavigator;
