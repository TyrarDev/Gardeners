"use client";

import React from "react";
import { BookOpen, Clock, Sparkles, Tag, Award } from "lucide-react";
import { GuideItem } from "@/types";

export interface GuideCardProps {
  guide: GuideItem;
  onReadDetail: (guide: GuideItem) => void;
  onAskAI: (guide: GuideItem) => void;
}

export default function GuideCard({
  guide,
  onReadDetail,
  onAskAI,
}: GuideCardProps) {
  return (
    <article
      style={{ containerType: "inline-size" }}
      className="@container bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs hover:shadow-md hover:border-emerald-500/40 transition-all overflow-hidden flex flex-col justify-between group"
    >
      {/* Top Image & Content */}
      <div>
        <div className="relative overflow-hidden bg-slate-100 dark:bg-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={guide.imageUrl}
            alt={guide.title}
            className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="px-3 py-1 rounded-full bg-emerald-600/95 backdrop-blur-md text-white text-[11px] font-extrabold shadow-xs">
              {guide.category}
            </span>
          </div>
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[11px] font-semibold">
              <Clock className="w-3 h-3 text-emerald-300" />
              {guide.readMinutes} phút đọc
            </span>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
              <Award className="w-3.5 h-3.5" />
              {guide.difficulty}
            </span>
            <span className="truncate max-w-[180px]">{guide.source}</span>
          </div>

          <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug line-clamp-2">
            {guide.title}
          </h2>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
            {guide.summary}
          </p>

          {guide.tags && guide.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {guide.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300"
                >
                  <Tag className="w-2.5 h-2.5 text-emerald-600" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Independent Native Controls */}
      <div className="px-5 pb-5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => onReadDetail(guide)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Đọc quy trình</span>
        </button>

        <button
          type="button"
          onClick={() => onAskAI(guide)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 transition-colors cursor-pointer shrink-0"
          title="Hỏi Trợ lý AI Gardeners sâu hơn về chủ đề này"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Hỏi AI</span>
        </button>
      </div>
    </article>
  );
}

