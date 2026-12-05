import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import axios from "axios";
import { ChatMessage, ChatBotResponse, QuickPrompt } from "@/types/chatbot";
import { uploadToCloudinary } from "@/lib/cloudinary";

export interface ChatImageAttachment {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";

const createSessionToken = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

interface ChatBotState {
  isOpen: boolean;
  isExpanded: boolean;
  isLoading: boolean;
  enableWebSearch: boolean;
  sessionToken: string;
  messages: ChatMessage[];
  quickPrompts: QuickPrompt[];
  unreadCount: number;

  // Actions
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  toggleExpand: () => void;
  toggleWebSearch: () => void;
  sendMessage: (text: string, image?: ChatImageAttachment | null) => Promise<void>;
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
      enableWebSearch: true,
      sessionToken: createSessionToken(),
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
      toggleWebSearch: () => set((state) => ({ enableWebSearch: !state.enableWebSearch })),

      sendMessage: async (text: string, image?: ChatImageAttachment | null) => {
        const cleanText = text.trim();
        if ((!cleanText && !image) || get().isLoading) return;

        let cloudUrl: string | undefined = image?.previewUrl;
        if (image?.base64) {
          try {
            const up = await uploadToCloudinary(image.base64, "gardeners/plant-doctor");
            if (up.success && up.url) cloudUrl = up.url;
          } catch {
            // giữ previewUrl nếu không upload được
          }
        }

        const displayContent =
          cleanText || "🩺 Nhờ bác sĩ AI chẩn đoán tình trạng cây qua ảnh đính kèm.";

        const userMsg: ChatMessage = {
          id: "msg-" + Date.now(),
          role: "user",
          content: displayContent,
          imageUrl: cloudUrl,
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

        let typingTimer: ReturnType<typeof setInterval> | null = null;

        try {
          const res = await fetch(`${API_BASE_URL}/api/chatbot/ask-stream`, {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              message: cleanText,
              sessionToken: get().sessionToken,
              imageBase64: image?.base64 || null,
              imageMimeType: image?.mimeType || null,
              imageUrl: cloudUrl || null,
              history: historyPayload,
              enableWebSearch: get().enableWebSearch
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

          // Typewriter Queue: Đảm bảo hiệu ứng nhả từng chữ mượt mà
          let displayedContent = "";
          let textQueue = "";
          let isStreamDone = false;
          let doneChunk: any = null;

          const finishTypingPromise = new Promise<void>((resolve) => {
            typingTimer = setInterval(() => {
              if (textQueue.length > 0) {
                // Nhả từng chữ / ký tự thích ứng với độ dài hàng đợi
                const step = textQueue.length > 150 ? 5 : textQueue.length > 60 ? 3 : 2;
                const nextChars = textQueue.slice(0, step);
                textQueue = textQueue.slice(step);
                displayedContent += nextChars;

                set((state) => ({
                  messages: state.messages.map((m) =>
                    m.id === botMsgId ? { ...m, content: displayedContent } : m
                  )
                }));
              } else if (isStreamDone) {
                if (typingTimer) clearInterval(typingTimer);
                resolve();
              }
            }, 18);
          });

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
                  // Đưa vào hàng đợi nhả chữ
                  textQueue += chunk.text;
                } else if (chunk.type === "done") {
                  isStreamDone = true;
                  doneChunk = chunk;
                }
              } catch (parseErr) {
                // Ignore incomplete chunk
              }
            }
          }

          // Đợi hàng đợi nhả chữ hoàn tất
          isStreamDone = true;
          await finishTypingPromise;

          // Kết thúc luồng và hiển thị các gợi ý & nguồn tham khảo
          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === botMsgId
                ? {
                    ...m,
                    content: displayedContent,
                    isStreaming: false,
                    sources: doneChunk?.sources || m.sources,
                    recommendedProducts: doneChunk?.recommendedProducts || m.recommendedProducts,
                    suggestedFollowUps: doneChunk?.suggestedFollowUps || m.suggestedFollowUps,
                    usedInternalKnowledge: doneChunk?.usedInternalKnowledge ?? m.usedInternalKnowledge,
                    usedGoogleSearch: doneChunk?.usedGoogleSearch ?? m.usedGoogleSearch
                  }
                : m
            ),
            isLoading: false,
            unreadCount: state.isOpen ? 0 : state.unreadCount + 1
          }));
        } catch (error: any) {
          if (typingTimer) clearInterval(typingTimer);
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
          sessionToken: createSessionToken(),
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
        messages: state.messages.slice(-20), // Lưu tối đa 20 tin nhắn gần nhất
        enableWebSearch: state.enableWebSearch,
        sessionToken: state.sessionToken
      })
    }
  )
);
