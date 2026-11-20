"use client";

import React from "react";
import Link from "next/link";
import {
  X,
  BookOpen,
  Clock,
  Award,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";
import { GuideItem } from "@/types";
import { looksLikeHtml, sanitizeHtml, RICH_PROSE_CLS } from "@/components/ui/RichTextEditor";

export interface GuideDetailModalProps {
  guide: GuideItem | null;
  onClose: () => void;
  onAskAI: (guide: GuideItem) => void;
}

export default function GuideDetailModal({
  guide,
  onClose,
  onAskAI,
}: GuideDetailModalProps) {
  if (!guide) return null;

  const paragraphs = guide.content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Cover Image */}
        <div className="relative h-48 sm:h-60 shrink-0 bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={guide.imageUrl}
            alt={guide.title}
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cẩm nang"
            className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold">
                {guide.category}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-200 font-semibold">
                <Clock className="w-3.5 h-3.5" />
                {guide.readMinutes} phút đọc
              </span>
              <span className="inline-flex items-center gap-1 text-amber-200 font-semibold">
                <Award className="w-3.5 h-3.5" />
                {guide.difficulty}
              </span>
            </div>
            <h3
              id="guide-detail-title"
              className="text-lg sm:text-xl font-black leading-snug"
            >
              {guide.title}
            </h3>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
            <p className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200 leading-relaxed">
              {guide.summary}
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1.5 font-medium">
              Nguồn biên soạn: {guide.source}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>Hướng dẫn thực hành chi tiết</span>
            </h4>

            {looksLikeHtml(guide.content) ? (
              <div
                className={`p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 ${RICH_PROSE_CLS}`}
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(guide.content) }}
              />
            ) : (
              <div className="space-y-3">
                {paragraphs.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <Link
            href="/products"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Tìm mua vật tư liên quan</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-200/70 hover:bg-zinc-300/70 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAI(guide);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hỏi AI chuyên sâu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

