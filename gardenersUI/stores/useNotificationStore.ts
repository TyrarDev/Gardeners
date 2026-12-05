import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface OrderNotificationItem {
  id: string;
  orderId: string;
  orderCode: string;
  orderStatus: string;
  paymentStatus: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface NotificationState {
  items: OrderNotificationItem[];
  addNotification: (n: Omit<OrderNotificationItem, "id" | "read" | "createdAt">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      items: [],
      addNotification: (n) =>
        set((state) => ({
          items: [
            {
              ...n,
              id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...state.items,
          ].slice(0, 30),
        })),
      markAsRead: (id) =>
        set((state) => ({
          items: state.items.map((x) => (x.id === id ? { ...x, read: true } : x)),
        })),
      markAllAsRead: () =>
        set((state) => ({
          items: state.items.map((x) => ({ ...x, read: true })),
        })),
      clearAll: () => set({ items: [] }),
    }),
    {
      name: "gardeners_order_notifications",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
