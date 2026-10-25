"use client";

import React from "react";
import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";

export const Toaster = () => {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      closeButton={false}
      duration={3500}
      toastOptions={{
        className:
          "font-sans text-xs sm:text-sm rounded-2xl shadow-xl border border-zinc-200/80 dark:border-zinc-800 backdrop-blur-md",
        style: {
          padding: "12px 16px",
        },
      }}
    />
  );
};

// Re-export toast helper with enhanced methods
export const toast = {
  success: (message: string, description?: string) => {
    sonnerToast.success(message, { description });
  },
  error: (message: string, description?: string) => {
    sonnerToast.error(message, { description });
  },
  warning: (message: string, description?: string) => {
    sonnerToast.warning(message, { description });
  },
  info: (message: string, description?: string) => {
    sonnerToast.info(message, { description });
  },
  loading: (message: string, description?: string) => {
    return sonnerToast.loading(message, { description });
  },
  dismiss: (id?: string | number) => {
    sonnerToast.dismiss(id);
  },
};

export default Toaster;
