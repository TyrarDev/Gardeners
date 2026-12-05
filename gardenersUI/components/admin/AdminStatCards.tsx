import React from "react";

export interface AdminStatCardItem {
  label: string;
  value: React.ReactNode;
  badgeText: string;
  badgeClassName: string;
}

export default function AdminStatCards({ items }: { items: AdminStatCardItem[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {items.map((card) => (
        <div
          key={card.label}
          className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{card.label}</p>
            <p className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 mt-1 truncate">
              {card.value}
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold shrink-0 ${card.badgeClassName}`}
          >
            {card.badgeText}
          </span>
        </div>
      ))}
    </div>
  );
}
