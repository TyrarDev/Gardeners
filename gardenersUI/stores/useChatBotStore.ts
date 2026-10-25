import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import axios from "axios";
import { ChatMessage, ChatBotResponse, QuickPrompt } from "@/types/chatbot";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";

interface ChatBotState {
  isOpen: boolean;
  isExpanded: boolean;
  isLoading: boolean;
  messages: ChatMessage[];
  quickPrompts: QuickPrompt[];
  unreadCount: number;

  // Actions
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  toggleExpand: () => void;
  sendMessage: (text: string) => Promise<void>;
  clearHistory: () => void;
  fetchQuickPrompts: () => Promise<void>;
}

const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: "welcome-1",
  role: "model",
  content: `Xin chào bạn! Tôi là **Trợ lý Nông Nghiệp & Cây Trồng Gardeners** 🌱

Tôi sẵn sàng hỗ trợ bạn:
- 🌿 Kỹ thuật chăm sóc kiểng lá, sen đá, vườn rau ban công.
- 🐛 Bắt bệnh cây trồng, vàng lá, úng rễ, sâu bệnh và công thức trị sinh học.
- 🧪 Hướng dẫn phối trộn đất sạch, giá thể & phân bón hữu cơ.
- 📦 Tra cứu chính sách giao hàng, đổi trả cây giống và bảo hành thiết bị.

*Hệ thống ưu tiên tra cứu tài liệu nội bộ Gardeners và tự động tìm kiếm Google Search khi cần!*`,
  createdAt: new Date().toISOString(),
  usedInternalKnowledge: true,
  suggestedFollowUps: [
    "Cây Monstera bị vàng lá, thối rễ phải làm sao?",
    "Cách ươm mầm hạt giống cà chua bi nhanh nảy mầm?",
    "Công thức pha dầu Neem trị rệp sáp, bọ trĩ?",
    "Chính sách đổi trả cây giống và freeship?"
  ]
};

export const useChatBotStore = create<ChatBotState>()(
  persist(
    (set, get) => ({
      isOpen: false,
      isExpanded: false,
      isLoading: false,
      messages: [DEFAULT_WELCOME_MESSAGE],
      quickPrompts: [
        { text: "Cây Monstera bị vàng lá, thối rễ phải làm sao?", category: "Kiểng lá" },
        { text: "Cách ươm mầm hạt giống cà chua bi?", category: "Hạt giống" },
        { text: "Công thức pha dầu Neem trị bọ trĩ, rệp sáp?", category: "Sâu bệnh" },
        { text: "Chính sách đổi trả cây giống và freeship?", category: "Chính sách" },
        { text: "Hệ thống tưới tự động IoT hoạt động như thế nào?", category: "Thiết bị" }
      ],
      unreadCount: 0,

      openChat: () => set({ isOpen: true, unreadCount: 0 }),
      closeChat: () => set({ isOpen: false }),
      toggleChat: () => set((state) => ({ isOpen: !state.isOpen, unreadCount: 0 })),
      toggleExpand: () => set((state) => ({ isExpanded: !state.isExpanded })),

      sendMessage: async (text: string) => {
        const cleanText = text.trim();
        if (!cleanText || get().isLoading) return;

        const userMsg: ChatMessage = {
          id: "msg-" + Date.now(),
          role: "user",
          content: cleanText,
          createdAt: new Date().toISOString()
        };

        const botMsgId = "bot-" + (Date.now() + 1);
        const botMsg: ChatMessage = {
          id: botMsgId,
          role: "model",
          content: "",
          createdAt: new Date().toISOString(),
          isStreaming: true,
          sources: [],
          recommendedProducts: [],
          suggestedFollowUps: []
        };

        const currentMessages = get().messages;
        set({
          messages: [...currentMessages, userMsg, botMsg],
          isLoading: true
        });

        // Chuẩn bị lịch sử rút gọn gửi sang Backend
        const historyPayload = currentMessages
          .filter((m) => m.role === "user" || m.role === "model")
          .slice(-6)
          .map((m) => ({
            role: m.role,
            content: m.content
          }));

        try {
          const res = await fetch(`${API_BASE_URL}/api/chatbot/ask-stream`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              message: cleanText,
              history: historyPayload,
              enableWebSearch: true
            })
          });

          if (!res.ok) {
            throw new Error(`HTTP error ${res.status}`);
          }

          if (!res.body) {
            throw new Error("Không nhận được luồng dữ liệu (ReadableStream)");
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data: ")) continue;

              const jsonStr = trimmed.substring(6).trim();
              if (!jsonStr) continue;

              try {
                const chunk = JSON.parse(jsonStr);

                if (chunk.type === "meta") {
                  set((state) => ({
                    messages: state.messages.map((m) =>
                      m.id === botMsgId
                        ? {
                            ...m,
                            sources: chunk.sources || m.sources,
                            recommendedProducts: chunk.recommendedProducts || m.recommendedProducts,
                            usedInternalKnowledge: chunk.usedInternalKnowledge ?? m.usedInternalKnowledge
                          }
                        : m
                    )
                  }));
                } else if (chunk.type === "chunk" && chunk.text) {
                  set((state) => ({
                    messages: state.messages.map((m) =>
                      m.id === botMsgId
                        ? { ...m, content: m.content + chunk.text }
                        : m
                    )
                  }));
                } else if (chunk.type === "done") {
                  set((state) => ({
                    messages: state.messages.map((m) =>
                      m.id === botMsgId
                        ? {
                            ...m,
                            isStreaming: false,
                            sources: chunk.sources || m.sources,
                            recommendedProducts: chunk.recommendedProducts || m.recommendedProducts,
                            suggestedFollowUps: chunk.suggestedFollowUps || m.suggestedFollowUps,
                            usedInternalKnowledge: chunk.usedInternalKnowledge ?? m.usedInternalKnowledge,
                            usedGoogleSearch: chunk.usedGoogleSearch ?? m.usedGoogleSearch
                          }
                        : m
                    ),
                    isLoading: false,
                    unreadCount: state.isOpen ? 0 : state.unreadCount + 1
                  }));
                }
              } catch (parseErr) {
                // Ignore incomplete chunk
              }
            }
          }

          // Kết thúc luồng an toàn
          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === botMsgId ? { ...m, isStreaming: false } : m
            ),
            isLoading: false
          }));
        } catch (error: any) {
          console.error("ChatBot streaming error:", error);

          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    content:
                      m.content ||
                      "Rất tiếc, đã có lỗi kết nối đến máy chủ AI. Vui lòng kiểm tra lại mạng hoặc thử lại.",
                    isStreaming: false,
                    suggestedFollowUps: [
                      "Thử lại câu hỏi vừa rồi",
                      "Hỏi thông tin khác về cây trồng"
                    ]
                  }
                : m
            ),
            isLoading: false
          }));
        }
      },

      clearHistory: () => {
        set({
          messages: [DEFAULT_WELCOME_MESSAGE]
        });
      },

      fetchQuickPrompts: async () => {
        try {
          const res = await axios.get<QuickPrompt[]>(`${API_BASE_URL}/api/chatbot/quick-prompts`);
          if (Array.isArray(res.data) && res.data.length > 0) {
            set({ quickPrompts: res.data });
          }
        } catch (err) {
          // Keep default prompts
        }
      }
    }),
    {
      name: "gardeners_chatbot_storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        messages: state.messages.slice(-20) // Lưu tối đa 20 tin nhắn gần nhất
      })
    }
  )
);
