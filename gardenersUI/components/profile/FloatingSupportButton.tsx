"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Sparkles, X, Phone, Bot } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { useChatBotStore } from "@/stores/useChatBotStore";

export default function FloatingSupportButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Action Button */}
      <motion.div
        className="fixed bottom-24 right-5 sm:bottom-8 sm:right-8 z-40"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 20 }}
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsOpen(!isOpen)}
          className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-500 text-white shadow-[0_10px_25px_-5px_rgba(79,70,229,0.5)] flex items-center justify-center cursor-pointer ring-4 ring-white/60 dark:ring-zinc-900/60"
          aria-label="Trợ giúp và liên hệ kỹ thuật"
        >
          {/* Subtle Outer Pulse Glow */}
          <span className="absolute inset-0 rounded-full bg-indigo-500/30 animate-ping -z-10" />

          {isOpen ? (
            <X className="w-6 h-6 stroke-[2.2]" />
          ) : (
            <div className="relative">
              <Bot className="w-6 h-6 stroke-[2.2]" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-white" />
            </div>
          )}
        </motion.button>
      </motion.div>

      {/* Quick Support Popup */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ type: "spring", damping: 24, stiffness: 300 }}
            className="fixed bottom-40 right-5 sm:bottom-24 sm:right-8 z-40 w-72 sm:w-80 p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Trợ lý Nông Nghiệp AI
                </h4>
                <p className="text-[11px] text-zinc-500">
                  Giải đáp kỹ thuật cây trồng 24/7
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 mb-4 leading-relaxed bg-zinc-50 dark:bg-zinc-800/60 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-800">
              Chào bạn! Bạn cần tư vấn hạt giống, đất trồng hay hỗ trợ cài đặt thiết bị thông minh?
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  useChatBotStore.getState().openChat();
                }}
                className="w-full py-2.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat với Kỹ sư Cây trồng AI</span>
              </button>

              <a
                href="tel:19008888"
                className="w-full py-2.5 px-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Hotline 1900 8888 (Miễn phí)</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
