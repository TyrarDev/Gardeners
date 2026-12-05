"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, BookOpen, Upload, Image as ImageIcon, Loader2, Trash2 } from "lucide-react";
import { GuideItem } from "@/types/guide";
import Select from "@/components/ui/Select";
import RichTextEditor from "@/components/ui/RichTextEditor";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { toast } from "@/components/ui/Toast";

interface AdminGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (guide: Partial<GuideItem>) => void;
  initialData?: GuideItem | null;
}

const GUIDE_CATEGORIES = [
  "Hướng dẫn gieo trồng",
  "Bệnh hại thực vật & Sinh học",
  "Đất trồng & Phân bón",
  "Mẹo làm vườn ban công",
  "Kiểng lá & Bonsai",
];

export default function AdminGuideModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: AdminGuideModalProps) {
  const isEdit = Boolean(initialData);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(GUIDE_CATEGORIES[0]);
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [readMinutes, setReadMinutes] = useState(5);
  const [difficulty, setDifficulty] = useState("Dễ");
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setCategory(initialData.category || GUIDE_CATEGORIES[0]);
      setSummary(initialData.summary || "");
      setContent(initialData.content || "");
      setImageUrl(initialData.imageUrl || "");
      setReadMinutes(initialData.readMinutes || 5);
      setDifficulty(initialData.difficulty || "Dễ");
    } else {
      setTitle("");
      setCategory(GUIDE_CATEGORIES[0]);
      setSummary("");
      setContent("");
      setImageUrl("");
      setReadMinutes(5);
      setDifficulty("Dễ");
    }
  }, [initialData, isOpen]);

  const handleImageFiles = async (filesList: FileList | File[]) => {
    const file = Array.from(filesList)[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Sai định dạng", "Vui lòng chọn file hình ảnh (.jpg, .png, .webp...).");
      return;
    }

    // Preview tức thì
    const reader = new FileReader();
    reader.onload = (ev) => {
      const b64 = (ev.target?.result as string) || "";
      if (b64) setImageUrl(b64);
    };
    reader.readAsDataURL(file);

    try {
      setUploadingImage(true);
      const res = await uploadToCloudinary(file, "gardeners/guides");
      if (res.success && res.url && !res.url.startsWith("blob:")) {
        setImageUrl(res.url);
      }
    } catch {
      // Giữ preview base64 nếu chưa cấu hình Cloudinary
    } finally {
      setUploadingImage(false);
    }
  };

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialData?.id || undefined,
      title: title.trim(),
      category,
      summary: summary.trim(),
      content: content.trim(),
      imageUrl: imageUrl.trim(),
      readMinutes,
      difficulty,
      source: "Kỹ sư nông nghiệp Gardeners Vietnam",
      isActive: true,
      tags: [category, difficulty],
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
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
            className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 sm:p-7 z-10 text-zinc-900 dark:text-zinc-100 max-h-[92vh] overflow-y-auto thin-scrollbar"
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    {isEdit ? "Sửa bài viết cẩm nang" : "Thêm cẩm nang làm vườn mới"}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Chia sẻ kỹ thuật gieo trồng và mẹo chăm sóc cây xanh
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 pt-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Tiêu đề bài viết <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: Kỹ thuật ươm hạt dâu tây Nhật Bản Tochiotome..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-semibold focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2 sm:col-span-2">
                  <label className="block font-bold text-zinc-700 dark:text-zinc-300">
                    Chuyên mục
                  </label>
                  <Select
                    value={category}
                    onChange={(val) => setCategory(String(val))}
                    options={GUIDE_CATEGORIES}
                    size="md"
                    searchable={false}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block font-bold text-zinc-700 dark:text-zinc-300">
                    Thời gian đọc (phút)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={readMinutes}
                    onChange={(e) => setReadMinutes(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-bold focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Ảnh minh họa bài viết
                </label>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      handleImageFiles(e.target.files);
                      e.target.value = "";
                    }
                  }}
                />
                {imageUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(false);
                      if (e.dataTransfer.files) handleImageFiles(e.dataTransfer.files);
                    }}
                    className={`relative group rounded-2xl overflow-hidden border h-40 w-full bg-zinc-100 dark:bg-zinc-800 transition-all ${
                      isDraggingImage ? "border-emerald-500 ring-2 ring-emerald-500/30" : "border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="Ảnh minh họa" className="w-full h-full object-cover" />
                    {uploadingImage && (
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center text-white text-xs font-semibold gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang tải ảnh lên...</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                      <span className="text-[11px] text-white/90 font-medium">Kéo thả ảnh mới vào đây để thay thế</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => imageInputRef.current?.click()}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/90 hover:bg-white text-zinc-900 text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          <Upload className="w-3 h-3" /> Đổi ảnh
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageUrl("")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3 h-3" /> Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => imageInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(false);
                      if (e.dataTransfer.files) handleImageFiles(e.dataTransfer.files);
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 py-7 px-4 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
                      isDraggingImage
                        ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30"
                        : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                    }`}
                  >
                    <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      Kéo thả hình ảnh vào đây hoặc bấm để chọn file
                    </p>
                    <p className="text-[11px] text-zinc-400">Hỗ trợ JPG, PNG, WebP</p>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Đoạn trích tóm tắt bài viết
                </label>
                <textarea
                  rows={2}
                  placeholder="Tóm tắt ngắn gọn nội dung bài viết hướng dẫn..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-hidden leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Nội dung chi tiết bài viết
                </label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Soạn thảo nội dung chi tiết bài viết (in đậm, in nghiêng, tiêu đề, danh sách, hình ảnh...)"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{uploadingImage ? "Đang tải ảnh..." : isEdit ? "Cập nhật bài viết" : "Xuất bản bài viết"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

