"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Search, Lock, Loader2, X } from "lucide-react";

export type SelectValue = string | number;

export interface SelectOption<T extends SelectValue = SelectValue> {
  value: T;
  label: string;
  subLabel?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface SelectProps<T extends SelectValue = SelectValue> {
  label?: string;
  value: T | null | undefined;
  onChange: (value: T) => void;
  options: (SelectOption<T> | T)[];
  placeholder?: string;
  disabled?: boolean;
  locked?: boolean;
  lockedText?: string;
  loading?: boolean;
  loadingText?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  size?: "sm" | "md" | "lg";
  dropdownPlacement?: "top" | "bottom" | "auto";
  className?: string;
  containerClassName?: string;
  icon?: React.ReactNode;
  error?: string;
  required?: boolean;
  id?: string;
}

// Utility: Normalize Vietnamese string for accent-insensitive and case-insensitive search
function normalizeVietnamese(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export default function Select<T extends SelectValue = SelectValue>({
  label,
  value,
  onChange,
  options,
  placeholder = "Chọn...",
  disabled = false,
  locked = false,
  lockedText,
  loading = false,
  loadingText = "Đang tải dữ liệu...",
  searchable = true,
  searchPlaceholder = "Tìm kiếm...",
  size = "md",
  dropdownPlacement = "auto",
  className = "",
  containerClassName = "",
  icon,
  error,
  required = false,
  id,
}: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [placement, setPlacement] = useState<"top" | "bottom">(
    dropdownPlacement === "top" ? "top" : "bottom"
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Normalize options into SelectOption objects
  const normalizedOptions: SelectOption<T>[] = useMemo(() => {
    return options.map((opt) => {
      if (typeof opt === "object" && opt !== null && "value" in opt) {
        return opt as SelectOption<T>;
      }
      return {
        value: opt as T,
        label: String(opt),
      };
    });
  }, [options]);

  const selectedOption = useMemo(() => {
    return normalizedOptions.find((opt) => opt.value === value);
  }, [normalizedOptions, value]);

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return normalizedOptions;
    const qNorm = normalizeVietnamese(searchQuery);
    return normalizedOptions.filter((opt) => {
      const labelNorm = normalizeVietnamese(opt.label);
      const subNorm = opt.subLabel ? normalizeVietnamese(opt.subLabel) : "";
      return labelNorm.includes(qNorm) || subNorm.includes(qNorm);
    });
  }, [normalizedOptions, searchQuery]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Auto focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      if (searchable) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 50);
      }
    }
  }, [isOpen, searchable]);

  // Determine top or bottom placement
  useEffect(() => {
    if (isOpen && dropdownPlacement === "auto" && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      if (spaceBelow < 260 && spaceAbove > spaceBelow) {
        setPlacement("top");
      } else {
        setPlacement("bottom");
      }
    } else if (dropdownPlacement !== "auto") {
      setPlacement(dropdownPlacement);
    }
  }, [isOpen, dropdownPlacement]);

  // Size styling tokens
  const sizeClasses = {
    sm: "px-2.5 py-1.5 text-xs rounded-xl min-h-[34px] gap-2",
    md: "px-3.5 py-2.5 text-xs sm:text-sm rounded-xl min-h-[42px] gap-2.5",
    lg: "px-4 py-3 text-sm sm:text-base rounded-2xl min-h-[48px] gap-3",
  }[size];

  const isDisabledOrLocked = disabled || locked;

  const handleSelect = (option: SelectOption<T>) => {
    if (option.disabled || isDisabledOrLocked) return;
    onChange(option.value);
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={`relative text-left ${
        className.includes("w-full") || containerClassName.includes("w-full")
          ? "w-full"
          : "w-full"
      } ${containerClassName}`}
    >
      {/* Optional Label */}
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-rose-500 ml-1">*</span>}
          </span>
          {locked && (
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1 font-normal">
              <Lock className="w-2.5 h-2.5" /> {lockedText || "Đang khóa"}
            </span>
          )}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        id={id}
        onClick={() => !isDisabledOrLocked && setIsOpen((prev) => !prev)}
        disabled={isDisabledOrLocked}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between transition-all select-none border font-medium ${sizeClasses} ${
          isDisabledOrLocked
            ? "cursor-not-allowed bg-zinc-100/70 dark:bg-zinc-800/40 border-zinc-200/70 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 shadow-none"
            : isOpen
            ? "border-emerald-500 ring-2 ring-emerald-500/25 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-md shadow-emerald-500/5 cursor-pointer"
            : "border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-emerald-500/50 shadow-2xs cursor-pointer"
        } ${error ? "border-rose-500 ring-2 ring-rose-500/20" : ""} ${className}`}
      >
        <div className="flex items-center gap-2 truncate min-w-0">
          {icon && (
            <span className="text-zinc-400 dark:text-zinc-500 shrink-0">
              {icon}
            </span>
          )}
          {selectedOption?.icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          <span
            className={`truncate ${
              selectedOption
                ? "text-zinc-900 dark:text-zinc-100 font-medium"
                : "text-zinc-400 dark:text-zinc-500 font-normal"
            }`}
          >
            {loading
              ? loadingText
              : selectedOption
              ? selectedOption.label
              : placeholder}
          </span>
        </div>

        <div className="shrink-0 flex items-center gap-1.5 ml-2 text-zinc-400 dark:text-zinc-500">
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
          ) : locked ? (
            <Lock className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600" />
          ) : (
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-emerald-600 dark:text-emerald-400" : ""
              }`}
            />
          )}
        </div>
      </button>

      {/* Animated Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{
              opacity: 0,
              y: placement === "top" ? 6 : -6,
              scale: 0.98,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: placement === "top" ? 6 : -6,
              scale: 0.98,
            }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={`absolute z-50 w-full min-w-[220px] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-xl shadow-zinc-900/10 dark:shadow-black/50 p-1.5 overflow-hidden ${
              placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
            } left-0`}
          >
            {/* Search Input when searchable or options > 6 */}
            {searchable && normalizedOptions.length > 5 && (
              <div className="p-1 pb-1.5 border-b border-zinc-100 dark:border-zinc-800/80 mb-1">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5 rounded-full"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Listbox */}
            <div
              role="listbox"
              className="space-y-0.5 max-h-56 overflow-y-auto pr-0.5 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800"
            >
              {loading ? (
                <div className="p-4 text-center text-xs text-zinc-400 dark:text-zinc-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>{loadingText}</span>
                </div>
              ) : filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  Không tìm thấy kết quả phù hợp
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onClick={() => handleSelect(opt)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all text-left cursor-pointer ${
                        opt.disabled
                          ? "opacity-40 cursor-not-allowed"
                          : isSelected
                          ? "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-500/20"
                          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/90 dark:hover:bg-zinc-800/90 hover:text-zinc-900 dark:hover:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate min-w-0">
                        {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                        <div className="truncate">
                          <span className="truncate block">{opt.label}</span>
                          {opt.subLabel && (
                            <span className="text-[10px] text-zinc-400 block truncate">
                              {opt.subLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 ml-1" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error message */}
      {error && (
        <p className="mt-1 text-xs text-rose-500 font-medium">{error}</p>
      )}
    </div>
  );
}
