"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, MessageSquare } from "lucide-react";
import { toast } from "@/components/ui/Toast";

import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

interface ProductReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId?: string;
}

export const ProductReviewModal: React.FC<ProductReviewModalProps> = ({
  isOpen,
  onClose,
  productId,
}) => {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState<number>(5);
  const [name, setName] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.warning("Vui lòng điền nội dung", "Nhập cảm nhận của bạn về sản phẩm.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (productId) {
        await api.post(`/api/products/${productId}/reviews`, {
          rating,
          comment: name.trim() ? `[${name.trim()}] ${comment.trim()}` : comment.trim(),
        });
        queryClient.invalidateQueries({ queryKey: ["product-reviews", productId] });
        queryClient.invalidateQueries({ queryKey: ["product", productId] });
      }
      toast.success("Cảm ơn bạn đã đánh giá!", "Đánh giá của bạn đã được ghi nhận trên hệ thống.");
      setName("");
      setComment("");
      setRating(5);
      onClose();
    } catch {
      toast.error("Có lỗi xảy ra", "Không thể gửi đánh giá lúc này, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl border border-zinc-200 dark:border-zinc-800"
        >
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                Viết Đánh Giá Sản Phẩm
              </h3>
              <p className="text-xs text-zinc-500">
                Chia sẻ trải nghiệm thực tế cùng cộng đồng làm vườn
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Mức độ hài lòng:
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-zinc-300 dark:text-zinc-700"
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-amber-600 ml-2">
                  {rating === 5
                    ? "Tuyệt vời (5 sao)"
                    : rating === 4
                    ? "Hài lòng (4 sao)"
                    : rating === 3
                    ? "Bình thường (3 sao)"
                    : "Chưa hài lòng"}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Tên hoặc biệt danh của bạn:
              </label>
              <input
                type="text"
                placeholder="Ví dụ: Chị Lan - Ban công Q.7"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Cảm nhận chi tiết (tỷ lệ nảy mầm, độ xốp đất...):
              </label>
              <textarea
                rows={4}
                placeholder="Chia sẻ trải nghiệm của bạn khi trồng sản phẩm này..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              Gửi Đánh Giá Ngay
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
