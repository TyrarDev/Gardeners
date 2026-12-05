"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Check,
  User,
  Phone,
  Sparkles,
  Camera,
  UploadCloud,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
} from "lucide-react";
import { EditableFieldType, EditableProfileData } from "./types";
import { toast } from "@/components/ui/Toast";
import { uploadToCloudinary } from "@/lib/cloudinary";

interface EditProfileModalProps {
  isOpen: boolean;
  activeField: EditableFieldType | null;
  currentData: EditableProfileData;
  onClose: () => void;
  onSave: (field: EditableFieldType, value: string) => void | Promise<void>;
}

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
];

export default function EditProfileModal({
  isOpen,
  activeField,
  currentData,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [value, setValue] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeField) {
      if (activeField === "avatar") {
        setValue(currentData.avatarUrl || "");
      } else {
        setValue(currentData[activeField] || "");
      }
      setShowUrlInput(false);
      setIsDragging(false);
    }
  }, [activeField, currentData]);

  if (!isOpen || !activeField) return null;

  const getFieldMeta = () => {
    switch (activeField) {
      case "fullName":
        return {
          title: "Chỉnh sửa Họ và tên",
          description: "Tên hiển thị trên hồ sơ và trên các đơn hàng của bạn.",
          icon: <User className="w-5 h-5 text-blue-500" />,
        };
      case "gender":
        return {
          title: "Cập nhật Giới tính",
          description: "Giúp chúng tôi cá nhân hóa trải nghiệm và khuyến mãi phù hợp.",
          icon: <Sparkles className="w-5 h-5 text-indigo-500" />,
        };
      case "phoneNumber":
        return {
          title: "Chỉnh sửa Số điện thoại",
          description: "Số điện thoại dùng để nhận mã OTP và thông báo đơn hàng.",
          icon: <Phone className="w-5 h-5 text-emerald-500" />,
        };
      case "avatar":
        return {
          title: "Cập nhật Ảnh đại diện",
          description: "Tải ảnh từ máy tính hoặc kéo thả ảnh để đổi ảnh đại diện mới.",
          icon: <ImageIcon className="w-5 h-5 text-purple-500" />,
        };
    }
  };

  const meta = getFieldMeta();

  const handleProcessFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Lỗi định dạng", "Vui lòng chọn tệp hình ảnh (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Tệp quá lớn", "Kích thước ảnh tối đa là 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        setValue(dataUrl);
        toast.success("Đã chọn ảnh", "Ảnh mới đã được hiển thị xem trước");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSave = async () => {
    if (activeField === "fullName" && !value.trim()) {
      toast.error("Lỗi", "Vui lòng nhập họ và tên hợp lệ");
      return;
    }
    if (activeField === "phoneNumber" && value.trim().length < 8) {
      toast.error("Lỗi", "Số điện thoại không hợp lệ");
      return;
    }

    setSaving(true);
    let finalValue = value.trim();

    try {
      // Nếu là ảnh đại diện và là dữ liệu base64 hoặc blob tải từ máy, upload lên Cloudinary
      if (
        activeField === "avatar" &&
        (finalValue.startsWith("data:") || finalValue.startsWith("blob:"))
      ) {
        toast.info("Đang tải ảnh", "Đang tải ảnh lên Cloudinary...");
        const uploadRes = await uploadToCloudinary(finalValue);
        if (uploadRes.success && uploadRes.url) {
          finalValue = uploadRes.url;
        } else if (uploadRes.error) {
          toast.warning("Lưu ý", uploadRes.error);
        }
      }

      await onSave(activeField, finalValue);
      toast.success("Thành công", `Đã cập nhật ${meta.title.toLowerCase()}`);
      onClose();
    } catch {
      toast.error("Lỗi", "Không thể hoàn tất cập nhật. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 15 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 shadow-2xl z-10 overflow-hidden"
        >
          {/* Close button in top right */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-2 pr-8">
            <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
              {meta.icon}
            </div>
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {meta.title}
              </h3>
              <p className="text-xs text-zinc-500">{meta.description}</p>
            </div>
          </div>

          {/* Form Content */}
          <div className="mt-5 mb-6">
            {activeField === "fullName" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Họ và tên của bạn
                </label>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Thị Cẩm Tiên"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
                  autoFocus
                />
              </div>
            )}

            {activeField === "gender" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Chọn giới tính
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {["Nữ", "Nam", "Khác"].map((genderOption) => {
                    const isSelected = value === genderOption;
                    return (
                      <button
                        key={genderOption}
                        type="button"
                        onClick={() => setValue(genderOption)}
                        className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                          isSelected
                            ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-transparent shadow-sm"
                            : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300"
                        }`}
                      >
                        {isSelected && <Check className="w-4 h-4" />}
                        <span>{genderOption}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeField === "phoneNumber" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Số điện thoại liên hệ
                </label>
                <input
                  type="tel"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Ví dụ: 0372304695"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
                  autoFocus
                />
              </div>
            )}

            {activeField === "avatar" && (
              <div className="space-y-5">
                {/* 1. Large Central Avatar Preview */}
                <div className="flex flex-col items-center justify-center pt-2">
                  <div className="relative group">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden shadow-lg ring-4 ring-emerald-500/30 border-2 border-emerald-500 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                      {value ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={value}
                          alt="Xem trước ảnh đại diện"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="text-3xl font-black text-zinc-400">
                          {currentData.fullName?.charAt(0)?.toUpperCase() || "A"}
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-zinc-900">
                      <Camera className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-[11px] font-medium text-zinc-400 mt-2">
                    Xem trước ảnh đại diện
                  </p>
                </div>

                {/* 2. Drag & Drop or Choose Image Area */}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleProcessFile(file);
                  }}
                  className="hidden"
                />

                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                    isDragging
                      ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 scale-[1.01]"
                      : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-500 bg-zinc-50/60 dark:bg-zinc-800/40"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    Kéo & thả ảnh vào đây hoặc{" "}
                    <span className="text-emerald-600 underline">chọn từ thiết bị</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Hỗ trợ PNG, JPG, WEBP hoặc GIF (tối đa 5MB)
                  </p>
                </div>

                {/* 3. Preset Avatars & URL Option */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-zinc-500">
                      Hoặc chọn ảnh mẫu có sẵn:
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowUrlInput(!showUrlInput)}
                      className="text-[11px] font-medium text-emerald-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <LinkIcon className="w-3 h-3" />
                      <span>{showUrlInput ? "Ẩn dán URL" : "Dán link ảnh"}</span>
                    </button>
                  </div>

                  {showUrlInput ? (
                    <input
                      type="url"
                      value={value.startsWith("data:") ? "" : value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder="Dán đường dẫn ảnh: https://..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100"
                    />
                  ) : (
                    <div className="flex items-center gap-2.5 overflow-x-auto py-1">
                      {PRESET_AVATARS.map((url, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setValue(url)}
                          className={`relative w-10 h-10 rounded-full overflow-hidden shrink-0 border-2 transition-transform cursor-pointer hover:scale-105 ${
                            value === url
                              ? "border-emerald-500 ring-2 ring-emerald-400/40 scale-105"
                              : "border-transparent opacity-80 hover:opacity-100"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt="Avatar preset"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Button: Single Full-width Save Button (Removed "Hủy bỏ") */}
          <div className="pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={saving}
              onClick={handleSave}
              className="w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-900 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang xử lý & lưu...</span>
                </>
              ) : (
                <span>Lưu thay đổi</span>
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
