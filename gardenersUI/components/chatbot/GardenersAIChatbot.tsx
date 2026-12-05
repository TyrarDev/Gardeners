"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  X,
  Send,
  Sparkles,
  Maximize2,
  Minimize2,
  Trash2,
  ExternalLink,
  BookOpen,
  Globe,
  ShoppingBag,
  Copy,
  Check,
  RotateCcw,
  Leaf,
  ChevronRight,
  Info,
  ImagePlus
} from "lucide-react";
import { useChatBotStore, ChatImageAttachment } from "@/stores/useChatBotStore";
import { toast } from "@/components/ui/Toast";
import ConfirmActionModal from "@/components/modals/ConfirmActionModal";
import { useFormatPrice } from "@/stores/useCurrencyStore";

// Format helper for simple markdown rendering
function renderMarkdown(content: string) {
  // Split into lines for structured display
  const lines = content.split("\n");

  return lines.map((line, idx) => {
    const trimmed = line.trim();

    // Empty line
    if (!trimmed) {
      return <div key={idx} className="h-2" />;
    }

    // Heading 3: ### Heading
    if (trimmed.startsWith("### ")) {
      return (
        <h4 key={idx} className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 mt-2 mb-1 flex items-center gap-1.5">
          <Leaf className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{trimmed.substring(4)}</span>
        </h4>
      );
    }

    // Heading 2: ## Heading
    if (trimmed.startsWith("## ")) {
      return (
        <h3 key={idx} className="font-bold text-base text-zinc-900 dark:text-zinc-100 mt-3 mb-1">
          {trimmed.substring(3)}
        </h3>
      );
    }

    // Bullet point: - item or * item
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const bulletText = trimmed.substring(2);
      return (
        <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm my-1 leading-relaxed pl-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
          <span>{formatInlineMarkdown(bulletText)}</span>
        </div>
      );
    }

    // Numbered list: 1. item
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm my-1 leading-relaxed pl-1">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0 text-xs mt-0.5">
            {numMatch[1]}.
          </span>
          <span>{formatInlineMarkdown(numMatch[2])}</span>
        </div>
      );
    }

    // Standard paragraph
    return (
      <p key={idx} className="text-xs sm:text-sm leading-relaxed my-1">
        {formatInlineMarkdown(trimmed)}
      </p>
    );
  });
}

// Inline formatting: **bold**, *italic*, `code`
function formatInlineMarkdown(text: string): React.ReactNode {
  // Regex to split by bold (**text**)
  const parts = text.split(/(\*\*.*?\*\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-zinc-900 dark:text-zinc-100">
          {part.substring(2, part.length - 2)}
        </strong>
      );
    }
    return part;
  });
}

