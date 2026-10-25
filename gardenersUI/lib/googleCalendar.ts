"use client";

import { openOAuthPopup } from "./oauth";
import { toast } from "@/components/ui/Toast";

export interface GoogleCalendarEventInput {
  summary: string;
  description: string;
  location?: string;
  startDateTime: string; // ISO format e.g. 2026-10-15T08:00:00+07:00
  endDateTime: string;
}

export function getGoogleAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("google_access_token");
}

export function setGoogleAccessToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("google_access_token", token);
}

export function clearGoogleAccessToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("google_access_token");
}

/**
 * Mở cửa sổ popup Google OAuth xin quyền Google Calendar
 */
export function requestGoogleCalendarAccess(): Promise<string> {
  return new Promise((resolve, reject) => {
    openOAuthPopup({
      provider: "google",
      scope: "openid email profile https://www.googleapis.com/auth/calendar.events",
      onSuccess: (data) => {
        if (data.token) {
          setGoogleAccessToken(data.token);
          resolve(data.token);
        } else {
          reject(new Error("Không nhận được mã xác thực token từ Google."));
        }
      },
      onError: (err) => reject(new Error(err)),
      onCancel: () => reject(new Error("Bạn đã hủy cấp quyền kết nối Google Calendar.")),
    });
  });
}

/**
 * Lấy token hiện tại, nếu chưa có hoặc hết hạn thì tự động mở popup xin cấp quyền
 */
export async function ensureGoogleCalendarToken(): Promise<string> {
  let token = getGoogleAccessToken();
  if (!token) {
    toast.info(
      "Kết nối Google Calendar",
      "Đang mở cửa sổ ủy quyền truy cập lịch Google của bạn..."
    );
    token = await requestGoogleCalendarAccess();
  }
  return token;
}

/**
 * Gọi REST API chính thức của Google Calendar để tạo 1 sự kiện trực tiếp
 */
export async function createGoogleCalendarEvent(
  eventInput: GoogleCalendarEventInput,
  overrideToken?: string
): Promise<{ success: boolean; eventId?: string; htmlLink?: string; error?: string }> {
  let token = overrideToken || (await ensureGoogleCalendarToken());

  const eventBody = {
    summary: eventInput.summary,
    description: eventInput.description,
    location: eventInput.location || "Khu vườn Gardeners",
    start: {
      dateTime: eventInput.startDateTime,
      timeZone: "Asia/Ho_Chi_Minh",
    },
    end: {
      dateTime: eventInput.endDateTime,
      timeZone: "Asia/Ho_Chi_Minh",
    },
    reminders: {
      useDefault: false,
      overrides: [
        { method: "popup", minutes: 15 },
        { method: "email", minutes: 60 },
      ],
    },
  };

  try {
    let res = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventBody),
      }
    );

    // Nếu token hết hạn (401), xóa token cũ và yêu cầu cấp lại 1 lần
    if (res.status === 401) {
      clearGoogleAccessToken();
      token = await requestGoogleCalendarAccess();
      res = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(eventBody),
        }
      );
    }

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      return {
        success: false,
        error:
          errJson.error?.message ||
          "Không thể tạo sự kiện trên Google Calendar.",
      };
    }

    const data = await res.json();
    return {
      success: true,
      eventId: data.id,
      htmlLink: data.htmlLink,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Lỗi kết nối tới Google Calendar API.",
    };
  }
}
