"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Home, ShoppingBag, ShieldCheck, HelpCircle } from "lucide-react";

export interface StatusResultCardProps {
  status: "success" | "failed" | "not-found";
  badgeText: string;
  badgeIcon?: React.ReactNode;
  title: string;
  description: string;
  icon: React.ReactNode;
  children?: React.ReactNode; // Right column content in wide mode
  leftExtra?: React.ReactNode; // Left column extra content (e.g., delivery timeline)
  primaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
    icon?: React.ReactNode;
  };
  secondaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
    icon?: React.ReactNode;
  };
  tertiaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
    icon?: React.ReactNode;
  };
  wide?: boolean;
}

export default function StatusResultCard({
  status,
  badgeText,
  badgeIcon,
  title,
  description,
  icon,
  children,
  leftExtra,
  primaryAction,
  secondaryAction,
  tertiaryAction,
  wide = true,
}: StatusResultCardProps) {
  // Theme color maps
  const theme = {
    success: {
      ambientGlow: "bg-emerald-500/10 dark:bg-emerald-500/15",
      badge: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      iconRingOuter: "border-emerald-500/20 bg-emerald-500/5",
      iconRingInner: "bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-emerald-500/30",
      primaryBtn: "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-emerald-600/25",
    },
    failed: {
      ambientGlow: "bg-rose-500/10 dark:bg-rose-500/15",
      badge: "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-500/30",
      iconRingOuter: "border-rose-500/20 bg-rose-500/5",
      iconRingInner: "bg-gradient-to-tr from-rose-500 to-amber-500 text-white shadow-rose-500/30",
      primaryBtn: "bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white shadow-rose-600/25",
    },
    "not-found": {
      ambientGlow: "bg-indigo-500/10 dark:bg-indigo-500/15",
      badge: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
      iconRingOuter: "border-indigo-500/20 bg-indigo-500/5",
      iconRingInner: "bg-gradient-to-tr from-indigo-500 to-violet-500 text-white shadow-indigo-500/30",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25",
    },
  }[status];

  // Render Action Buttons block
  const renderActions = (isFullWidth = false) => (
    <div className="space-y-4 pt-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {primaryAction &&
          (primaryAction.href ? (
            <Link
              href={primaryAction.href}
              className={`h-13 sm:h-14 w-full inline-flex items-center justify-center gap-2.5 px-6 rounded-2xl font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 transition-all hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap group cursor-pointer ${theme.primaryBtn}`}
            >
              <span className="group-hover:scale-110 transition-transform">{primaryAction.icon}</span>
              <span>{primaryAction.label}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className={`h-13 sm:h-14 w-full inline-flex items-center justify-center gap-2.5 px-6 rounded-2xl font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 transition-all hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap group cursor-pointer ${theme.primaryBtn}`}
            >
              <span className="group-hover:scale-110 transition-transform">{primaryAction.icon}</span>
              <span>{primaryAction.label}</span>
            </button>
          ))}

        {secondaryAction &&
          (secondaryAction.href ? (
            <Link
              href={secondaryAction.href}
              className="h-13 sm:h-14 w-full inline-flex items-center justify-center gap-2.5 px-6 rounded-2xl font-bold text-sm sm:text-base border-2 border-emerald-600/30 dark:border-emerald-500/35 hover:border-emerald-600 dark:hover:border-emerald-500 bg-white dark:bg-zinc-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap group cursor-pointer"
            >
              <span className="group-hover:scale-110 transition-transform text-emerald-600 dark:text-emerald-400">
                {secondaryAction.icon}
              </span>
              <span>{secondaryAction.label}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="h-13 sm:h-14 w-full inline-flex items-center justify-center gap-2.5 px-6 rounded-2xl font-bold text-sm sm:text-base border-2 border-emerald-600/30 dark:border-emerald-500/35 hover:border-emerald-600 dark:hover:border-emerald-500 bg-white dark:bg-zinc-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap group cursor-pointer"
            >
              <span className="group-hover:scale-110 transition-transform text-emerald-600 dark:text-emerald-400">
                {secondaryAction.icon}
              </span>
              <span>{secondaryAction.label}</span>
            </button>
          ))}
      </div>

      {tertiaryAction && (
        <div className="text-center pt-1.5">
          {tertiaryAction.href ? (
            <Link
              href={tertiaryAction.href}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-1 cursor-pointer"
            >
              {tertiaryAction.icon}
              <span>{tertiaryAction.label}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={tertiaryAction.onClick}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-1 cursor-pointer"
            >
              {tertiaryAction.icon}
              <span>{tertiaryAction.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative w-full flex items-center justify-center py-6 sm:py-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Ambient Lighting */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[900px] h-[650px] sm:h-[900px] rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${theme.ambientGlow}`}
      />

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={`relative z-10 w-full ${
          wide ? "max-w-6xl xl:max-w-7xl" : "max-w-xl"
        } bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl shadow-zinc-900/10 dark:shadow-black/50`}
      >
        {wide && children ? (
          /* ========================================================= */
          /* WIDE 2-COLUMN BALANCED LAYOUT (NO EMPTY BLANKS)           */
          /* ========================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT COLUMN: STATUS, ICON, TITLE, ROADMAP, BUTTONS */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-7 text-left">
              <div>
                {/* Status Pill Badge */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border shadow-2xs ${theme.badge}`}
                  >
                    {badgeIcon}
                    <span>{badgeText}</span>
                  </span>
                </div>

                {/* Hero Icon + Title */}
                <div className="flex items-start gap-4 mb-3">
                  <div className="relative shrink-0">
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-lg ${theme.iconRingInner}`}
                    >
                      {icon}
                    </div>
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                      {title}
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Extra content on left (e.g. Delivery Roadmap Timeline) */}
              {leftExtra && <div>{leftExtra}</div>}

              {/* Redesigned Prominent Action Buttons */}
              {renderActions(true)}

              {/* Trust & Guarantee Badges Footer */}
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-4 text-[11px] text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Cam kết cây giống khỏe mạnh &amp; F1 thuần chủng</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Hotline: 1900 8888</span>
                </span>
              </div>
            </div>

            {/* RIGHT COLUMN: DIGITAL RECEIPT / ORDER DETAILS */}
            <div className="lg:col-span-5 w-full">
              {children}
            </div>
          </div>
        ) : (
          /* ========================================================= */
          /* COMPACT SINGLE COLUMN FALLBACK                           */
          /* ========================================================= */
          <div className="text-center">
            {/* Top Status Pill Badge */}
            <div className="flex justify-center mb-6">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold border shadow-2xs ${theme.badge}`}
              >
                {badgeIcon}
                <span>{badgeText}</span>
              </span>
            </div>

            {/* Floating Icon with Concentric Rings */}
            <div className="relative flex items-center justify-center mb-6">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
                className={`w-24 h-24 rounded-full border-2 flex items-center justify-center p-2.5 ${theme.iconRingOuter}`}
              >
                <div
                  className={`w-full h-full rounded-full flex items-center justify-center shadow-lg ${theme.iconRingInner}`}
                >
                  {icon}
                </div>
              </motion.div>
            </div>

            {/* Headings */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight mb-2.5">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed mb-6">
              {description}
            </p>

            {/* Body Content */}
            {children && <div className="mb-7 text-left">{children}</div>}

            {/* Actions */}
            {renderActions(false)}

            {/* Footer Support Notice */}
            <div className="mt-8 pt-5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-center gap-4 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cam kết cây giống khỏe mạnh</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Hotline hỗ trợ: 1900 8888</span>
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
