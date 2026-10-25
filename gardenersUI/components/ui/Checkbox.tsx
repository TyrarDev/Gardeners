"use client";

import React, { forwardRef } from "react";
import { Check, Minus, AlertCircle } from "lucide-react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Nhãn hiển thị bên cạnh checkbox */
  label?: React.ReactNode;
  /** Dòng mô tả nhỏ bên dưới nhãn */
  description?: string;
  /** Thông báo lỗi hiển thị phía dưới */
  error?: string;
  /** Trạng thái chọn một phần (indeterminate) */
  indeterminate?: boolean;
  /** Kích thước checkbox: 'sm' | 'md' | 'lg' (mặc định: 'md') */
  size?: "sm" | "md" | "lg";
  /** Tuỳ chỉnh class cho container bao ngoài */
  containerClassName?: string;
}

const sizeConfig = {
  sm: {
    box: "w-4 h-4 rounded-[5px]",
    icon: "w-3 h-3 stroke-[3]",
    text: "text-xs",
    desc: "text-[10px]",
    gap: "gap-2",
  },
  md: {
    box: "w-[19px] h-[19px] rounded-md",
    icon: "w-3.5 h-3.5 stroke-[2.75]",
    text: "text-xs sm:text-sm",
    desc: "text-[11px]",
    gap: "gap-2.5",
  },
  lg: {
    box: "w-5 h-5 rounded-lg",
    icon: "w-4 h-4 stroke-[2.5]",
    text: "text-sm sm:text-base",
    desc: "text-xs",
    gap: "gap-3",
  },
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      checked,
      defaultChecked,
      onChange,
      label,
      description,
      error,
      indeterminate = false,
      disabled = false,
      size = "md",
      className = "",
      containerClassName = "",
      id,
      ...props
    },
    ref
  ) => {
    const inputId =
      id ||
      (typeof label === "string"
        ? `cb-${label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`
        : undefined);

    const sizes = sizeConfig[size] || sizeConfig.md;
    const isMultiLine = Boolean(description);

    return (
      <div className={`flex flex-col gap-1 ${containerClassName}`}>
        <label
          htmlFor={inputId}
          className={`group inline-flex ${isMultiLine ? "items-start" : "items-center"} ${sizes.gap} select-none cursor-pointer transition-colors ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {/* Real Hidden Checkbox Input for standard form submit & keyboard focus */}
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            defaultChecked={defaultChecked}
            onChange={onChange}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />

          {/* Custom Styled Checkbox Visual Box */}
          <div
            className={`${sizes.box} ${isMultiLine ? "mt-0.5" : ""} shrink-0 flex items-center justify-center transition-all duration-200 border
              peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-zinc-900
              ${
                checked || indeterminate
                  ? "bg-gradient-to-b from-emerald-500 to-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-500/25 ring-1 ring-emerald-500/30"
                  : "bg-white dark:bg-zinc-900/90 border-zinc-300 dark:border-zinc-700 group-hover:border-emerald-500 dark:group-hover:border-emerald-400/80 group-hover:bg-emerald-50/20 dark:group-hover:bg-emerald-950/15"
              }
              ${error ? "border-rose-500 dark:border-rose-500 ring-1 ring-rose-500/20" : ""}
              ${disabled ? "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-800" : "active:scale-90"}
              ${className}
            `}
          >
            {indeterminate ? (
              <Minus className={`${sizes.icon} text-white animate-in zoom-in-50 duration-150`} />
            ) : checked ? (
              <Check className={`${sizes.icon} text-white animate-in zoom-in-75 duration-150 drop-shadow-xs`} />
            ) : null}
          </div>

          {/* Label & Description */}
          {(label || description) && (
            <div className={`flex flex-col select-none ${isMultiLine ? "" : "justify-center"}`}>
              {label && (
                <span
                  className={`${sizes.text} font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors ${
                    isMultiLine ? "leading-tight" : "leading-none translate-y-[0.5px]"
                  }`}
                >
                  {label}
                </span>
              )}
              {description && (
                <span
                  className={`${sizes.desc} text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug`}
                >
                  {description}
                </span>
              )}
            </div>
          )}
        </label>

        {/* Inline Error Message */}
        {error && (
          <p className="text-xs font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1.5 mt-0.5 pl-7 animate-in fade-in duration-200">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
export default Checkbox;
