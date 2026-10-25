"use client";

import React, { useState, forwardRef } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isPassword?: boolean;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      isPassword = false,
      type = "text",
      className = "",
      containerClassName = "",
      disabled,
      required,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const actualType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between"
          >
            <span>
              {label}
              {required && <span className="text-rose-500 ml-1">*</span>}
            </span>
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center justify-center text-zinc-400 dark:text-zinc-500 pointer-events-none">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={actualType}
            disabled={disabled}
            className={`w-full h-11 rounded-xl text-sm transition-all duration-200 outline-none
              bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm
              border text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500
              ${leftIcon ? "pl-10" : "pl-3.5"}
              ${isPassword || rightIcon ? "pr-11" : "pr-3.5"}
              ${
                error
                  ? "border-rose-400 dark:border-rose-600 focus:border-rose-500 focus:ring-3 focus:ring-rose-500/20 bg-rose-50/20 dark:bg-rose-950/10"
                  : "border-zinc-200 dark:border-zinc-800 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/20 hover:border-zinc-300 dark:hover:border-zinc-700"
              }
              ${disabled ? "opacity-60 cursor-not-allowed bg-zinc-100 dark:bg-zinc-800" : ""}
              ${className}
            `}
            {...props}
          />

          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              className="absolute right-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors p-1 rounded-md cursor-pointer"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          ) : rightIcon ? (
            <div className="absolute right-3.5 flex items-center justify-center text-zinc-400 dark:text-zinc-500 pointer-events-none">
              {rightIcon}
            </div>
          ) : null}
        </div>

        {/* Error message displayed directly underneath the input */}
        {error ? (
          <p className="text-xs font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1.5 mt-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
