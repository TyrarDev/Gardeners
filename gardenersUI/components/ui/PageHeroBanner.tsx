"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface HeroStatItem {
  label: string;
  value: React.ReactNode;
  accent?: "default" | "emerald" | "amber" | "indigo";
}

export interface PageHeroBannerProps {
  breadcrumbs: BreadcrumbItem[];
  badgeIcon?: React.ReactNode;
  badgeText: string;
  title: string;
  description: string;
  stats?: HeroStatItem[];
  rightSlot?: React.ReactNode;
}

export default function PageHeroBanner({
  breadcrumbs,
  badgeIcon,
  badgeText,
  title,
  description,
  stats = [],
  rightSlot,
}: PageHeroBannerProps) {
  const getStatStyle = (accent: HeroStatItem["accent"] = "default") => {
    switch (accent) {
      case "emerald":
        return "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300";
      case "amber":
        return "bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-800/40 text-amber-800 dark:text-amber-300";
      case "indigo":
        return "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-800/40 text-indigo-800 dark:text-indigo-300";
      default:
        return "bg-slate-100 dark:bg-zinc-800 border-zinc-200/70 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100";
    }
  };

  return (
    <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200/80 dark:border-zinc-800 pt-6 pb-8 sm:pt-8 sm:pb-10">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-3"
        >
          {breadcrumbs.map((item, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={
                      isLast
                        ? "text-emerald-600 dark:text-emerald-400 font-bold"
                        : "text-zinc-800 dark:text-zinc-200 font-semibold"
                    }
                  >
                    {item.label}
                  </span>
                )}
                {!isLast && <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Main Hero Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2.5">
              {badgeIcon}
              <span>{badgeText}</span>
            </div>
            <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] font-black text-zinc-900 dark:text-zinc-50 tracking-tight leading-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Stats or Right Action Slot */}
          {(stats.length > 0 || rightSlot) && (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs shrink-0">
              {stats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className={`px-3.5 sm:px-4 py-2.5 rounded-2xl border ${getStatStyle(stat.accent)}`}
                >
                  <span className="opacity-75 block text-[10px] font-semibold uppercase tracking-wider">
                    {stat.label}
                  </span>
                  <div className="font-extrabold text-xs sm:text-sm mt-0.5 flex items-center gap-1.5">
                    {stat.value}
                  </div>
                </div>
              ))}
              {rightSlot}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

