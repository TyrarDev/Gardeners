"use client";

import React, { useEffect, useRef, useState } from "react";
import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";
import { RotateCcw, Trash2 } from "lucide-react";

export interface UndoToastOptions {
  title: string;
  description?: string;
  durationMs?: number;
  undoLabel?: string;
  undoSuccessMessage?: string;
  onUndo: () => void;
  onCommit: () => void | Promise<void>;
}

function UndoToastCard({
  toastId,
  title,
  description,
  durationMs = 5000,
  undoLabel = "Hoàn tác",
  undoSuccessMessage = "Đã khôi phục lại mục vừa xóa.",
  onUndo,
  onCommit,
}: UndoToastOptions & { toastId: string | number }) {
  const [remainingMs, setRemainingMs] = useState(durationMs);
  const resolvedRef = useRef(false);
  const onCommitRef = useRef(onCommit);
  onCommitRef.current = onCommit;

  useEffect(() => {
    const startTime = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const next = Math.max(0, durationMs - elapsed);
      setRemainingMs(next);

      if (next <= 0) {
        window.clearInterval(timer);
        if (!resolvedRef.current) {
          resolvedRef.current = true;
          sonnerToast.dismiss(toastId);
          void onCommitRef.current();
        }
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [durationMs, toastId]);

  const handleUndo = () => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    sonnerToast.dismiss(toastId);
    onUndo();
    sonnerToast.info("Đã hoàn tác", { description: undoSuccessMessage });
  };

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const progressPercent = Math.max(0, Math.min(100, (remainingMs / durationMs) * 100));

  return (
    <div className="w-[340px] sm:w-[380px] overflow-hidden rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
            <Trash2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
              {title}
            </p>
            {description && (
              <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                {description}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleUndo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 shadow-sm transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{undoLabel}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] tabular-nums">
            {secondsLeft}s
          </span>
        </button>
      </div>

      {/* Thanh đếm ngược đồng bộ với thời gian ẩn thông báo */}
      <div className="h-1 w-full bg-zinc-100 dark:bg-zinc-800">
        <div
          className="h-full bg-emerald-500 transition-[width] duration-75 ease-linear"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}

export const Toaster = () => {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      closeButton={false}
      duration={3500}
      toastOptions={{
        className:
          "font-sans text-xs sm:text-sm rounded-2xl shadow-xl border border-zinc-200/80 dark:border-zinc-800 backdrop-blur-md",
        style: {
          padding: "12px 16px",
        },
      }}
    />
  );
};

// Re-export toast helper with enhanced methods
export const toast = {
  success: (message: string, description?: string) => {
    sonnerToast.success(message, { description });
  },
  error: (message: string, description?: string) => {
    sonnerToast.error(message, { description });
  },
  warning: (message: string, description?: string) => {
    sonnerToast.warning(message, { description });
  },
  info: (message: string, description?: string) => {
    sonnerToast.info(message, { description });
  },
  loading: (message: string, description?: string) => {
    return sonnerToast.loading(message, { description });
  },
  undo: (options: UndoToastOptions) => {
    return sonnerToast.custom(
      (t) => <UndoToastCard {...options} toastId={t} />,
      { duration: Infinity }
    );
  },
  dismiss: (id?: string | number) => {
    sonnerToast.dismiss(id);
  },
};

export default Toaster;
