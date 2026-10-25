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
  children?: React.ReactNode;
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
}

export default function StatusResultCard({
  status,
  badgeText,
  badgeIcon,
  title,
  description,
  icon,
  children,
  primaryAction,
  secondaryAction,
  tertiaryAction,
}: StatusResultCardProps) {
  // Theme color maps
  const theme = {
    success: {
      ambientGlow: "bg-emerald-500/10 dark:bg-emerald-500/15",
      badge: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      iconRingOuter: "border-emerald-500/20 bg-emerald-500/5",
      iconRingInner: "bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-emerald-500/30",
      primaryBtn: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25",
    },
    failed: {
      ambientGlow: "bg-rose-500/10 dark:bg-rose-500/15",
      badge: "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-500/30",
      iconRingOuter: "border-rose-500/20 bg-rose-500/5",
      iconRingInner: "bg-gradient-to-tr from-rose-500 to-amber-500 text-white shadow-rose-500/30",
      primaryBtn: "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/25",
    },
    "not-found": {
      ambientGlow: "bg-indigo-500/10 dark:bg-indigo-500/15",
      badge: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
      iconRingOuter: "border-indigo-500/20 bg-indigo-500/5",
      iconRingInner: "bg-gradient-to-tr from-indigo-500 to-violet-500 text-white shadow-indigo-500/30",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25",
    },
  }[status];

  return (
    <div className="relative min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Ambient Lighting */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${theme.ambientGlow}`}
      />

      {/* Decorative Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 w-full max-w-xl bg-white/85 dark:bg-zinc-900/85 backdrop-blur-2xl border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-zinc-900/10 dark:shadow-black/50 text-center"
      >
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

        {/* Body Content / Order Details Slot */}
        {children && <div className="mb-7 text-left">{children}</div>}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {primaryAction && (
            primaryAction.href ? (
              <Link
                href={primaryAction.href}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-[0.98] ${theme.primaryBtn}`}
              >
                {primaryAction.icon}
                <span>{primaryAction.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={primaryAction.onClick}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer ${theme.primaryBtn}`}
              >
                {primaryAction.icon}
                <span>{primaryAction.label}</span>
              </button>
            )
          )}

          {secondaryAction && (
            secondaryAction.href ? (
              <Link
                href={secondaryAction.href}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm border border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 transition-all active:scale-[0.98]"
              >
                {secondaryAction.icon}
                <span>{secondaryAction.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={secondaryAction.onClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm border border-zinc-200 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 transition-all active:scale-[0.98] cursor-pointer"
              >
                {secondaryAction.icon}
                <span>{secondaryAction.label}</span>
              </button>
            )
          )}

          {tertiaryAction && (
            tertiaryAction.href ? (
              <Link
                href={tertiaryAction.href}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl font-medium text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                {tertiaryAction.icon}
                <span>{tertiaryAction.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={tertiaryAction.onClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl font-medium text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {tertiaryAction.icon}
                <span>{tertiaryAction.label}</span>
              </button>
            )
          )}
        </div>

        {/* Footer Support Trust Notice */}
        <div className="mt-8 pt-5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-center gap-4 text-[11px] text-zinc-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Cam kết cây giống khỏe mạnh</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Hotline hỗ trợ: 1900 6868</span>
          </span>
        </div>
      </motion.div>
    </div>
  );
}