export default function GardenersAIChatbot() {
  const {
    isOpen,
    isExpanded,
    isLoading,
    enableWebSearch,
    messages,
    quickPrompts,
    unreadCount,
    openChat,
    closeChat,
    toggleChat,
    toggleExpand,
    toggleWebSearch,
    sendMessage,
    clearHistory,
    fetchQuickPrompts
  } = useChatBotStore();

  const formatPrice = useFormatPrice();
  const [input, setInput] = useState("");
  const [attachedImage, setAttachedImage] = useState<ChatImageAttachment | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isClearChatModalOpen, setIsClearChatModalOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isAutoScrollEnabledRef = useRef<boolean>(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (file?: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 6 * 1024 * 1024) {
      toast.error("Ảnh quá lớn", "Vui lòng chọn ảnh nhỏ hơn 6MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = (ev.target?.result as string) || "";
      if (dataUrl) {
        setAttachedImage({
          base64: dataUrl,
          mimeType: file.type || "image/jpeg",
          previewUrl: dataUrl,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    fetchQuickPrompts();
  }, [fetchQuickPrompts]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    // Kiểm tra xem người dùng có đang ở sát đáy không (trong khoảng 100px)
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 100;
    isAutoScrollEnabledRef.current = isAtBottom;
  };

  useEffect(() => {
    if (isOpen && isAutoScrollEnabledRef.current && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, isOpen, isLoading]);

  const handleSend = () => {
    if ((!input.trim() && !attachedImage) || isLoading) return;
    isAutoScrollEnabledRef.current = true;
    const imgToSend = attachedImage;
    setAttachedImage(null);
    sendMessage(input, imgToSend);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({
          top: scrollContainerRef.current.scrollHeight,
          behavior: "smooth"
        });
      }
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Đã sao chép", "Nội dung câu trả lời đã được lưu vào clipboard.");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      {/* 1. Floating Trigger Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 select-none"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
      >
        {/* Subtle Tooltip when closed */}
        {!isOpen && (
          <motion.button
            type="button"
            onClick={openChat}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-500/30 text-xs font-semibold text-zinc-800 dark:text-zinc-200 shadow-xl cursor-pointer hover:border-emerald-500 transition-all hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>Hỏi AI</span>
          </motion.button>
        )}

        {/* Main Floating Circle Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={toggleChat}
          className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 via-teal-600 to-indigo-600 text-white shadow-[0_10px_30px_-5px_rgba(16,185,129,0.5)] flex items-center justify-center cursor-pointer ring-4 ring-white/80 dark:ring-zinc-950/80 transition-shadow"
          aria-label="Mở Trợ lý Nông Nghiệp & Cây Trồng Gardeners"
        >
          {/* Subtle Outer Pulsing Wave */}
          <span className="absolute inset-0 rounded-full bg-emerald-500/25 animate-ping -z-10" />

          {isOpen ? (
            <X className="w-6 h-6 stroke-[2.3]" />
          ) : (
            <div className="relative flex items-center justify-center">
              <Bot className="w-6 h-6 stroke-[2.2]" />
              {/* Unread / Online badge */}
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full ring-2 ring-white dark:ring-zinc-900" />
            </div>
          )}

          {unreadCount > 0 && !isOpen && (
            <span className="absolute -top-1.5 -left-1.5 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </motion.button>
      </motion.div>

      {/* 2. Interactive AI Chatbot Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className={`fixed bottom-24 right-4 sm:right-6 z-50 flex flex-col bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] rounded-3xl overflow-hidden transition-all duration-300 ${isExpanded
              ? "w-[94vw] sm:w-[720px] h-[82vh] max-h-[820px]"
              : "w-[92vw] sm:w-[460px] h-[72vh] max-h-[660px]"
              }`}
          >
            {/* Header */}
            <div className="p-4 px-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                  <Bot className="w-5 h-5 text-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-300 rounded-full ring-2 ring-emerald-700" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm sm:text-base leading-tight">
                      Trợ lý Cây Trồng AI
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold tracking-wide uppercase">
                      Gemini 2.0
                    </span>
                  </div>
                </div>
              </div>

              {/* Header Action Controls */}
              <div className="flex items-center gap-1 text-white/90">
                <button
                  type="button"
                  onClick={toggleExpand}
                  className="p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
                  title={isExpanded ? "Thu nhỏ cửa sổ" : "Mở rộng cửa sổ"}
                >
                  {isExpanded ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsClearChatModalOpen(true)}
                  className="p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
                  title="Xóa lịch sử chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={closeChat}
                  className="p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer ml-1"
                  title="Đóng"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-zinc-800 dark:text-zinc-200 scroll-smooth overscroll-contain"
            >
              {messages.map((msg) => {
                const isUser = msg.role === "user";

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[82%] p-3.5 sm:p-4 rounded-3xl text-sm leading-relaxed ${isUser
                        ? "bg-gradient-to-tr from-emerald-600 to-teal-600 text-white rounded-br-xs shadow-md"
                        : "bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-100 rounded-bl-xs border border-zinc-200/60 dark:border-zinc-700/60 shadow-sm"
                        }`}
                    >
                      {/* Ảnh đính kèm chẩn đoán bệnh cây */}
                      {msg.imageUrl && (
                        <div className="mb-2.5 overflow-hidden rounded-2xl border border-white/20 dark:border-zinc-700 max-w-[220px]">
                          <img
                            src={msg.imageUrl}
                            alt="Ảnh cây đính kèm"
                            className="w-full h-auto max-h-48 object-cover"
                          />
                        </div>
                      )}

                      {/* Render text with Markdown support & streaming typewriter cursor */}
                      {msg.content ? (
                        <>
                          {renderMarkdown(msg.content)}
                          {msg.isStreaming && (
                            <span className="inline-block w-2 h-4 bg-emerald-500 ml-1 animate-pulse rounded-xs align-middle" />
                          )}
                        </>
                      ) : msg.isStreaming ? (
                        <div className="flex items-center gap-2 py-1">
                          <Bot className="w-4 h-4 text-emerald-500 animate-spin" />
                          <span className="text-xs text-zinc-500 italic">
                            Đang tra cứu tài liệu & đối chiếu Google...
                          </span>
                          <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                        </div>
                      ) : null}

                      {/* Bot Message Additional Features: Copy, Grounding Badges, Products (Chỉ hiện khi ĐÃ NHẢ XONG) */}
                      {!isUser && !msg.isStreaming && (
                        <div className="mt-3 pt-2.5 border-t border-zinc-200/50 dark:border-zinc-700/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                          {/* Grounding Source Indicators */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {msg.usedInternalKnowledge && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-semibold text-[10px]">
                                <BookOpen className="w-3 h-3" />
                                <span>Tài liệu Gardeners</span>
                              </span>
                            )}

                            {msg.usedGoogleSearch && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-semibold text-[10px]">
                                <Globe className="w-3 h-3" />
                                <span>Google Search</span>
                              </span>
                            )}
                          </div>

                          {/* Copy Button */}
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                            title="Sao chép câu trả lời"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-600 font-medium">Đã chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Sao chép</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {/* Grounding Sources List (Links & Snippets) (Chỉ hiện khi ĐÃ NHẢ XONG) */}
                      {!isUser && !msg.isStreaming && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-zinc-200/40 dark:border-zinc-700/40">
                          <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                            <Info className="w-3 h-3" />
                            <span>Nguồn tham khảo:</span>
                          </p>
                          <div className="space-y-1">
                            {msg.sources.map((src, sIdx) => (
                              <div
                                key={sIdx}
                                className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400"
                              >
                                {src.type === "document" ? (
                                  <BookOpen className="w-3 h-3 text-emerald-600 shrink-0" />
                                ) : (
                                  <Globe className="w-3 h-3 text-blue-500 shrink-0" />
                                )}

                                {src.url ? (
                                  <a
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-emerald-600 dark:hover:text-emerald-400 underline truncate max-w-[280px] sm:max-w-[360px] inline-flex items-center gap-1"
                                  >
                                    <span>{src.title}</span>
                                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                                  </a>
                                ) : (
                                  <span className="truncate max-w-[320px] font-medium">
                                    {src.title}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recommended Products Carousel / Mini-Cards (Chỉ hiện khi ĐÃ NHẢ XONG) */}
                      {!isUser &&
                        !msg.isStreaming &&
                        msg.recommendedProducts &&
                        msg.recommendedProducts.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-zinc-200/50 dark:border-zinc-700/50">
                            <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                              <ShoppingBag className="w-3 h-3" />
                              <span>Sản phẩm khuyên dùng tại Gardeners:</span>
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {msg.recommendedProducts.map((prod) => (
                                <Link
                                  key={prod.id}
                                  href={`/products/${prod.id}`}
                                  className="flex items-center gap-2.5 p-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-400 transition-all hover:shadow-sm group cursor-pointer"
                                >
                                  {prod.imageUrl ? (
                                    <img
                                      src={prod.imageUrl}
                                      alt={prod.name}
                                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                                    />
                                  ) : (
                                    <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                                      <Leaf className="w-5 h-5" />
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <h5 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                      {prod.name}
                                    </h5>
                                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                                      {formatPrice(prod.price)}
                                    </p>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>

                    {/* Suggested Follow-up Questions (Chỉ hiện khi ĐÃ NHẢ XONG) */}
                    {!isUser &&
                      !msg.isStreaming &&
                      msg.suggestedFollowUps &&
                      msg.suggestedFollowUps.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[90%]">
                          {msg.suggestedFollowUps.map((question, qIdx) => (
                            <button
                              key={qIdx}
                              type="button"
                              onClick={() => sendMessage(question)}
                              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-400 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-medium transition-all cursor-pointer text-left shadow-xs flex items-center gap-1.5"
                            >
                              <Sparkles className="w-3 h-3 text-emerald-500 shrink-0" />
                              <span>{question}</span>
                            </button>
                          ))}
                        </div>
                      )}
                  </motion.div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts Bar (When chat is clean or on demand) */}
            <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-900/60 border-t border-zinc-200/50 dark:border-zinc-800/60 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                <span className="text-[11px] font-bold text-zinc-400 shrink-0 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-500" />
                  Gợi ý:
                </span>
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendMessage(p.text)}
                    className="px-2.5 py-1 rounded-xl bg-white dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-400 text-zinc-700 dark:text-zinc-300 text-xs font-medium whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                  >
                    {p.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Footer */}
            <div className="p-3 sm:p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200/80 dark:border-zinc-800 shrink-0">
              {attachedImage && (
                <div className="mb-2 flex items-center gap-2.5 p-2 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60">
                  <img
                    src={attachedImage.previewUrl}
                    alt="Preview lá cây"
                    className="w-12 h-12 rounded-xl object-cover border border-emerald-300/60 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 truncate">
                      🩺 Chẩn đoán bệnh cây qua ảnh
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      Nhập thêm triệu chứng hoặc bấm Gửi ngay để AI phân tích.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                    title="Gỡ ảnh"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2 bg-zinc-50 dark:bg-zinc-800/70 p-2 sm:p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleImageSelect(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={isLoading}
                  title="Tải ảnh lá/cây bị bệnh để Bác sĩ AI chẩn đoán"
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                </button>

                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                  }}
                  onPaste={(e) => {
                    const file = Array.from(e.clipboardData.files).find((f) =>
                      f.type.startsWith("image/")
                    );
                    if (file) {
                      e.preventDefault();
                      handleImageSelect(file);
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Hỏi cách chăm cây hoặc bấm icon ảnh để bắt bệnh lá..."
                  rows={1}
                  className="w-full bg-transparent resize-none border-none outline-none text-xs sm:text-sm text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 min-h-[24px] max-h-[120px] leading-relaxed"
                />

                <button
                  type="button"
                  disabled={(!input.trim() && !attachedImage) || isLoading}
                  onClick={handleSend}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${(input.trim() || attachedImage) && !isLoading
                    ? "bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-sm hover:scale-105 active:scale-95"
                    : "bg-zinc-200 dark:bg-zinc-700 text-zinc-400 cursor-not-allowed"
                    }`}
                  aria-label="Gửi câu hỏi"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-zinc-400 px-1">
                <span>Nhấn Enter để gửi, Shift + Enter xuống dòng</span>
                <button
                  type="button"
                  onClick={toggleWebSearch}
                  role="switch"
                  aria-checked={enableWebSearch}
                  title={
                    enableWebSearch
                      ? "Đang bật: Nếu Cẩm nang không có, bot sẽ tìm thêm trên Internet"
                      : "Đang tắt: Bot chỉ trả lời từ Cẩm nang & dữ liệu nội bộ Gardeners"
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer border ${enableWebSearch
                    ? "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/50"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200/70 dark:hover:bg-zinc-700/70"
                    }`}
                >
                  <Globe className={`w-3 h-3 ${enableWebSearch ? "text-sky-600 dark:text-sky-400" : "text-zinc-400"}`} />
                  <span>{enableWebSearch ? "Internet: Bật" : "Internet: Tắt (Chỉ nội bộ)"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={isClearChatModalOpen}
        onClose={() => setIsClearChatModalOpen(false)}
        onConfirm={() => {
          clearHistory();
          setIsClearChatModalOpen(false);
          toast.info("Đã làm mới", "Lịch sử trò chuyện đã được đặt lại.");
        }}
        title="Làm mới cuộc trò chuyện?"
        description="Toàn bộ tin nhắn trong phiên hỏi đáp hiện tại sẽ được dọn sạch để bắt đầu chủ đề tư vấn mới."
        confirmText="Làm mới ngay"
        cancelText="Giữ lại"
      />
    </>
  );
}
