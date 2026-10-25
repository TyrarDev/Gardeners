"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { EditableProfileData, EditableFieldType } from "./types";

interface PersonalInfoSectionProps {
  data: EditableProfileData;
  onEditField: (field: EditableFieldType) => void;
}

export default function PersonalInfoSection({
  data,
  onEditField,
}: PersonalInfoSectionProps) {
  const rows: Array<{
    field: EditableFieldType;
    label: string;
    renderValue: () => React.ReactNode;
  }> = [
    {
      field: "fullName",
      label: "Họ và tên",
      renderValue: () => (
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {data.fullName || "Chưa cập nhật"}
        </span>
      ),
    },
    {
      field: "gender",
      label: "Giới tính",
      renderValue: () => (
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {data.gender || "Chưa cập nhật"}
        </span>
      ),
    },
    {
      field: "phoneNumber",
      label: "Số điện thoại",
      renderValue: () => (
        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {data.phoneNumber || "Chưa cập nhật"}
        </span>
      ),
    },
    {
      field: "avatar",
      label: "Ảnh đại diện",
      renderValue: () => (
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full overflow-hidden bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-900 ring-2 ring-zinc-200 dark:ring-zinc-700 shadow-sm shrink-0 flex items-center justify-center text-white font-bold text-sm">
            {data.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.avatarUrl}
                alt={data.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{data.fullName?.charAt(0)?.toUpperCase() || "U"}</span>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <section className="mb-10">
      {/* Section Header */}
      <div className="mb-3.5">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Thông tin cơ bản
        </h3>
        <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          Quản lý tên hiển thị, số điện thoại và ảnh đại diện.
        </p>
      </div>

      {/* Rows Container Card */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-xs divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
        {rows.map((row) => (
          <motion.div
            key={row.field}
            whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.015)" }}
            whileTap={{ scale: 0.998 }}
            onClick={() => onEditField(row.field)}
            className="flex items-center justify-between p-4 sm:p-5 transition-colors cursor-pointer group select-none"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onEditField(row.field);
              }
            }}
          >
            <div className="space-y-1 pr-4 min-w-0">
              <span className="block text-xs font-medium text-zinc-400 dark:text-zinc-500">
                {row.label}
              </span>
              <div>{row.renderValue()}</div>
            </div>

            <div className="p-1 rounded-full text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-all shrink-0">
              <ChevronRight className="w-5 h-5 stroke-[1.8]" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
