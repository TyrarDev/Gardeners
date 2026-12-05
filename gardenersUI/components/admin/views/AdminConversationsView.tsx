"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import {
  Bot,
  Clock,
  Globe,
  Loader2,
  MessageSquareText,
  Radio,
  RefreshCw,
  Search,
  Trash2,
  User,
} from "lucide-react";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { useAdminPermissions } from "@/lib/permissions";

interface AdminChatSessionItem {
  id: string;
  sessionToken: string;
  title: string;
  userId?: string | null;
  userName: string;
  userEmail?: string | null;
  ipAddress?: string | null;
  messageCount: number;
  lastMessage: string;
  createdAt: string;
  lastActivityAt: string;
}

interface AdminChatMessageItem {
  id: string;
  role: string;
  contents: string;
  createdAt: string;
}

interface AdminChatSessionDetail {
  id: string;
  sessionToken: string;
  title: string;
  userName: string;
  userEmail?: string | null;
  ipAddress?: string | null;
  createdAt: string;
  messages: AdminChatMessageItem[];
}

interface ChatRealtimeUpdate {
  session: AdminChatSessionItem;
  newMessages: AdminChatMessageItem[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";

function formatDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function AdminConversationsView() {
  const { can } = useAdminPermissions();
  const canManage = can("conversations.manage");
  const [sessions, setSessions] = useState<AdminChatSessionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [loadingList, setLoadingList] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminChatSessionDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const selectedIdRef = useRef<string | null>(null);
  selectedIdRef.current = selectedId;

  const fetchSessions = useCallback(async (search = keyword) => {
    setLoadingList(true);
    try {
      const res = await api.get("/api/admin/chatbot/sessions", {
        params: { keyword: search || undefined, page: 1, pageSize: 30 },
      });
      if (res.status >= 200 && res.status < 300 && res.data) {
        const items: AdminChatSessionItem[] = Array.isArray(res.data.items)
          ? res.data.items
          : [];
        setSessions(items);
        setTotal(typeof res.data.total === "number" ? res.data.total : items.length);
        setSelectedId((prev) =>
          prev && items.some((x) => x.id === prev) ? prev : items[0]?.id ?? null
        );
      } else {
        showApiErrorModal(res.status, res.data, "GET /api/admin/chatbot/sessions");
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể tải danh sách phiên hội thoại.");
    } finally {
      setLoadingList(false);
    }
  }, [keyword]);

  useEffect(() => {
    fetchSessions("");
  }, []);

  // Kết nối SignalR để cập nhật hội thoại theo thời gian thực khi khách nhắn
  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/admin-chat`, {
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
        withCredentials: true,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.None)
      .build();

    connection.on("ConversationUpdated", (payload: ChatRealtimeUpdate) => {
      if (!payload?.session) return;

      setSessions((prev) => {
        const exists = prev.some((s) => s.id === payload.session.id);
        if (!exists) setTotal((t) => t + 1);
        const filtered = prev.filter((s) => s.id !== payload.session.id);
        return [payload.session, ...filtered];
      });

      setSelectedId((prev) => prev ?? payload.session.id);

      if (selectedIdRef.current === payload.session.id && payload.newMessages?.length) {
        setDetail((prev) => {
          if (!prev || prev.id !== payload.session.id) return prev;
          const existingIds = new Set(prev.messages.map((m) => m.id));
          const additions = payload.newMessages.filter((m) => !existingIds.has(m.id));
          return {
            ...prev,
            ipAddress: payload.session.ipAddress ?? prev.ipAddress,
            userName: payload.session.userName ?? prev.userName,
            userEmail: payload.session.userEmail ?? prev.userEmail,
            messages: [...prev.messages, ...additions],
          };
        });
      }
    });

    connection.onreconnecting(() => setIsLive(false));
    connection.onreconnected(() => setIsLive(true));
    connection.onclose(() => setIsLive(false));

    connection
      .start()
      .then(() => setIsLive(true))
      .catch(() => setIsLive(false));

    return () => {
      connection.stop().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    api
      .get<AdminChatSessionDetail>(`/api/admin/chatbot/sessions/${selectedId}`)
      .then((res) => {
        if (cancelled) return;
        if (res.status >= 200 && res.status < 300 && res.data) {
          setDetail(res.data);
        } else {
          setDetail(null);
        }
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const handleDeleteSession = (session: AdminChatSessionItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const originalIndex = sessions.findIndex((s) => s.id === session.id);
    setSessions((prev) => prev.filter((s) => s.id !== session.id));
    setTotal((t) => Math.max(0, t - 1));
    if (selectedId === session.id) {
      const remaining = sessions.filter((s) => s.id !== session.id);
      setSelectedId(remaining[0]?.id ?? null);
    }

    const restore = () => {
      setSessions((prev) => {
        if (prev.some((s) => s.id === session.id)) return prev;
        const next = [...prev];
        const idx = originalIndex >= 0 && originalIndex <= next.length ? originalIndex : 0;
        next.splice(idx, 0, session);
        return next;
      });
      setTotal((t) => t + 1);
    };

    toast.undo({
      title: "Đã xóa phiên hội thoại",
      description: `"${session.title}" sẽ bị xóa vĩnh viễn sau 5 giây.`,
      durationMs: 5000,
      undoSuccessMessage: `Đã khôi phục phiên hội thoại "${session.title}".`,
      onUndo: restore,
      onCommit: async () => {
        try {
          const res = await api.delete(`/api/admin/chatbot/sessions/${session.id}`);
          if (res.status < 200 || res.status >= 300) {
            restore();
            showApiErrorModal(res.status, res.data, `DELETE /api/admin/chatbot/sessions/${session.id}`);
          }
        } catch {
          restore();
          toast.error("Lỗi mạng", "Không thể xóa phiên hội thoại trên máy chủ.");
        }
      },
    });
  };

  const totalMessages = sessions.reduce((sum, s) => sum + (s.messageCount || 0), 0);
  const memberSessions = sessions.filter((s) => Boolean(s.userId)).length;

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* Summary Cards */}
      <AdminStatCards
        items={[
          {
            label: "Tổng phiên hội thoại",
            value: total,
            badgeText: "Phiên chat",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Tổng lượt tin nhắn",
            value: totalMessages,
            badgeText: "Tin nhắn",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Khách đã đăng nhập",
            value: memberSessions,
            badgeText: "Thành viên",
            badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
          },
          {
            label: "Kết nối Realtime",
            value: isLive ? "Trực tuyến" : "Đang chờ",
            badgeText: "SignalR",
            badgeClassName: isLive
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-emerald-600" />
            <span>Theo dõi hội thoại Chatbot AI</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {total} phiên
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                isLive
                  ? "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                  : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
              }`}
            >
              <Radio className={`w-3 h-3 ${isLive ? "animate-pulse" : ""}`} />
              {isLive ? "Realtime" : "Ngoại tuyến"}
            </span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Giám sát câu hỏi của khách hàng, mức độ đáp ứng của tài liệu tri thức và phản hồi của trợ lý AI.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchSessions(keyword);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm tên, email hoặc nội dung..."
              className="pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40 w-56 sm:w-64"
            />
          </div>
          <button
            type="button"
            onClick={() => fetchSessions(keyword)}
            disabled={loadingList}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingList ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
        </form>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Session List */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[68vh]">
          <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 text-xs font-bold uppercase tracking-wider text-zinc-500">
            Danh sách phiên trò chuyện
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {loadingList ? (
              <div className="p-8 text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Đang tải phiên hội thoại...</span>
              </div>
            ) : sessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500">
                Chưa có phiên hội thoại nào được ghi nhận.
              </div>
            ) : (
              sessions.map((s) => {
                const active = s.id === selectedId;
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`p-3.5 cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                      active
                        ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-l-4 border-l-emerald-600"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {s.userName}
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                          {s.messageCount} tin
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 truncate mt-0.5">
                        {s.title}
                      </p>
                      {s.lastMessage && (
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                          {s.lastMessage}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-1 flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatDateTime(s.lastActivityAt)}</span>
                        </span>
                        {s.ipAddress && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-mono">
                            <Globe className="w-2.5 h-2.5" />
                            <span>{s.ipAddress}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {canManage && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSession(s, e)}
                        title="Xóa phiên hội thoại"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Conversation Detail */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[68vh]">
          <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Nội dung hội thoại chi tiết
              </p>
              {detail && (
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>
                    <span className="font-semibold">{detail.userName}</span>
                    {detail.userEmail ? ` (${detail.userEmail})` : ""}
                  </span>
                  {detail.ipAddress && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-300">
                      <Globe className="w-3 h-3 text-emerald-600" />
                      IP: {detail.ipAddress}
                    </span>
                  )}
                  <span>
                    Token:{" "}
                    <code className="text-[11px] text-emerald-600 dark:text-emerald-400">
                      {detail.sessionToken.slice(0, 14)}...
                    </code>
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-50/50 dark:bg-zinc-950/40">
            {loadingDetail ? (
              <div className="p-10 text-center text-xs text-zinc-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Đang tải nội dung hội thoại...</span>
              </div>
            ) : !detail ? (
              <div className="p-10 text-center text-xs text-zinc-500">
                Chọn một phiên trò chuyện bên trái để xem chi tiết tin nhắn.
              </div>
            ) : detail.messages.length === 0 ? (
              <div className="p-10 text-center text-xs text-zinc-500">
                Phiên này chưa có tin nhắn nào.
              </div>
            ) : (
              detail.messages.map((m) => {
                const isUser = m.role === "user";
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                        isUser
                          ? "bg-emerald-600 text-white rounded-br-xs"
                          : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-bl-xs"
                      }`}
                    >
                      <div>{m.contents}</div>
                      <div
                        className={`text-[10px] mt-1 ${
                          isUser ? "text-emerald-100" : "text-zinc-400"
                        }`}
                      >
                        {formatDateTime(m.createdAt)}
                      </div>
                    </div>
                    {isUser && (
                      <div className="w-7 h-7 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

