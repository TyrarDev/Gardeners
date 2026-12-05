"use client";

import React, { forwardRef, useId } from "react";

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  description?: string;
  size?: "sm" | "md";
  containerClassName?: string;
}

const sizeConfig = {
  sm: {
    outer: "w-4 h-4",
    dot: "w-2 h-2",
    text: "text-xs",
    gap: "gap-2.5",
  },
  md: {
    outer: "w-[18px] h-[18px]",
    dot: "w-2.5 h-2.5",
    text: "text-xs sm:text-sm",
    gap: "gap-3",
  },
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      checked,
      defaultChecked,
      onChange,
      label,
      description,
      disabled = false,
      size = "sm",
      className = "",
      containerClassName = "",
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const sizes = sizeConfig[size] || sizeConfig.sm;

    return (
      <label
        htmlFor={inputId}
        className={`group inline-flex items-center ${sizes.gap} select-none cursor-pointer transition-colors ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${containerClassName}`}
      >
        <input
          ref={ref}
          id={inputId}
          type="radio"
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />

        <span
          className={`${sizes.outer} rounded-full shrink-0 flex items-center justify-center border transition-all duration-200
            peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-zinc-900
            ${
              checked
                ? "border-emerald-600 dark:border-emerald-400 bg-white dark:bg-zinc-900 ring-2 ring-emerald-500/20"
                : "border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900/90 group-hover:border-emerald-500 dark:group-hover:border-emerald-400"
            }
            ${className}
          `}
        >
          <span
            className={`${sizes.dot} rounded-full bg-emerald-600 dark:bg-emerald-400 transition-transform duration-150 ${
              checked ? "scale-100 opacity-100" : "scale-0 opacity-0"
            }`}
          />
        </span>

        {(label || description) && (
          <span className="flex flex-col">
            {label && (
              <span
                className={`${sizes.text} ${
                  checked
                    ? "font-bold text-emerald-800 dark:text-emerald-300"
                    : "font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100"
                }`}
              >
                {label}
              </span>
            )}
            {description && (
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    );
  }
);

Radio.displayName = "Radio";

export default Radio;
