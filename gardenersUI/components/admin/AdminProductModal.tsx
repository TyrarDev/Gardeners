"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Save,
  Package,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  UploadCloud,
  Trash2,
  FolderOpen,
  Link as LinkIcon,
  CheckCircle2,
  Star,
  Plus,
} from "lucide-react";
import { ProductItem } from "@/types/product";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { toast } from "@/components/ui/Toast";

interface AdminProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Partial<ProductItem>) => Promise<void> | void;
  initialData?: ProductItem | null;
  categories: Array<{ id: string; name: string }>;
}

export default function AdminProductModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  categories,
}: AdminProductModalProps) {
  const isEdit = Boolean(initialData);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [usageInstruction, setUsageInstruction] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [tag, setTag] = useState("");
  const [isCombo, setIsCombo] = useState(false);
  const [price, setPrice] = useState(50000);
  const [originalPrice, setOriginalPrice] = useState(65000);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const [manualUrlInput, setManualUrlInput] = useState("");

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;

    // Đọc preview tức thì cho tất cả ảnh được chọn
    const fileReadPromises = files.map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve((e.target?.result as string) || "");
        reader.readAsDataURL(file);
      });
    });

    const base64List = (await Promise.all(fileReadPromises)).filter(Boolean);
    setImages((prev) => [...prev, ...base64List]);

    // Thử tải lên Cloudinary nếu có cấu hình
    try {
      setUploading(true);
      const uploadPromises = files.map((f) => uploadToCloudinary(f, "gardeners/products"));
      const results = await Promise.all(uploadPromises);
      const uploadedUrls = results
        .filter((r) => r.success && r.url && !r.url.startsWith("blob:"))
        .map((r) => r.url);
      if (uploadedUrls.length > 0) {
        setImages((prev) => {
          const filtered = prev.filter((img) => !base64List.includes(img));
          return [...filtered, ...uploadedUrls];
        });
      }
    } catch {
      // Giữ base64 preview nếu Cloudinary chưa kết nối
    } finally {
      setUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const setPrimaryImage = (index: number) => {
    if (index <= 0) return;
    setImages((prev) => {
      const selected = prev[index];
      const remaining = prev.filter((_, i) => i !== index);
      return [selected, ...remaining];
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddManualUrl = () => {
    if (!manualUrlInput.trim()) return;
    setImages((prev) => [...prev, manualUrlInput.trim()]);
    setManualUrlInput("");
  };

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setCategoryId(initialData.categoryId || (categories[0]?.id || ""));
      setDescription(initialData.description || "");
      setUsageInstruction(initialData.usageInstruction || "");
      const initImages =
        initialData.images && initialData.images.length > 0
          ? initialData.images
          : initialData.imageUrl
          ? [initialData.imageUrl]
          : [];
      setImages(initImages);
      setTag(initialData.tag || "");
      setIsCombo(initialData.isCombo || false);
      setPrice(initialData.price || 50000);
      setOriginalPrice(initialData.originalPrice || 65000);
    } else {
      setName("");
      setCategoryId(categories[0]?.id || "");
      setDescription("");
      setUsageInstruction("");
      setImages([]);
      setTag("Mới");
      setIsCombo(false);
      setPrice(45000);
      setOriginalPrice(55000);
    }
  }, [initialData, isOpen]);

  useEffect(() => {
    if (isOpen && !categoryId && categories.length > 0) {
      setCategoryId(categories[0].id);
    }
  }, [isOpen, categories, categoryId]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.warning("Thiếu tên sản phẩm", "Vui lòng nhập tên sản phẩm vật tư.");
      return;
    }
    if (!categoryId) {
      toast.warning("Thiếu danh mục", "Vui lòng chọn danh mục phân loại cho sản phẩm.");
      return;
    }
    if (!price || price <= 0) {
      toast.warning("Giá không hợp lệ", "Vui lòng nhập giá khởi điểm lớn hơn 0.");
      return;
    }

    setSaving(true);
    try {
      const categoryName = categories.find((c) => c.id === categoryId)?.name || "Vật tư nông nghiệp";

      await onSave({
        id: initialData?.id || undefined,
        name: name.trim(),
        categoryId,
        categoryName,
        description: description.trim(),
        usageInstruction: usageInstruction.trim(),
        imageUrl: images[0]?.trim() || "",
        images,
        tag: tag.trim() || undefined,
        isCombo,
        price,
        originalPrice,
      });
    } finally {
      setSaving(false);
    }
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
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 sm:p-7 z-10 select-none text-zinc-900 dark:text-zinc-100 max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    {isEdit ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {isEdit
                      ? `Cập nhật thông tin: ${initialData?.name}`
                      : "Điền các thông số vật tư nông nghiệp để đăng bán"}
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

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-zinc-700 dark:text-zinc-300">
                    Tên sản phẩm vật tư <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Hạt giống Dâu tây đỏ F1 Nhật Bản..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block font-bold text-zinc-700 dark:text-zinc-300">
                    Danh mục phân loại <span className="text-rose-500">*</span>
                  </label>
                  <Select
                    value={categoryId}
                    onChange={(val) => setCategoryId(String(val))}
                    options={categories.map((c) => ({ value: c.id, label: c.name }))}
                    placeholder="Chọn danh mục..."
                    searchable={categories.length > 5}
                    size="md"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block font-bold text-zinc-700 dark:text-zinc-300">
                    Nhãn sản phẩm (Tag / Badge)
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Bán chạy, F1 Nhật Bản, Dễ trồng..."
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-zinc-700 dark:text-zinc-300">
                    Giá khởi điểm (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-medium focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-zinc-700 dark:text-zinc-300">
                    Giá gốc niêm yết (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-medium focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Mô tả sản phẩm
                </label>
                <textarea
                  rows={3}
                  placeholder="Mô tả công dụng, đặc tính giống cây, tỷ lệ nảy mầm..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-hidden leading-relaxed"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Hướng dẫn sử dụng / gieo trồng
                </label>
                <textarea
                  rows={2}
                  placeholder="Cách ngâm ủ hạt, phối trộn giá thể hoặc liều lượng bón..."
                  value={usageInstruction}
                  onChange={(e) => setUsageInstruction(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-hidden leading-relaxed"
                />
              </div>

              <div className="pt-1">
                <Checkbox
                  size="sm"
                  checked={isCombo}
                  onChange={(e) => setIsCombo(e.target.checked)}
                  label="Đánh dấu là gói Combo Tiết Kiệm (kèm nhiều vật tư)"
                />
              </div>

              {/* KHU VỰC TẢI ẢNH SẢN PHẨM Ở DƯỚI CÙNG: CHỌN HOẶC KÉO THẢ */}
              <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Hình ảnh sản phẩm ({images.length} ảnh)</span>
                    {uploading && (
                      <span className="text-[11px] font-normal text-emerald-600 flex items-center gap-1 ml-2">
                        <Loader2 className="w-3 h-3 animate-spin" /> Đang tải ảnh...
                      </span>
                    )}
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowManualUrl((prev) => !prev)}
                    className="text-[11px] text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <LinkIcon className="w-3 h-3" />
                    {showManualUrl ? "Ẩn nhập link URL" : "Hoặc thêm bằng link ảnh"}
                  </button>
                </div>

                {/* Input file ẩn hỗ trợ chọn nhiều ảnh cùng lúc */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                {images.length > 0 ? (
                  <div className="space-y-2.5">
                    {/* Grid danh sách các ảnh đã chọn */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {images.map((img, idx) => (
                        <div
                          key={idx}
                          className={`relative group rounded-xl overflow-hidden border aspect-square bg-zinc-100 dark:bg-zinc-800 shadow-2xs transition-all ${
                            idx === 0
                              ? "border-emerald-500 ring-2 ring-emerald-500/25"
                              : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-400"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt={`Ảnh sản phẩm ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />

                          {/* Nhãn ảnh đại diện / Nút chọn làm ảnh chính */}
                          {idx === 0 ? (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-emerald-600/95 backdrop-blur-xs text-white font-bold text-[9px] shadow-sm flex items-center gap-1">
                              <Star className="w-2.5 h-2.5 fill-white text-white" /> Ảnh chính
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPrimaryImage(idx)}
                              className="opacity-0 group-hover:opacity-100 absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/75 hover:bg-emerald-600 text-white font-medium text-[9px] transition-all cursor-pointer flex items-center gap-1"
                              title="Đặt ảnh này làm ảnh đại diện chính"
                            >
                              <Star className="w-2.5 h-2.5" /> Đặt làm chính
                            </button>
                          )}

                          {/* Nút xóa ảnh */}
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="opacity-0 group-hover:opacity-100 absolute top-1.5 right-1.5 p-1 rounded-md bg-rose-600/90 hover:bg-rose-600 text-white transition-all cursor-pointer shadow-sm"
                            title="Xóa ảnh này"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}

                      {/* Ô thêm ảnh mới vào bộ sưu tập */}
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`rounded-xl border-2 border-dashed aspect-square flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                          isDragging
                            ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30"
                            : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 bg-zinc-50/60 dark:bg-zinc-800/40 hover:bg-emerald-50/30 text-zinc-500 hover:text-emerald-600"
                        }`}
                        title="Bấm hoặc kéo thả để thêm nhiều ảnh"
                      >
                        <Plus className="w-5 h-5 text-emerald-600" />
                        <span className="text-[10px] font-bold">Thêm ảnh</span>
                        <span className="text-[9px] text-zinc-400">Chọn / Kéo thả</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <Star className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                      Ảnh đầu tiên là ảnh đại diện chính hiển thị trên trang chủ và danh mục sản phẩm.
                    </p>
                  </div>
                ) : (
                  /* Vùng kéo thả hoặc bấm để chọn tệp từ máy khi chưa có ảnh */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-2xl border-2 border-dashed p-6 sm:p-7 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                      isDragging
                        ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 ring-4 ring-emerald-500/10 scale-[1.01]"
                        : "border-zinc-200 dark:border-zinc-700 hover:border-emerald-500/70 bg-zinc-50/50 dark:bg-zinc-800/30 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl transition-all ${
                        isDragging
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300 scale-110"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      <UploadCloud className="w-6 h-6" />
                    </div>

                    <div className="space-y-0.5">
                      <p className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
                        {isDragging ? "Thả các ảnh vào đây ngay" : "Kéo thả nhiều ảnh sản phẩm vào đây, hoặc click để chọn tệp"}
                      </p>
                      <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                        Hỗ trợ chọn nhiều file JPG, PNG, WEBP (Tối đa 10MB mỗi ảnh)
                      </p>
                    </div>
                  </div>
                )}

                {/* Ô nhập URL trực tiếp khi người dùng bấm mở */}
                {showManualUrl && (
                  <div className="flex gap-2 pt-1.5">
                    <input
                      type="url"
                      placeholder="Dán link ảnh trực tiếp (VD: https://images.unsplash.com/...)"
                      value={manualUrlInput}
                      onChange={(e) => setManualUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddManualUrl();
                        }
                      }}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-[11px] text-zinc-800 dark:text-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <button
                      type="button"
                      onClick={handleAddManualUrl}
                      disabled={!manualUrlInput.trim()}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      Thêm
                    </button>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isEdit ? "Cập nhật sản phẩm" : "Lưu sản phẩm mới"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

