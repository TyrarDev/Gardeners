"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Edit2,
  BookOpen,
  Clock,
  Tag,
  Sparkles,
  ExternalLink,
  Flame,
} from "lucide-react";
import { GuideItem } from "@/types/guide";
import { looksLikeHtml, sanitizeHtml, RICH_PROSE_CLS } from "@/components/ui/RichTextEditor";

interface AdminGuideDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (guide: GuideItem) => void;
  guide: GuideItem | null;
}

const DEFAULT_GUIDE_IMAGE =
  "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80";

export default function AdminGuideDetailModal({
  isOpen,
  onClose,
  onEdit,
  guide,
}: AdminGuideDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !guide) return null;

  const displayImage = guide.imageUrl || DEFAULT_GUIDE_IMAGE;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-5 sm:p-7 z-10 select-none text-zinc-900 dark:text-zinc-100 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {guide.title}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                    {guide.category}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Thời gian đọc: <strong>{guide.readMinutes} phút</strong></span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Độ khó: <strong>{guide.difficulty || "Cơ bản"}</strong></span>
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="space-y-5 pt-5 text-xs">
            {/* Ảnh bìa bài viết */}
            <div className="relative aspect-16/8 sm:aspect-21/9 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayImage}
                alt={guide.title}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_GUIDE_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-[10px] font-semibold text-white flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Cẩm nang làm vườn Gardeners
              </span>
            </div>

            {/* Tóm tắt nội dung */}
            {guide.summary && (
              <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/60 dark:border-teal-800/40">
                <p className="font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider text-[10px] mb-1">
                  Tóm tắt nội dung chính
                </p>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium">
                  {guide.summary}
                </p>
              </div>
            )}

            {/* Nội dung bài viết đầy đủ */}
            <div className="space-y-2">
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-wider text-[11px]">
                Nội dung bài viết chi tiết
              </h4>
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 leading-relaxed text-xs sm:text-[13px]">
                {looksLikeHtml(guide.content) ? (
                  <div
                    className={RICH_PROSE_CLS}
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(guide.content || "") }}
                  />
                ) : (
                  <div className="whitespace-pre-line space-y-2">
                    {guide.content || guide.summary || "Nội dung bài viết đang được cập nhật thêm..."}
                  </div>
                )}
              </div>
            </div>

            {/* Thông tin nguồn nếu có */}
            {guide.source && (
              <p className="text-[11px] text-zinc-400 italic">
                Nguồn tham khảo: {guide.source}
              </p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-5 mt-5 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-xs"
            >
              Đóng
            </button>
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(guide);
                }}
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold shadow-md shadow-teal-700/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Chỉnh sửa bài viết</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

