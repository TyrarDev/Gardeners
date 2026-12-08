"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sprout,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  Droplets,
  Sun,
  Sparkles,
  ChevronRight,
  Share2,
  CalendarCheck2,
  AlertCircle,
  X,
  Layers,
  Leaf,
  Info,
  Download,
  BookOpen,
  Sliders,
  Wand2,
  Check,
  HelpCircle,
  Loader2,
  CalendarPlus,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import KeysetPagination from "@/components/ui/KeysetPagination";
import Select from "@/components/ui/Select";
import {
  createGoogleCalendarEvent,
  ensureGoogleCalendarToken,
  setGoogleAccessToken,
} from "@/lib/googleCalendar";
import { useAuthStore } from "@/stores/useAuthStore";
import { useGetLoginMethods, useLinkSocial } from "@/hooks/useLoginMethodsQuery";
import { openOAuthPopup } from "@/lib/oauth";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import WeatherSeasonalAdvisor from "@/components/garden/WeatherSeasonalAdvisor";
import type { SeasonalSeedRecommendation } from "@/lib/weatherAdvisor";

export interface PlantingCrop {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  sownDate: string; // YYYY-MM-DD
  sproutDays: number; // Ngày nảy mầm
  transplantDays: number; // Ngày ra lá thật / sang chậu
  fertilizeDays: number; // Ngày bón phân đợt 1
  harvestDays: number; // Ngày thu hoạch dự kiến
  sunlight: string;
  watering: string;
  notes: string;
}

// DANH MỤC HẠT GIỐNG CHUẨN KHOA HỌC DÀNH CHO NGƯỜI MỚI (TÍNH TOÁN THEO QUY CHUẨN NÔNG HỌC NHIỆT ĐỚI)
const PRESET_PLANTS: Omit<PlantingCrop, "id" | "sownDate">[] = [
  {
    name: "Cà chua bi Cherry F1",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80",
    sproutDays: 5,
    transplantDays: 18,
    fertilizeDays: 32,
    harvestDays: 70,
    sunlight: "Nắng trực tiếp 6h+/ngày",
    watering: "Tưới ẩm nhẹ 1-2 lần/ngày",
    notes: "Sau khi nảy mầm, đưa khay ra nắng sáng sớm để cây con không bị vống thân.",
  },
  {
    name: "Xà lách xoăn Lollo Bionda",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400&auto=format&fit=crop&q=80",
    sproutDays: 3,
    transplantDays: 12,
    fertilizeDays: 20,
    harvestDays: 35,
    sunlight: "Nắng dịu bán phần 4-5h",
    watering: "Phun sương giữ ẩm đất mát",
    notes: "Rau ưa mát, tránh để dưới nắng gắt trưa hè dễ bị đắng lá.",
  },
  {
    name: "Dưa leo Baby F1 nhiệt đới",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&auto=format&fit=crop&q=80",
    sproutDays: 4,
    transplantDays: 14,
    fertilizeDays: 25,
    harvestDays: 45,
    sunlight: "Nắng trực tiếp 6-7h",
    watering: "Tưới đẫm gốc buổi sáng",
    notes: "Cần cắm cọc hoặc giàn lưới leo khi cây bắt đầu ra tua cuốn ở ngày thứ 14.",
  },
  {
    name: "Rau muống lá tre siêu mầm",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80",
    sproutDays: 2,
    transplantDays: 8,
    fertilizeDays: 15,
    harvestDays: 25,
    sunlight: "Nắng trực tiếp 5-6h",
    watering: "Độ ẩm cao, tưới 2 lần/ngày",
    notes: "Rất dễ trồng cho người mới. Có thể thu hoạch cắt ngọn để cây tiếp tục đâm nhánh lứa sau.",
  },
  {
    name: "Dâu tây Hana Nhật Bản",
    category: "Cây ăn trái",
    imageUrl:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&auto=format&fit=crop&q=80",
    sproutDays: 8,
    transplantDays: 25,
    fertilizeDays: 45,
    harvestDays: 85,
    sunlight: "Nắng sớm dịu nhẹ 5h",
    watering: "Tưới vào gốc, tránh đọng hoa",
    notes: "Khi ra hoa cần bón thêm Kali hữu cơ để quả đỏ mọng và ngọt đậm.",
  },
  {
    name: "Ớt chuông ngọt Sweet Pepper",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&auto=format&fit=crop&q=80",
    sproutDays: 6,
    transplantDays: 20,
    fertilizeDays: 38,
    harvestDays: 75,
    sunlight: "Nắng trực tiếp 6h",
    watering: "Giữ ẩm đều, thoát nước tốt",
    notes: "Cần giàn đỡ khi cây đậu nhiều quả lớn để tránh gãy cành.",
  },
  {
    name: "Cải ngọt F1 thân mập",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&auto=format&fit=crop&q=80",
    sproutDays: 3,
    transplantDays: 10,
    fertilizeDays: 18,
    harvestDays: 30,
    sunlight: "Nắng trực tiếp 4-6h",
    watering: "Tưới sáng và chiều mát",
    notes: "Cần che lưới chắn côn trùng vào tuần thứ 2 để tránh sâu tơ hại lá non.",
  },
  {
    name: "Húng quế Tây Sweet Basil",
    category: "Gia vị & Thảo mộc",
    imageUrl:
      "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=400&auto=format&fit=crop&q=80",
    sproutDays: 4,
    transplantDays: 16,
    fertilizeDays: 28,
    harvestDays: 40,
    sunlight: "Nắng 5-6h/ngày",
    watering: "Tưới ẩm vừa phải",
    notes: "Ngắt ngọn hoa thường xuyên để cây đâm nhiều nhánh lá thơm ngát.",
  },
  {
    name: "Hoa hồng leo Pháp Red Eden",
    category: "Cây hoa",
    imageUrl:
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&auto=format&fit=crop&q=80",
    sproutDays: 14,
    transplantDays: 30,
    fertilizeDays: 50,
    harvestDays: 90,
    sunlight: "Nắng gắt trực tiếp 6-8h",
    watering: "Tưới đẫm buổi sáng 1 lần",
    notes: "Cắt tỉa cành tăm và ngắt nụ tàn để kích thích chồi mới đơm bông to.",
  },
];

// DỮ LIỆU BAN ĐẦU CỦA NGƯỜI DÙNG (5 CÂY MẪU ĐỂ PHÂN TRANG KEYSET)
const INITIAL_CROPS: PlantingCrop[] = [
  {
    id: "crop-1",
    name: "Cà chua bi Cherry F1",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80",
    sownDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 4 ngày trước
    sproutDays: 5,
    transplantDays: 18,
    fertilizeDays: 32,
    harvestDays: 70,
    sunlight: "Nắng trực tiếp 6h+/ngày",
    watering: "Tưới ẩm nhẹ 1-2 lần/ngày",
    notes: "Sau khi nảy mầm, đưa khay ra nắng sáng sớm để cây con không bị vống thân.",
  },
  {
    id: "crop-2",
    name: "Xà lách xoăn Lollo Bionda",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400&auto=format&fit=crop&q=80",
    sownDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 15 ngày trước
    sproutDays: 3,
    transplantDays: 12,
    fertilizeDays: 20,
    harvestDays: 35,
    sunlight: "Nắng dịu bán phần 4-5h",
    watering: "Phun sương giữ ẩm đất mát",
    notes: "Rau ưa mát, tránh để dưới nắng gắt trưa hè dễ bị đắng lá.",
  },
  {
    id: "crop-3",
    name: "Dưa leo Baby F1 nhiệt đới",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&auto=format&fit=crop&q=80",
    sownDate: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 22 ngày trước
    sproutDays: 4,
    transplantDays: 14,
    fertilizeDays: 25,
    harvestDays: 45,
    sunlight: "Nắng trực tiếp 6-7h",
    watering: "Tưới đẫm gốc buổi sáng",
    notes: "Cần cắm cọc hoặc giàn lưới leo khi cây bắt đầu ra tua cuốn ở ngày thứ 14.",
  },
  {
    id: "crop-4",
    name: "Dâu tây Hana Nhật Bản",
    category: "Cây ăn trái",
    imageUrl:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&auto=format&fit=crop&q=80",
    sownDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 35 ngày trước
    sproutDays: 8,
    transplantDays: 25,
    fertilizeDays: 45,
    harvestDays: 85,
    sunlight: "Nắng sớm dịu nhẹ 5h",
    watering: "Tưới vào gốc, tránh đọng hoa",
    notes: "Khi ra hoa cần bón thêm Kali hữu cơ để quả đỏ mọng và ngọt đậm.",
  },
  {
    id: "crop-5",
    name: "Ớt chuông ngọt Sweet Pepper",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&auto=format&fit=crop&q=80",
    sownDate: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 42 ngày trước
    sproutDays: 6,
    transplantDays: 20,
    fertilizeDays: 38,
    harvestDays: 75,
    sunlight: "Nắng trực tiếp 6h",
    watering: "Giữ ẩm đều, thoát nước tốt",
    notes: "Cần giàn đỡ khi cây đậu nhiều quả lớn để tránh gãy cành.",
  },
];

export default function GardenSpaceTab() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();
  const { data: loginMethods, refetch: refetchLoginMethods } = useGetLoginMethods();
  const linkMutation = useLinkSocial();

  const isGoogleLinked = Boolean(loginMethods?.google?.isLinked);
  const [isGoogleLinkModalOpen, setIsGoogleLinkModalOpen] = useState(false);
  const [isLinkingGoogle, setIsLinkingGoogle] = useState(false);
  const [pendingSyncAction, setPendingSyncAction] = useState<(() => void) | null>(null);

  // Kiểm tra tài khoản đã liên kết Google trước khi cho phép thêm vào Google Calendar
  const ensureGoogleLinked = (actionCallback?: () => void): boolean => {
    if (!isAuthenticated || !isGoogleLinked) {
      setPendingSyncAction(actionCallback ? () => actionCallback : null);
      setIsGoogleLinkModalOpen(true);
      return false;
    }
    return true;
  };

  // Mở popup liên kết tài khoản Google
  const handleLinkGoogle = async () => {
    if (!isAuthenticated) {
      setIsGoogleLinkModalOpen(false);
      router.push("/auth?tab=login");
      return;
    }

    setIsLinkingGoogle(true);
    openOAuthPopup({
      provider: "google",
      scope: "openid email profile https://www.googleapis.com/auth/calendar.events",
      onSuccess: async (payload) => {
        try {
          await linkMutation.mutateAsync({
            provider: "google",
            email: payload.email,
            name: payload.fullName,
            token: payload.token,
          });
          if (payload.token) {
            setGoogleAccessToken(payload.token);
          }
          await queryClient.invalidateQueries({ queryKey: ["login-methods"] });
          await refetchLoginMethods();
          setIsGoogleLinkModalOpen(false);
          toast.success(
            "Đã liên kết tài khoản Google!",
            "Tài khoản của bạn đã được liên kết thành công. Bây giờ bạn có thể thêm lịch vào Google Calendar."
          );
          if (pendingSyncAction) {
            const act = pendingSyncAction;
            setPendingSyncAction(null);
            act();
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Liên kết thất bại";
          toast.error("Lỗi liên kết", msg);
        } finally {
          setIsLinkingGoogle(false);
        }
      },
      onCancel: () => {
        setIsLinkingGoogle(false);
        toast.info("Đã hủy", "Bạn đã đóng cửa sổ liên kết Google.");
      },
      onError: (err) => {
        setIsLinkingGoogle(false);
        toast.error("Lỗi liên kết", err);
      },
    });
  };

  const [crops, setCrops] = useState<PlantingCrop[]>(INITIAL_CROPS);
  const [cropsHydratedForUser, setCropsHydratedForUser] = useState<string>("");

  // Khôi phục danh sách cây trồng riêng theo từng tài khoản người dùng đang đăng nhập
  useEffect(() => {
    if (!user?.id) {
      setCropsHydratedForUser("");
      return;
    }
    try {
      const saved = localStorage.getItem(`gardeners_user_crops_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCrops(parsed);
        }
      } else {
        setCrops(INITIAL_CROPS);
      }
    } catch {
      setCrops(INITIAL_CROPS);
    }
    setCropsHydratedForUser(user.id);
  }, [user?.id]);

  // Lưu thay đổi khu vườn riêng theo tài khoản người dùng
  useEffect(() => {
    if (!user?.id || cropsHydratedForUser !== user.id) return;
    try {
      localStorage.setItem(`gardeners_user_crops_${user.id}`, JSON.stringify(crops));
      window.dispatchEvent(
        new CustomEvent("gardeners:user-crops-changed", {
          detail: { userId: user.id, cropNames: crops.map((c) => c.name) },
        })
      );
    } catch {}
  }, [crops, user?.id, cropsHydratedForUser]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
  const [selectedCropSync, setSelectedCropSync] = useState<PlantingCrop | null>(null);
  const [isSyncingApi, setIsSyncingApi] = useState(false);
  const [syncingMilestoneKey, setSyncingMilestoneKey] = useState<string | null>(null);
  const [syncedMilestoneKeys, setSyncedMilestoneKeys] = useState<Set<string>>(() => new Set());

  // Phân trang Keyset cho khu vườn
  const [pageSize, setPageSize] = useState<number>(2);
  const [currentCursor, setCurrentCursor] = useState<string | null>(null);
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([null]);

  // Tab mode trong Add Modal: "auto" (Dành cho người mới) | "custom" (Tự nhập & Tự tính)
  const [addMode, setAddMode] = useState<"auto" | "custom">("auto");

  // Form state - Chế độ Tự động
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [presetCategoryFilter, setPresetCategoryFilter] = useState("Tất cả");

  // Form state - Chung & Ngày gieo
  const [sownDateInput, setSownDateInput] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [customName, setCustomName] = useState("");
  const [customNotes, setCustomNotes] = useState("");

  // Form state - Chế độ Tự nhập (Custom mode)
  const [customCategory, setCustomCategory] = useState("Rau ăn lá");
  const [customSproutDays, setCustomSproutDays] = useState(5);
  const [customTransplantDays, setCustomTransplantDays] = useState(15);
  const [customFertilizeDays, setCustomFertilizeDays] = useState(28);
  const [customHarvestDays, setCustomHarvestDays] = useState(60);
  const [customSunlight, setCustomSunlight] = useState("Nắng trực tiếp 5-6h");
  const [customWatering, setCustomWatering] = useState("Tưới 1-2 lần/ngày");
  const [customImageUrl, setCustomImageUrl] = useState("");

  // Thuật toán Keyset Slicing: Sắp xếp theo ngày gieo mới nhất -> cũ nhất
  const sortedCrops = [...crops].sort((a, b) => {
    const timeA = new Date(a.sownDate).getTime();
    const timeB = new Date(b.sownDate).getTime();
    if (timeA !== timeB) return timeB - timeA;
    return b.id.localeCompare(a.id);
  });

  // Tìm vị trí con trỏ (Keyset Cursor)
  let startIndex = 0;
  if (currentCursor) {
    try {
      const decoded = atob(currentCursor);
      const [, id] = decoded.split("_");
      const foundIdx = sortedCrops.findIndex((c) => c.id === id);
      if (foundIdx !== -1) {
        startIndex = foundIdx + 1;
      }
    } catch {
      startIndex = 0;
    }
  }

  const displayedCrops = sortedCrops.slice(startIndex, startIndex + pageSize);
  const hasNextPage = startIndex + pageSize < sortedCrops.length;
  const hasPreviousPage = cursorHistory.length > 1;

  // Con trỏ tiếp theo (Next Cursor)
  const nextCursor =
    hasNextPage && displayedCrops.length > 0
      ? btoa(
        `${new Date(displayedCrops[displayedCrops.length - 1].sownDate).getTime()}_${displayedCrops[displayedCrops.length - 1].id
        }`
      )
      : null;

  const handleNextPage = () => {
    if (hasNextPage && nextCursor) {
      setCursorHistory((prev) => [...prev, nextCursor]);
      setCurrentCursor(nextCursor);
    }
  };

  const handlePreviousPage = () => {
    if (hasPreviousPage) {
      const newHistory = [...cursorHistory];
      newHistory.pop(); // Bỏ trang hiện tại
      const prevTarget = newHistory[newHistory.length - 1] || null;
      setCursorHistory(newHistory);
      setCurrentCursor(prevTarget);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCursorHistory([null]);
    setCurrentCursor(null);
  };

  // Helper tính số ngày đã gieo
  const getDaysElapsed = (sownDateStr: string) => {
    const sown = new Date(sownDateStr).getTime();
    const now = new Date().getTime();
    const diff = Math.floor((now - sown) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  // Helper cộng ngày để tính ngày mục tiêu
  const getTargetDate = (sownDateStr: string, addDays: number) => {
    const date = new Date(sownDateStr);
    date.setDate(date.getDate() + addDays);
    return date;
  };

  // Format ngày thân thiện vi-VN
  const formatDateVN = (date: Date) => {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  // Helper tạo chi tiết lời khuyên cho từng mốc
  const getMilestoneDetails = (
    crop: PlantingCrop,
    milestoneType: "sprout" | "transplant" | "fertilize" | "harvest"
  ) => {
    let daysOffset = crop.sproutDays;
    let milestoneTitle = "Kiểm tra nảy mầm";
    let milestoneAdvice = `Kiểm tra xem hạt giống ${crop.name} đã nứt nanh và nhú mầm chưa. Cho cây làm quen với nắng sớm 2-3 tiếng và giữ ẩm đất bằng bình phun sương.`;

    if (milestoneType === "transplant") {
      daysOffset = crop.transplantDays;
      milestoneTitle = "Tỉa thưa & Sang chậu";
      milestoneAdvice = `Cây con ${crop.name} đã có 2-3 lá thật. Tiến hành tỉa bớt cây yếu và sang bầu/chậu lớn có trộn sẵn phân trùn quế hữu cơ.`;
    } else if (milestoneType === "fertilize") {
      daysOffset = crop.fertilizeDays;
      milestoneTitle = "Bón thúc đợt 1";
      milestoneAdvice = `Cây ${crop.name} đang trong giai đoạn phát triển sinh khối mạnh. Hòa loãng phân hữu cơ hoặc NPK tưới cách gốc 5-10cm.`;
    } else if (milestoneType === "harvest") {
      daysOffset = crop.harvestDays;
      milestoneTitle = "Thu hoạch dự kiến";
      milestoneAdvice = `Đến ngày thu hoạch thành quả làm vườn của bạn! Thu hái vào buổi sáng sớm hoặc chiều mát để nông sản ${crop.name} tươi ngon nhất.`;
    }

    return { daysOffset, milestoneTitle, milestoneAdvice };
  };

  // 1. Mở sự kiện đơn lẻ trên Google Calendar
  const openGoogleCalendarEvent = (
    crop: PlantingCrop,
    milestoneType: "sprout" | "transplant" | "fertilize" | "harvest"
  ) => {
    if (!ensureGoogleLinked(() => openGoogleCalendarEvent(crop, milestoneType))) {
      return;
    }
    const { daysOffset, milestoneTitle, milestoneAdvice } = getMilestoneDetails(
      crop,
      milestoneType
    );
    const eventDate = getTargetDate(crop.sownDate, daysOffset);

    // Set giờ nhắc: 08:00 sáng đến 08:45 sáng
    eventDate.setHours(8, 0, 0, 0);
    const startStr = eventDate.toISOString().replace(/-|:|\.\d\d\d/g, "");
    const endDate = new Date(eventDate.getTime() + 45 * 60 * 1000);
    const endStr = endDate.toISOString().replace(/-|:|\.\d\d\d/g, "");

    const eventTitle = `🌱 [Gardeners] ${milestoneTitle}: ${crop.name}`;
    const eventDetails = `Cây trồng: ${crop.name} (${crop.category})\nNgày bắt đầu gieo: ${formatDateVN(
      new Date(crop.sownDate)
    )}\n\n📋 Hướng dẫn chăm sóc hôm nay:\n${milestoneAdvice}\n\nLưu ý: ${crop.notes}\nYêu cầu ánh sáng: ${crop.sunlight
      }\nChế độ tưới: ${crop.watering}\n\nTheo dõi tại: Gardeners Eco System (https://gardeners.vn)`;

    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      eventTitle
    )}&dates=${startStr}/${endStr}&details=${encodeURIComponent(
      eventDetails
    )}&location=${encodeURIComponent("Khu vườn Gardeners")}`;

    window.open(googleCalendarUrl, "_blank");
    toast.success("Google Calendar", `Đang mở lịch hẹn: ${milestoneTitle}`);
  };

  // 2. TÍNH NĂNG ĐỒNG BỘ TẤT CẢ: Tải file .ICS chứa đủ 4 mốc (hỗ trợ nhập 1 chạm vào Google Calendar / Apple Calendar / Outlook)
  const syncAllMilestonesIcs = (crop: PlantingCrop) => {
    const milestones: ("sprout" | "transplant" | "fertilize" | "harvest")[] = [
      "sprout",
      "transplant",
      "fertilize",
      "harvest",
    ];

    const nowStamp =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Gardeners VN//Smart Garden Care//VI",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:Lịch gieo trồng Gardeners - ${crop.name}`,
    ];

    milestones.forEach((mType, idx) => {
      const { daysOffset, milestoneTitle, milestoneAdvice } = getMilestoneDetails(
        crop,
        mType
      );
      const targetDate = getTargetDate(crop.sownDate, daysOffset);
      targetDate.setHours(8, 0, 0, 0);

      const startIso =
        targetDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const endDate = new Date(targetDate.getTime() + 45 * 60 * 1000);
      const endIso =
        endDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const uid = `crop-${crop.id}-${idx}-${Date.now()}@gardeners.vn`;

      const description = `🌱 [GARDENERS] ${milestoneTitle}: ${crop.name}\\n- Ngày bắt đầu gieo: ${formatDateVN(
        new Date(crop.sownDate)
      )}\\n- Lời khuyên kỹ thuật: ${milestoneAdvice}\\n- Nắng: ${crop.sunlight} | Tưới: ${crop.watering}\\n- Ghi chú: ${crop.notes}\\nTruy cập hệ thống: https://gardeners.vn`;

      icsLines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${startIso}`,
        `DTEND:${endIso}`,
        `SUMMARY:🌱 [Gardeners] ${milestoneTitle}: ${crop.name}`,
        `DESCRIPTION:${description}`,
        `LOCATION:Khu vườn của bạn`,
        "STATUS:CONFIRMED",
        "BEGIN:VALARM",
        "TRIGGER:-PT15M",
        "ACTION:DISPLAY",
        `DESCRIPTION:Nhắc nhở chăm sóc cây ${crop.name}`,
        "END:VALARM",
        "END:VEVENT"
      );
    });

    icsLines.push("END:VCALENDAR");

    try {
      const icsBlob = new Blob([icsLines.join("\r\n")], {
        type: "text/calendar;charset=utf-8",
      });
      const downloadUrl = URL.createObjectURL(icsBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      const safeName = crop.name.replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, "_");
      link.setAttribute("download", `Gardeners_LichGieo_${safeName}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      toast.success(
        "Đồng bộ tất cả thành công!",
        `Đã tạo gói lịch 4 mốc cho "${crop.name}". Nhấn mở tệp để nhập trọn gói vào Google / Apple Calendar.`
      );
    } catch {
      toast.error("Lỗi", "Không thể xuất tệp lịch .ics");
    }
  };

  // 3. Mở lần lượt cả 4 tab Google Calendar
  const openAllGoogleCalendarTabs = (crop: PlantingCrop) => {
    if (!ensureGoogleLinked(() => openAllGoogleCalendarTabs(crop))) {
      return;
    }
    const milestones: ("sprout" | "transplant" | "fertilize" | "harvest")[] = [
      "sprout",
      "transplant",
      "fertilize",
      "harvest",
    ];

    milestones.forEach((m, idx) => {
      setTimeout(() => {
        openGoogleCalendarEvent(crop, m);
      }, idx * 400);
    });

    toast.info(
      "Đang mở Google Calendar",
      `Đang mở 4 tab sự kiện tương ứng 4 mốc phát triển của "${crop.name}".`
    );
  };

  // 4. ĐỒNG BỘ 1 CHẠM THẲNG VÀO GOOGLE CALENDAR QUA GOOGLE CALENDAR API (KHÔNG CẦN MỞ TAB)
  const syncCropToGoogleCalendarDirectly = async (crop: PlantingCrop) => {
    if (!ensureGoogleLinked(() => syncCropToGoogleCalendarDirectly(crop))) {
      return;
    }
    setIsSyncingApi(true);
    try {
      const token = await ensureGoogleCalendarToken();
      const milestones: ("sprout" | "transplant" | "fertilize" | "harvest")[] = [
        "sprout",
        "transplant",
        "fertilize",
        "harvest",
      ];

      toast.info("Google Calendar API", `Đang tự động tạo 4 sự kiện cho "${crop.name}"...`);

      let count = 0;
      for (const mType of milestones) {
        const { daysOffset, milestoneTitle, milestoneAdvice } = getMilestoneDetails(
          crop,
          mType
        );
        const eventDate = getTargetDate(crop.sownDate, daysOffset);
        eventDate.setHours(8, 0, 0, 0);
        const endDate = new Date(eventDate.getTime() + 45 * 60 * 1000);

        const res = await createGoogleCalendarEvent(
          {
            summary: `🌱 [Gardeners] ${milestoneTitle}: ${crop.name}`,
            description: `Cây trồng: ${crop.name} (${crop.category})\nNgày bắt đầu gieo: ${formatDateVN(
              new Date(crop.sownDate)
            )}\n\n📋 Hướng dẫn chăm sóc hôm nay:\n${milestoneAdvice}\n\nLưu ý: ${crop.notes}\nYêu cầu ánh sáng: ${crop.sunlight}\nChế độ tưới: ${crop.watering}\n\nTheo dõi tại: Gardeners Eco System (https://gardeners.vn)`,
            location: "Khu vườn Gardeners",
            startDateTime: eventDate.toISOString(),
            endDateTime: endDate.toISOString(),
          },
          token
        );

        if (res.success) {
          count++;
          setSyncedMilestoneKeys((prev) => new Set(prev).add(`${crop.id}-${mType}`));
        }
      }

      if (count > 0) {
        toast.success(
          "Đồng bộ Google Calendar thành công!",
          `Đã tạo thành công ${count}/4 sự kiện cho "${crop.name}" vào Google Calendar của bạn.`
        );
      } else {
        toast.error("Đồng bộ thất bại", "Không thể tạo sự kiện qua Google Calendar API.");
      }
    } catch (err: any) {
      toast.error("Lỗi Google Calendar", err?.message || "Không thể đồng bộ lịch lúc này.");
    } finally {
      setIsSyncingApi(false);
      setSelectedCropSync(null);
    }
  };

  // 5. ĐỒNG BỘ NHANH 1 MỐC THỜI GIAN THẲNG VÀO GOOGLE CALENDAR (1 CHẠM QUA API)
  const syncSingleMilestoneToGoogleDirectly = async (
    crop: PlantingCrop,
    milestoneType: "sprout" | "transplant" | "fertilize" | "harvest"
  ) => {
    if (!ensureGoogleLinked(() => syncSingleMilestoneToGoogleDirectly(crop, milestoneType))) {
      return;
    }
    const milestoneKey = `${crop.id}-${milestoneType}`;
    setSyncingMilestoneKey(milestoneKey);
    try {
      const token = await ensureGoogleCalendarToken();
      const { daysOffset, milestoneTitle, milestoneAdvice } = getMilestoneDetails(
        crop,
        milestoneType
      );
      const eventDate = getTargetDate(crop.sownDate, daysOffset);
      eventDate.setHours(8, 0, 0, 0);
      const endDate = new Date(eventDate.getTime() + 45 * 60 * 1000);

      toast.info("Google Calendar API", `Đang đồng bộ mốc "${milestoneTitle}"...`);

      const res = await createGoogleCalendarEvent(
        {
          summary: `🌱 [Gardeners] ${milestoneTitle}: ${crop.name}`,
          description: `Cây trồng: ${crop.name} (${crop.category})\nNgày bắt đầu gieo: ${formatDateVN(
            new Date(crop.sownDate)
          )}\n\n📋 Hướng dẫn chăm sóc hôm nay:\n${milestoneAdvice}\n\nLưu ý: ${crop.notes}\nYêu cầu ánh sáng: ${crop.sunlight}\nChế độ tưới: ${crop.watering}\n\nTheo dõi tại: Gardeners Eco System (https://gardeners.vn)`,
          location: "Khu vườn Gardeners",
          startDateTime: eventDate.toISOString(),
          endDateTime: endDate.toISOString(),
        },
        token
      );

      if (res.success) {
        setSyncedMilestoneKeys((prev) => new Set(prev).add(milestoneKey));
        toast.success(
          "Đồng bộ nhanh thành công!",
          `Đã tạo sự kiện "${milestoneTitle}" cho ${crop.name} vào Google Calendar.`
        );
      } else {
        toast.error("Không thể tạo sự kiện", res.error || "Lỗi Google Calendar.");
      }
    } catch (err: any) {
      toast.error("Lỗi Google Calendar", err?.message || "Không thể đồng bộ mốc này.");
    } finally {
      setSyncingMilestoneKey(null);
    }
  };

  // Tải file .ICS cho toàn bộ cây trồng trong khu vườn (chỉ tải khi người dùng nhấn nút Tải)
  const handleDownloadAllGardenCropsIcs = () => {
    if (crops.length === 0) {
      toast.info("Chưa có cây trồng", "Hãy thêm đợt gieo hạt trước khi tải lịch.");
      return;
    }

    const nowStamp =
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Gardeners VN//Smart Garden Care All Crops//VI",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:Lịch gieo trồng Gardeners - Toàn bộ khu vườn",
    ];

    const milestones: ("sprout" | "transplant" | "fertilize" | "harvest")[] = [
      "sprout",
      "transplant",
      "fertilize",
      "harvest",
    ];

    crops.forEach((crop) => {
      milestones.forEach((mType, idx) => {
        const { daysOffset, milestoneTitle, milestoneAdvice } = getMilestoneDetails(
          crop,
          mType
        );
        const targetDate = getTargetDate(crop.sownDate, daysOffset);
        targetDate.setHours(8, 0, 0, 0);

        const startIso =
          targetDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        const endDate = new Date(targetDate.getTime() + 45 * 60 * 1000);
        const endIso =
          endDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        const uid = `crop-${crop.id}-${idx}-${Date.now()}@gardeners.vn`;

        const description = `🌱 [GARDENERS] ${milestoneTitle}: ${crop.name}\\n- Ngày bắt đầu gieo: ${formatDateVN(
          new Date(crop.sownDate)
        )}\\n- Lời khuyên kỹ thuật: ${milestoneAdvice}\\n- Nắng: ${crop.sunlight} | Tưới: ${crop.watering}\\n- Ghi chú: ${crop.notes}\\nTruy cập hệ thống: https://gardeners.vn`;

        icsLines.push(
          "BEGIN:VEVENT",
          `UID:${uid}`,
          `DTSTAMP:${nowStamp}`,
          `DTSTART:${startIso}`,
          `DTEND:${endIso}`,
          `SUMMARY:🌱 [Gardeners] ${milestoneTitle}: ${crop.name}`,
          `DESCRIPTION:${description}`,
          `LOCATION:Khu vườn của bạn`,
          "STATUS:CONFIRMED",
          "BEGIN:VALARM",
          "TRIGGER:-PT15M",
          "ACTION:DISPLAY",
          `DESCRIPTION:Nhắc nhở chăm sóc cây ${crop.name}`,
          "END:VALARM",
          "END:VEVENT"
        );
      });
    });

    icsLines.push("END:VCALENDAR");

    try {
      const icsBlob = new Blob([icsLines.join("\r\n")], {
        type: "text/calendar;charset=utf-8",
      });
      const downloadUrl = URL.createObjectURL(icsBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute(
        "download",
        `Gardeners_TatCaCayTrong_${crops.length}_cay.ics`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      toast.success(
        "Tải tệp lịch .ics thành công!",
        `Đã tạo gói lịch cho toàn bộ ${crops.length} cây (${crops.length * 4} sự kiện nhắc nhở).`
      );
    } catch {
      toast.error("Lỗi", "Không thể xuất tệp lịch .ics");
    }
  };

  // Đồng bộ toàn bộ cây trồng trong khu vườn trực tiếp lên Google Calendar (KHÔNG tải file)
  const handleSyncAllGardenCrops = async () => {
    if (crops.length === 0) {
      toast.info("Chưa có cây trồng", "Hãy thêm đợt gieo hạt trước khi đồng bộ.");
      return;
    }
    if (!ensureGoogleLinked(() => { void handleSyncAllGardenCrops(); })) {
      return;
    }
    setIsSyncingApi(true);
    try {
      const token = await ensureGoogleCalendarToken();
      const milestones: ("sprout" | "transplant" | "fertilize" | "harvest")[] = [
        "sprout",
        "transplant",
        "fertilize",
        "harvest",
      ];

      toast.info(
        "Google Calendar API",
        `Đang đồng bộ ${crops.length * 4} sự kiện cho ${crops.length} cây lên Google Calendar...`
      );

      let syncedCount = 0;
      const newKeys: string[] = [];

      for (const crop of crops) {
        for (const mType of milestones) {
          const { daysOffset, milestoneTitle, milestoneAdvice } = getMilestoneDetails(crop, mType);
          const eventDate = getTargetDate(crop.sownDate, daysOffset);
          eventDate.setHours(8, 0, 0, 0);
          const endDate = new Date(eventDate.getTime() + 45 * 60 * 1000);

          const res = await createGoogleCalendarEvent(
            {
              summary: `🌱 [Gardeners] ${milestoneTitle}: ${crop.name}`,
              description: `Cây trồng: ${crop.name} (${crop.category})\nNgày bắt đầu gieo: ${formatDateVN(
                new Date(crop.sownDate)
              )}\n\n📋 Hướng dẫn chăm sóc hôm nay:\n${milestoneAdvice}\n\nLưu ý: ${crop.notes}\nYêu cầu ánh sáng: ${crop.sunlight}\nChế độ tưới: ${crop.watering}\n\nTheo dõi tại: Gardeners Eco System (https://gardeners.vn)`,
              location: "Khu vườn Gardeners",
              startDateTime: eventDate.toISOString(),
              endDateTime: endDate.toISOString(),
            },
            token
          );

          if (res.success) {
            syncedCount++;
            newKeys.push(`${crop.id}-${mType}`);
          }
        }
      }

      if (newKeys.length > 0) {
        setSyncedMilestoneKeys((prev) => {
          const next = new Set(prev);
          newKeys.forEach((k) => next.add(k));
          return next;
        });
      }

      if (syncedCount > 0) {
        toast.success(
          "Đồng bộ Google Calendar thành công!",
          `Đã đồng bộ ${syncedCount}/${crops.length * 4} sự kiện của ${crops.length} cây lên Google Calendar.`
        );
      } else {
        toast.error("Đồng bộ thất bại", "Không thể tạo sự kiện qua Google Calendar API.");
      }
    } catch (err: any) {
      toast.error("Lỗi Google Calendar", err?.message || "Không thể đồng bộ lịch lúc này.");
    } finally {
      setIsSyncingApi(false);
    }
  };

  // Xử lý thêm cây mới (Hỗ trợ 2 chế độ Tự động tính toán & Tự nhập tùy chỉnh)
  const handleAddNewCrop = (e: React.FormEvent) => {
    e.preventDefault();

    let newCrop: PlantingCrop;

    if (addMode === "auto") {
      // Chế độ Tự động (Người mới)
      const preset = PRESET_PLANTS[selectedPresetIndex];
      newCrop = {
        id: "crop-" + Date.now(),
        name: customName.trim() || preset.name,
        category: preset.category,
        imageUrl: preset.imageUrl,
        sownDate: sownDateInput,
        sproutDays: preset.sproutDays,
        transplantDays: preset.transplantDays,
        fertilizeDays: preset.fertilizeDays,
        harvestDays: preset.harvestDays,
        sunlight: preset.sunlight,
        watering: preset.watering,
        notes: customNotes.trim() || preset.notes,
      };
    } else {
      // Chế độ Tự nhập & Tự tính (Chuyên gia / Custom)
      const fallbackImg =
        "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80";
      newCrop = {
        id: "crop-" + Date.now(),
        name: customName.trim() || "Cây trồng tùy chỉnh",
        category: customCategory,
        imageUrl: customImageUrl.trim() || fallbackImg,
        sownDate: sownDateInput,
        sproutDays: Math.max(1, Number(customSproutDays)),
        transplantDays: Math.max(
          Number(customSproutDays) + 1,
          Number(customTransplantDays)
        ),
        fertilizeDays: Math.max(
          Number(customTransplantDays) + 1,
          Number(customFertilizeDays)
        ),
        harvestDays: Math.max(
          Number(customFertilizeDays) + 1,
          Number(customHarvestDays)
        ),
        sunlight: customSunlight,
        watering: customWatering,
        notes: customNotes.trim() || "Chăm sóc theo chu kỳ đã thiết lập riêng.",
      };
    }

    setCrops([newCrop, ...crops]);
    setCurrentCursor(null);
    setCursorHistory([null]);
    setIsAddModalOpen(false);
    setCustomName("");
    setCustomNotes("");
    setCustomImageUrl("");
    toast.success(
      "Đã thêm vào khu vườn!",
      `Đã lên lịch gieo trồng cho "${newCrop.name}" vào ngày ${formatDateVN(
        new Date(sownDateInput)
      )}.`
    );
  };

  // Xóa cây (hỗ trợ hoàn tác trong 5 giây)
  const handleDeleteCrop = (id: string, name: string) => {
    const originalIndex = crops.findIndex((c) => c.id === id);
    const removedCrop = crops[originalIndex];
    if (!removedCrop) return;

    setCrops((prev) => prev.filter((c) => c.id !== id));
    setCurrentCursor(null);
    setCursorHistory([null]);

    toast.undo({
      title: "Đã xóa cây trồng",
      description: `"${name}" sẽ bị xóa khỏi nhật ký khu vườn sau 5 giây.`,
      durationMs: 5000,
      undoSuccessMessage: `Đã khôi phục "${name}" vào nhật ký khu vườn.`,
      onUndo: () => {
        setCrops((prev) => {
          if (prev.some((c) => c.id === removedCrop.id)) return prev;
          const next = [...prev];
          const insertAt = originalIndex >= 0 && originalIndex <= next.length ? originalIndex : 0;
          next.splice(insertAt, 0, removedCrop);
          return next;
        });
      },
      onCommit: () => {
        // Đã xóa khỏi state và persisted storage
      },
    });
  };

  const handleQuickPlantSeed = (seed: SeasonalSeedRecommendation) => {
    const idx = PRESET_PLANTS.findIndex((p) => p.name === seed.presetName);
    setAddMode("auto");
    setPresetCategoryFilter("Tất cả");
    setSelectedPresetIndex(idx >= 0 ? idx : 0);
    setCustomName("");
    setSownDateInput(new Date().toISOString().split("T")[0]);
    setIsAddModalOpen(true);
    toast.info(
      "Đã chọn giống hợp mùa",
      `Đã điền sẵn "${seed.name}" — Nhấn xác nhận để bắt đầu theo dõi chu kỳ sinh trưởng.`
    );
  };

  return (
    <div className="space-y-8 w-full">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Khu vườn của tôi & Lịch gieo hạt
            </h2>
            <button
              type="button"
              onClick={() => setIsKnowledgeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
              title="Tìm hiểu nguồn gốc kiến thức nông học và công thức tính toán"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Cơ sở dữ liệu nông học</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Tự động ước tính chu kỳ sinh trưởng chuẩn nông học và đồng bộ nhắc nhở thông minh lên Google Calendar.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto flex-wrap">
          <button
            type="button"
            disabled={isSyncingApi}
            onClick={handleSyncAllGardenCrops}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/25 transition-all cursor-pointer disabled:opacity-50"
            title="Đồng bộ tất cả các cây trong vườn trực tiếp lên Google Calendar"
          >
            {isSyncingApi ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CalendarCheck2 className="w-4 h-4 stroke-[2.2]" />
            )}
            <span>Đồng bộ tất cả cây ({crops.length})</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadAllGardenCropsIcs}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95"
            title="Tải tệp lịch .ics chứa tất cả các cây về máy"
          >
            <Download className="w-4 h-4" />
            <span>Tải .ics</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Thêm đợt gieo hạt mới</span>
          </button>
        </div>
      </div>

      {/* 2. Overview Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
            {crops.length}
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Cây đang theo dõi
            </p>
            <p className="text-[11px] text-zinc-500">Trong khu vườn của bạn</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Tự động tính chu kỳ
            </p>
            <p className="text-[11px] text-zinc-500">Chuẩn giống hạt nhiệt đới F1</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSyncAllGardenCrops}
          className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 hover:scale-[1.01] transition-all flex items-center justify-between gap-3 text-left group cursor-pointer shadow-xs"
          title="Nhấn để tải tệp lịch .ics đồng bộ toàn bộ cây trồng vào Google / Apple Calendar"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 group-hover:bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-xs transition-colors">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-blue-950 dark:text-blue-100 whitespace-nowrap">
                  Đồng bộ tất cả
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-200/70 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold shrink-0 whitespace-nowrap">
                  {crops.length} cây
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 truncate mt-0.5">Nhấn để tải tệp .ics trọn gói</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
            <Download className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* 2B. Cảnh báo Thời tiết Tưới cây & Gợi ý Mùa vụ Thực tế */}
      <WeatherSeasonalAdvisor
        variant="garden"
        activeCropNames={crops.map((c) => c.name)}
        onQuickPlantSeed={handleQuickPlantSeed}
      />

      {/* 3. Crops List & Timeline */}
      <div className="space-y-6">
        {crops.length > 0 ? (
          displayedCrops.map((crop) => {
            const daysElapsed = getDaysElapsed(crop.sownDate);
            const sproutDate = getTargetDate(crop.sownDate, crop.sproutDays);
            const transplantDate = getTargetDate(crop.sownDate, crop.transplantDays);
            const fertilizeDate = getTargetDate(crop.sownDate, crop.fertilizeDays);
            const harvestDate = getTargetDate(crop.sownDate, crop.harvestDays);

            // Xác định giai đoạn hiện tại
            let currentStageName = "Đang ủ hạt & chờ nảy mầm";
            let nextActionBadge = `Dự kiến nảy mầm ngày ${formatDateVN(sproutDate)}`;
            let progressPercent = Math.min(
              100,
              Math.max(5, Math.round((daysElapsed / crop.harvestDays) * 100))
            );

            if (daysElapsed >= crop.harvestDays) {
              currentStageName = "Sẵn sàng thu hoạch!";
              nextActionBadge = "Đã đến thời gian thu hoạch thành quả";
              progressPercent = 100;
            } else if (daysElapsed >= crop.fertilizeDays) {
              currentStageName = "Tạo cành, đơm hoa & nuôi quả";
              nextActionBadge = `Dự kiến thu hoạch ngày ${formatDateVN(harvestDate)}`;
            } else if (daysElapsed >= crop.transplantDays) {
              currentStageName = "Phát triển lá thật & bộ rễ";
              nextActionBadge = `Bón thúc đợt 1 vào ngày ${formatDateVN(fertilizeDate)}`;
            } else if (daysElapsed >= crop.sproutDays) {
              currentStageName = "Đã nảy mầm - Cây con vươn lá";
              nextActionBadge = `Sang chậu / tỉa thưa ngày ${formatDateVN(transplantDate)}`;
            }

            return (
              <motion.div
                key={crop.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden"
              >
                {/* Header card with plant image and quick info */}
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={crop.imageUrl}
                        alt={crop.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                          {crop.category}
                        </span>
                        <span className="text-xs font-semibold text-zinc-400">
                          • Ngày thứ {daysElapsed + 1}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                        {crop.name}
                      </h3>
                      <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Bắt đầu gieo: {formatDateVN(new Date(crop.sownDate))}</span>
                      </p>
                    </div>
                  </div>

                  {/* Top Action Buttons: Nút đồng bộ tất cả & Quản lý */}
                  <div className="flex items-center gap-2 self-end sm:self-center flex-wrap">
                    <button
                      type="button"
                      disabled={isSyncingApi}
                      onClick={() => syncCropToGoogleCalendarDirectly(crop)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                      title="Đồng bộ 4 mốc thời gian trực tiếp lên Google Calendar"
                    >
                      <CalendarCheck2 className="w-3.5 h-3.5" />
                      <span>Đồng bộ tất cả 4 mốc</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedCropSync(crop)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800 transition-all cursor-pointer shadow-xs active:scale-95"
                    >
                      <CalendarCheck2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Tùy chọn lịch</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteCrop(crop.id, crop.name)}
                      className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Xóa cây này khỏi danh sách"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Growth Stage Progress Bar */}
                <div className="p-5 sm:p-6 bg-zinc-50/50 dark:bg-zinc-800/20 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Hiện tại: {currentStageName}</span>
                    </div>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {progressPercent}% chu kỳ
                    </span>
                  </div>

                  {/* Progress Bar Container */}
                  <div className="w-full h-2.5 bg-zinc-200/80 dark:bg-zinc-700/60 rounded-full overflow-hidden p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full shadow-xs"
                    />
                  </div>

                  {/* 4 Interactive Milestones Step Chips */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                    {/* Mốc 1: Nảy mầm */}
                    <div
                      onClick={() => syncSingleMilestoneToGoogleDirectly(crop, "sprout")}
                      className={`group relative p-3 rounded-2xl border transition-all cursor-pointer ${daysElapsed >= crop.sproutDays
                        ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-white dark:bg-zinc-800/60 border-zinc-200/80 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300 hover:border-emerald-400"
                        } hover:shadow-md hover:scale-[1.01] active:scale-[0.99]`}
                      title="Nhấn để đồng bộ nhanh mốc này vào Google Calendar (nhấn biểu tượng mở tab để xem trên web)"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span className="flex items-center gap-1">
                          {daysElapsed >= crop.sproutDays ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          )}
                          1. Nảy mầm
                        </span>
                        <div className="flex items-center gap-1">
                          {syncingMilestoneKey === `${crop.id}-sprout` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                          ) : syncedMilestoneKeys.has(`${crop.id}-sprout`) ? (
                            <span title="Đã đồng bộ vào Google Calendar" className="flex items-center text-emerald-600">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span title="Nhấn để đồng bộ nhanh vào Google Calendar" className="opacity-60 group-hover:opacity-100 transition-opacity text-blue-500">
                              <CalendarPlus className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openGoogleCalendarEvent(crop, "sprout");
                            }}
                            title="Mở trên tab Google Calendar"
                            className="p-0.5 hover:text-emerald-600 text-zinc-400 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        {formatDateVN(sproutDate)}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                        <span>+{crop.sproutDays} ngày</span>
                        {syncedMilestoneKeys.has(`${crop.id}-sprout`) && (
                          <span className="text-[9px] text-emerald-600 font-semibold">Đã đồng bộ</span>
                        )}
                      </div>
                    </div>

                    {/* Mốc 2: Sang chậu */}
                    <div
                      onClick={() => syncSingleMilestoneToGoogleDirectly(crop, "transplant")}
                      className={`group relative p-3 rounded-2xl border transition-all cursor-pointer ${daysElapsed >= crop.transplantDays
                        ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-white dark:bg-zinc-800/60 border-zinc-200/80 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300 hover:border-emerald-400"
                        } hover:shadow-md hover:scale-[1.01] active:scale-[0.99]`}
                      title="Nhấn để đồng bộ nhanh mốc này vào Google Calendar (nhấn biểu tượng mở tab để xem trên web)"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span className="flex items-center gap-1">
                          {daysElapsed >= crop.transplantDays ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          )}
                          2. Sang chậu
                        </span>
                        <div className="flex items-center gap-1">
                          {syncingMilestoneKey === `${crop.id}-transplant` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                          ) : syncedMilestoneKeys.has(`${crop.id}-transplant`) ? (
                            <span title="Đã đồng bộ vào Google Calendar" className="flex items-center text-emerald-600">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span title="Nhấn để đồng bộ nhanh vào Google Calendar" className="opacity-60 group-hover:opacity-100 transition-opacity text-blue-500">
                              <CalendarPlus className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openGoogleCalendarEvent(crop, "transplant");
                            }}
                            title="Mở trên tab Google Calendar"
                            className="p-0.5 hover:text-emerald-600 text-zinc-400 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        {formatDateVN(transplantDate)}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                        <span>+{crop.transplantDays} ngày</span>
                        {syncedMilestoneKeys.has(`${crop.id}-transplant`) && (
                          <span className="text-[9px] text-emerald-600 font-semibold">Đã đồng bộ</span>
                        )}
                      </div>
                    </div>

                    {/* Mốc 3: Bón thúc */}
                    <div
                      onClick={() => syncSingleMilestoneToGoogleDirectly(crop, "fertilize")}
                      className={`group relative p-3 rounded-2xl border transition-all cursor-pointer ${daysElapsed >= crop.fertilizeDays
                        ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-white dark:bg-zinc-800/60 border-zinc-200/80 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300 hover:border-emerald-400"
                        } hover:shadow-md hover:scale-[1.01] active:scale-[0.99]`}
                      title="Nhấn để đồng bộ nhanh mốc này vào Google Calendar (nhấn biểu tượng mở tab để xem trên web)"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span className="flex items-center gap-1">
                          {daysElapsed >= crop.fertilizeDays ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          )}
                          3. Bón thúc
                        </span>
                        <div className="flex items-center gap-1">
                          {syncingMilestoneKey === `${crop.id}-fertilize` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                          ) : syncedMilestoneKeys.has(`${crop.id}-fertilize`) ? (
                            <span title="Đã đồng bộ vào Google Calendar" className="flex items-center text-emerald-600">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span title="Nhấn để đồng bộ nhanh vào Google Calendar" className="opacity-60 group-hover:opacity-100 transition-opacity text-blue-500">
                              <CalendarPlus className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openGoogleCalendarEvent(crop, "fertilize");
                            }}
                            title="Mở trên tab Google Calendar"
                            className="p-0.5 hover:text-emerald-600 text-zinc-400 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        {formatDateVN(fertilizeDate)}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                        <span>+{crop.fertilizeDays} ngày</span>
                        {syncedMilestoneKeys.has(`${crop.id}-fertilize`) && (
                          <span className="text-[9px] text-emerald-600 font-semibold">Đã đồng bộ</span>
                        )}
                      </div>
                    </div>

                    {/* Mốc 4: Thu hoạch */}
                    <div
                      onClick={() => syncSingleMilestoneToGoogleDirectly(crop, "harvest")}
                      className={`group relative p-3 rounded-2xl border transition-all cursor-pointer ${daysElapsed >= crop.harvestDays
                        ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                        : "bg-white dark:bg-zinc-800/60 border-zinc-200/80 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300 hover:border-emerald-400"
                        } hover:shadow-md hover:scale-[1.01] active:scale-[0.99]`}
                      title="Nhấn để đồng bộ nhanh mốc này vào Google Calendar (nhấn biểu tượng mở tab để xem trên web)"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span className="flex items-center gap-1">
                          {daysElapsed >= crop.harvestDays ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          )}
                          4. Thu hoạch
                        </span>
                        <div className="flex items-center gap-1">
                          {syncingMilestoneKey === `${crop.id}-harvest` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                          ) : syncedMilestoneKeys.has(`${crop.id}-harvest`) ? (
                            <span title="Đã đồng bộ vào Google Calendar" className="flex items-center text-emerald-600">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span title="Nhấn để đồng bộ nhanh vào Google Calendar" className="opacity-60 group-hover:opacity-100 transition-opacity text-blue-500">
                              <CalendarPlus className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openGoogleCalendarEvent(crop, "harvest");
                            }}
                            title="Mở trên tab Google Calendar"
                            className="p-0.5 hover:text-emerald-600 text-zinc-400 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                        {formatDateVN(harvestDate)}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                        <span>+{crop.harvestDays} ngày</span>
                        {syncedMilestoneKeys.has(`${crop.id}-harvest`) && (
                          <span className="text-[9px] text-emerald-600 font-semibold">Đã đồng bộ</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Next Step Advice Banner */}
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
                      <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          {nextActionBadge}.
                        </span>{" "}
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {crop.notes}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400 border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-100 dark:border-zinc-700">
                      <span className="flex items-center gap-1">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        {crop.sunlight}
                      </span>
                      <span className="flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        {crop.watering}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="p-12 text-center rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <Sprout className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Khu vườn chưa có đợt gieo hạt nào
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1 mb-5">
              Hãy chọn loại hạt giống hoặc cây bạn vừa gieo để hệ thống tự động lập lịch chăm sóc và đồng bộ lên Google Calendar.
            </p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Gieo hạt đợt đầu tiên</span>
            </button>
          </div>
        )}

        {crops.length > 0 && (
          <KeysetPagination
            hasNextPage={hasNextPage}
            hasPreviousPage={hasPreviousPage}
            onNextPage={handleNextPage}
            onPreviousPage={handlePreviousPage}
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[2, 3, 5]}
            totalCount={crops.length}
            itemCount={displayedCrops.length}
            itemName="cây trồng"
          />
        )}
      </div>

      {/* 4. MODAL THÊM ĐỢT GIEO HẠT MỚI: 2 CHẾ ĐỘ (TỰ ĐỘNG CHO NGƯỜI MỚI vs TỰ NHẬP/TỰ TÍNH) */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto"
            >
              {/* Header Modal */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                      Thêm đợt gieo hạt / Cây trồng mới
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Lập lộ trình chăm sóc & đồng bộ vào lịch trình cá nhân
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Chuyển đổi 2 Chế độ: Tự động (Người mới) vs Tự nhập (Tùy chỉnh) */}
              <div className="mt-4 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setAddMode("auto")}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${addMode === "auto"
                    ? "bg-white dark:bg-zinc-700 text-emerald-600 dark:text-emerald-300 shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900"
                    }`}
                >
                  <Wand2 className="w-4 h-4" />
                  <span>Dành cho người mới (Tự động tính)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAddMode("custom")}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${addMode === "custom"
                    ? "bg-white dark:bg-zinc-700 text-emerald-600 dark:text-emerald-300 shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900"
                    }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>Tự nhập & Tự thiết lập thông số</span>
                </button>
              </div>

              <form onSubmit={handleAddNewCrop} className="space-y-4 mt-4">
                {/* 4.1. CHẾ ĐỘ 1: TỰ ĐỘNG TÍNH TOÁN (DÀNH CHO NGƯỜI MỚI / CHỌN SẢN PHẨM HẠT GIỐNG) */}
                {addMode === "auto" && (
                  <div className="space-y-4">
                    {/* Bộ lọc danh mục hạt giống */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                          1. Chọn giống cây / Sản phẩm hạt giống
                        </label>
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                          <Check className="w-3 h-3" /> Tự động tính chu kỳ
                        </span>
                      </div>

                      <div className="flex gap-1.5 overflow-x-auto pb-1 mb-2.5 text-[11px] no-scrollbar">
                        {[
                          "Tất cả",
                          "Rau ăn lá",
                          "Rau ăn quả",
                          "Cây ăn trái",
                          "Gia vị & Thảo mộc",
                          "Cây hoa",
                        ].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setPresetCategoryFilter(cat)}
                            className={`px-2.5 py-1 rounded-lg shrink-0 font-semibold transition-all cursor-pointer ${presetCategoryFilter === cat
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200"
                              }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Danh sách hạt giống chuẩn nông học */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                        {PRESET_PLANTS.filter(
                          (p) =>
                            presetCategoryFilter === "Tất cả" ||
                            p.category === presetCategoryFilter
                        ).map((preset, idx) => {
                          const originalIdx = PRESET_PLANTS.findIndex(
                            (x) => x.name === preset.name
                          );
                          const isSelected = selectedPresetIndex === originalIdx;

                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedPresetIndex(originalIdx)}
                              className={`p-2.5 rounded-2xl border flex items-center gap-2.5 cursor-pointer transition-all ${isSelected
                                ? "bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-500 ring-2 ring-emerald-500/20"
                                : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"
                                }`}
                            >
                              <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 bg-zinc-100">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={preset.imageUrl}
                                  alt={preset.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                                  {preset.name}
                                </p>
                                <p className="text-[10px] text-zinc-400 truncate">
                                  Mầm {preset.sproutDays}d • Thu hoạch {preset.harvestDays}d
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tên tùy chọn */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                        Tên gọi tùy chỉnh (tùy chọn)
                      </label>
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder={`Mặc định: "${PRESET_PLANTS[selectedPresetIndex]?.name || ""}"`}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {/* 4.2. CHẾ ĐỘ 2: TỰ NHẬP & TỰ TÍNH (CHO NGƯỜI LÀM VƯỜN KINH NGHIỆM) */}
                {addMode === "custom" && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                          Tên cây trồng *
                        </label>
                        <input
                          type="text"
                          required
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          placeholder="VD: Cà tím quả dài, Bạc hà Peppermint..."
                          className="w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      <div>
                        <Select
                          label="Phân loại cây"
                          value={customCategory}
                          onChange={(val) => setCustomCategory(String(val))}
                          options={[
                            "Rau ăn lá",
                            "Rau ăn quả",
                            "Cây ăn trái",
                            "Gia vị & Thảo mộc",
                            "Cây hoa",
                            "Cây cảnh / Bonsai",
                          ]}
                          size="md"
                          className="w-full"
                          dropdownPlacement="bottom"
                        />
                      </div>
                    </div>

                    {/* Bảng nhập 4 mốc ngày tự tính */}
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                        Tự thiết lập số ngày các mốc (Hệ thống tự động cộng dồn):
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800">
                          <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                            1. Nảy mầm
                          </span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="1"
                              max="60"
                              value={customSproutDays}
                              onChange={(e) => setCustomSproutDays(Number(e.target.value))}
                              className="w-full px-2 py-1 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 font-bold"
                            />
                            <span className="text-[10px] text-zinc-400">ngày</span>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800">
                          <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                            2. Sang chậu
                          </span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="2"
                              max="120"
                              value={customTransplantDays}
                              onChange={(e) => setCustomTransplantDays(Number(e.target.value))}
                              className="w-full px-2 py-1 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 font-bold"
                            />
                            <span className="text-[10px] text-zinc-400">ngày</span>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800">
                          <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                            3. Bón thúc
                          </span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="3"
                              max="180"
                              value={customFertilizeDays}
                              onChange={(e) => setCustomFertilizeDays(Number(e.target.value))}
                              className="w-full px-2 py-1 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 font-bold"
                            />
                            <span className="text-[10px] text-zinc-400">ngày</span>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800">
                          <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                            4. Thu hoạch
                          </span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="5"
                              max="365"
                              value={customHarvestDays}
                              onChange={(e) => setCustomHarvestDays(Number(e.target.value))}
                              className="w-full px-2 py-1 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 font-bold"
                            />
                            <span className="text-[10px] text-zinc-400">ngày</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                          Nhu cầu ánh sáng
                        </label>
                        <input
                          type="text"
                          value={customSunlight}
                          onChange={(e) => setCustomSunlight(e.target.value)}
                          placeholder="VD: Nắng trực tiếp 5-6h"
                          className="w-full px-3 py-1.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                          Chế độ tưới nước
                        </label>
                        <input
                          type="text"
                          value={customWatering}
                          onChange={(e) => setCustomWatering(e.target.value)}
                          placeholder="VD: Tưới ẩm gốc 1 lần/ngày"
                          className="w-full px-3 py-1.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Ngày bắt đầu gieo (Áp dụng chung) */}
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Ngày bạn bắt đầu gieo hạt / trồng vào chậu *
                  </label>
                  <input
                    type="date"
                    value={sownDateInput}
                    onChange={(e) => setSownDateInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    required
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Hệ thống sẽ lấy ngày này làm mốc số 0 để tự động tính chính xác các ngày nhắc nhở.
                  </p>
                </div>

                {/* Ghi chú cá nhân */}
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Ghi chú vị trí / loại đất (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Ví dụ: Đất Tribat trộn trùn quế, để ở ban công hướng Đông"
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Tóm tắt Lịch trình Tự Động Tính Toán Real-time Preview */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-xs space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Lộ trình ngày thực tế đã được tự động tính toán:
                  </p>
                  <ul className="grid grid-cols-2 gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400 pt-1">
                    <li className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Nảy mầm:{" "}
                      <strong>
                        {formatDateVN(
                          getTargetDate(
                            sownDateInput,
                            addMode === "auto"
                              ? PRESET_PLANTS[selectedPresetIndex]?.sproutDays || 5
                              : customSproutDays
                          )
                        )}
                      </strong>
                    </li>
                    <li className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                      Sang chậu:{" "}
                      <strong>
                        {formatDateVN(
                          getTargetDate(
                            sownDateInput,
                            addMode === "auto"
                              ? PRESET_PLANTS[selectedPresetIndex]?.transplantDays || 18
                              : customTransplantDays
                          )
                        )}
                      </strong>
                    </li>
                    <li className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      Bón thúc:{" "}
                      <strong>
                        {formatDateVN(
                          getTargetDate(
                            sownDateInput,
                            addMode === "auto"
                              ? PRESET_PLANTS[selectedPresetIndex]?.fertilizeDays || 32
                              : customFertilizeDays
                          )
                        )}
                      </strong>
                    </li>
                    <li className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Thu hoạch:{" "}
                      <strong>
                        {formatDateVN(
                          getTargetDate(
                            sownDateInput,
                            addMode === "auto"
                              ? PRESET_PLANTS[selectedPresetIndex]?.harvestDays || 70
                              : customHarvestDays
                          )
                        )}
                      </strong>
                    </li>
                  </ul>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all cursor-pointer"
                  >
                    Lưu & Kích hoạt lộ trình
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. MODAL ĐỒNG BỘ TOÀN DIỆN VÀ CHI TIẾT TỪNG MỐC */}
      <AnimatePresence>
        {selectedCropSync && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600">
                    <CalendarCheck2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                      Đồng bộ Lịch gieo trồng
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {selectedCropSync.name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCropSync(null)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* THÔNG BÁO TRẠNG THÁI LIÊN KẾT TÀI KHOẢN GOOGLE */}
              {isGoogleLinked ? (
                <div className="flex items-center gap-2 p-3 mb-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">
                    Tài khoản Google đã liên kết: <strong className="font-semibold">{loginMethods?.google?.emailOrName || user?.email || "Đã xác thực"}</strong>. Đã sẵn sàng thêm lịch.
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 p-3 mb-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="truncate">
                      {!isAuthenticated
                        ? "Chưa đăng nhập. Cần liên kết tài khoản Google để thêm lịch."
                        : "Chưa liên kết Google. Vui lòng liên kết để thêm lịch vào Calendar."}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLinkGoogle}
                    disabled={isLinkingGoogle}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] transition-all cursor-pointer shadow-2xs"
                  >
                    {isLinkingGoogle ? "Đang xử lý..." : !isAuthenticated ? "Đăng nhập" : "Liên kết ngay"}
                  </button>
                </div>
              )}

              {/* KHỐI ĐỒNG BỘ TẤT CẢ NỔI BẬT NHẤT */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-blue-500/10 border border-emerald-500/30 dark:border-emerald-500/20 mb-4">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs sm:text-sm mb-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Đồng bộ tất cả 4 mốc (Gói trọn vẹn)</span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mb-3 leading-relaxed">
                  Xuất toàn bộ 4 mốc quan trọng (Nảy mầm, Sang chậu, Bón thúc, Thu hoạch) kèm giờ hẹn 08:00 sáng và mẹo chăm sóc chuẩn nông học:
                </p>

                {/* NÚT TỰ ĐỘNG 1 CHẠM QUA GOOGLE CALENDAR API */}
                <button
                  type="button"
                  disabled={isSyncingApi}
                  onClick={() => syncCropToGoogleCalendarDirectly(selectedCropSync)}
                  className="w-full mb-2.5 p-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {isSyncingApi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang tự động đồng bộ vào Google Calendar...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Tự động thêm vào Google Calendar (1 chạm API)</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      syncAllMilestonesIcs(selectedCropSync);
                      setSelectedCropSync(null);
                    }}
                    className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải tệp .ICS (Nhập 1 chạm)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      openAllGoogleCalendarTabs(selectedCropSync);
                      setSelectedCropSync(null);
                    }}
                    className="p-2.5 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-95"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Mở 4 tab Google Calendar</span>
                  </button>
                </div>
              </div>

              {/* HOẶC CHỌN ĐỒNG BỘ RIÊNG LẺ TỪNG MỐC */}
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2">
                Hoặc chọn riêng từng mốc thời gian:
              </p>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {/* 1. Nảy mầm */}
                <div className="w-full p-2.5 sm:p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 flex items-center justify-between gap-2 transition-all">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
                      <span>1. Nhắc kiểm tra nảy mầm (+{selectedCropSync.sproutDays} ngày)</span>
                      {syncedMilestoneKeys.has(`${selectedCropSync.id}-sprout`) && (
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-md">
                          Đã đồng bộ
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                      Ngày {formatDateVN(getTargetDate(selectedCropSync.sownDate, selectedCropSync.sproutDays))} (08:00 sáng)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={syncingMilestoneKey === `${selectedCropSync.id}-sprout`}
                      onClick={() => syncSingleMilestoneToGoogleDirectly(selectedCropSync, "sprout")}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shadow-xs"
                      title="Đồng bộ nhanh mốc này vào Google Calendar"
                    >
                      {syncingMilestoneKey === `${selectedCropSync.id}-sprout` ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang lưu...</span>
                        </>
                      ) : syncedMilestoneKeys.has(`${selectedCropSync.id}-sprout`) ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đồng bộ lại</span>
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Đồng bộ nhanh</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openGoogleCalendarEvent(selectedCropSync, "sprout");
                      }}
                      title="Mở trên tab Google Calendar"
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-emerald-600 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. Sang chậu */}
                <div className="w-full p-2.5 sm:p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 flex items-center justify-between gap-2 transition-all">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
                      <span>2. Nhắc sang chậu & tỉa lá (+{selectedCropSync.transplantDays} ngày)</span>
                      {syncedMilestoneKeys.has(`${selectedCropSync.id}-transplant`) && (
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-md">
                          Đã đồng bộ
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                      Ngày {formatDateVN(getTargetDate(selectedCropSync.sownDate, selectedCropSync.transplantDays))} (08:00 sáng)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={syncingMilestoneKey === `${selectedCropSync.id}-transplant`}
                      onClick={() => syncSingleMilestoneToGoogleDirectly(selectedCropSync, "transplant")}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shadow-xs"
                      title="Đồng bộ nhanh mốc này vào Google Calendar"
                    >
                      {syncingMilestoneKey === `${selectedCropSync.id}-transplant` ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang lưu...</span>
                        </>
                      ) : syncedMilestoneKeys.has(`${selectedCropSync.id}-transplant`) ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đồng bộ lại</span>
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Đồng bộ nhanh</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openGoogleCalendarEvent(selectedCropSync, "transplant");
                      }}
                      title="Mở trên tab Google Calendar"
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-emerald-600 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 3. Bón thúc */}
                <div className="w-full p-2.5 sm:p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 flex items-center justify-between gap-2 transition-all">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
                      <span>3. Nhắc bón thúc đợt 1 (+{selectedCropSync.fertilizeDays} ngày)</span>
                      {syncedMilestoneKeys.has(`${selectedCropSync.id}-fertilize`) && (
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-md">
                          Đã đồng bộ
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                      Ngày {formatDateVN(getTargetDate(selectedCropSync.sownDate, selectedCropSync.fertilizeDays))} (08:00 sáng)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={syncingMilestoneKey === `${selectedCropSync.id}-fertilize`}
                      onClick={() => syncSingleMilestoneToGoogleDirectly(selectedCropSync, "fertilize")}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shadow-xs"
                      title="Đồng bộ nhanh mốc này vào Google Calendar"
                    >
                      {syncingMilestoneKey === `${selectedCropSync.id}-fertilize` ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang lưu...</span>
                        </>
                      ) : syncedMilestoneKeys.has(`${selectedCropSync.id}-fertilize`) ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đồng bộ lại</span>
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Đồng bộ nhanh</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openGoogleCalendarEvent(selectedCropSync, "fertilize");
                      }}
                      title="Mở trên tab Google Calendar"
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-emerald-600 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 4. Thu hoạch */}
                <div className="w-full p-2.5 sm:p-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 flex items-center justify-between gap-2 transition-all">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
                      <span>4. Nhắc thu hoạch thành quả (+{selectedCropSync.harvestDays} ngày)</span>
                      {syncedMilestoneKeys.has(`${selectedCropSync.id}-harvest`) && (
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-md">
                          Đã đồng bộ
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                      Ngày {formatDateVN(getTargetDate(selectedCropSync.sownDate, selectedCropSync.harvestDays))} (08:00 sáng)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={syncingMilestoneKey === `${selectedCropSync.id}-harvest`}
                      onClick={() => syncSingleMilestoneToGoogleDirectly(selectedCropSync, "harvest")}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shadow-xs"
                      title="Đồng bộ nhanh mốc này vào Google Calendar"
                    >
                      {syncingMilestoneKey === `${selectedCropSync.id}-harvest` ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang lưu...</span>
                        </>
                      ) : syncedMilestoneKeys.has(`${selectedCropSync.id}-harvest`) ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đồng bộ lại</span>
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Đồng bộ nhanh</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openGoogleCalendarEvent(selectedCropSync, "harvest");
                      }}
                      title="Mở trên tab Google Calendar"
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-emerald-600 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCropSync(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. MODAL GIẢI THÍCH NGUỒN GỐC KIẾN THỨC VÀ CƠ SỞ DỮ LIỆU NÔNG HỌC */}
      <AnimatePresence>
        {isKnowledgeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                      Nguồn dữ liệu & Cơ sở tính toán nông học
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Cơ chế tính chu kỳ sinh trưởng & lời khuyên kỹ thuật
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsKnowledgeModalOpen(false)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    Kiến thức được lấy từ đâu?
                  </p>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                    Toàn bộ mốc sinh trưởng, nhiệt độ, chế độ tưới và thời gian thu hoạch trên Gardeners được tổng hợp từ các nguồn nghiên cứu chính thống:
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0 text-xs">
                      1
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">
                        Quy chuẩn kỹ thuật nông học nhiệt đới
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Dựa trên giáo trình Cây rau & Sinh lý thực vật của <strong>Học viện Nông nghiệp Việt Nam</strong> và tài liệu hướng dẫn gieo trồng của <strong>Viện Cây lương thực & Cây thực phẩm (FCRI)</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-teal-100 text-teal-700 font-bold flex items-center justify-center shrink-0 text-xs">
                      2
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">
                        Thông số thực nghiệm hạt giống F1 sạch
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Dữ liệu thời gian nảy mầm và tỉ lệ sinh trưởng trên bao bì kiểm định của các công ty hạt giống hàng đầu: <strong>Rạng Đông, Trang Nông, Phú Nông, F1 Chánh Nông và Tribat</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-xs">
                      3
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">
                        Tối ưu cho làm vườn đô thị (Urban Gardening)
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Các lời khuyên bón thúc, che nắng, thoát nước được tinh chỉnh phù hợp với điều kiện trồng chậu, khay xốp, ban công và sân thượng có nhiệt độ 25-34°C.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 font-bold flex items-center justify-center shrink-0 text-xs">
                      4
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 text-xs">
                        Cơ chế tự động tính toán (Dynamic Scheduler)
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Khi bạn chọn Ngày gieo hạt, thuật toán lấy mốc này cộng dồn số ngày chuẩn để xuất ra ngày dương lịch cụ thể và đồng bộ vào điện thoại qua tệp chuẩn <strong>iCalendar (.ics)</strong> hoặc Google Calendar Web Intent.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsKnowledgeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                >
                  Đã hiểu
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. MODAL YÊU CẦU LIÊN KẾT GOOGLE TRƯỚC KHI THÊM LỊCH */}
      <AnimatePresence>
        {isGoogleLinkModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center border border-red-200/60 dark:border-red-900/40 shadow-xs">
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                      Yêu cầu tài khoản Google
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Đồng bộ Google Calendar
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsGoogleLinkModalOpen(false);
                    setPendingSyncAction(null);
                  }}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {!isAuthenticated ? (
                  <>
                    <p>
                      Tính năng thêm lịch vào <strong>Google Calendar</strong> yêu cầu đăng nhập bằng tài khoản có liên kết với Google.
                    </p>
                    <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300">
                      <p className="font-semibold mb-1">Bạn chưa đăng nhập</p>
                      <p className="text-[11px] leading-relaxed">
                        Vui lòng đăng nhập hoặc tạo tài khoản để liên kết với Google và đồng bộ lịch gieo trồng của bạn.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <p>
                      Chỉ những tài khoản đã liên kết với Google mới được phép thêm lịch vào Google Calendar. Tài khoản hiện tại của bạn chưa được liên kết.
                    </p>
                    <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-blue-800 dark:text-blue-300 space-y-1">
                      <p className="font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        <span>Liên kết chỉ mất 5 giây</span>
                      </p>
                      <p className="text-[11px] leading-relaxed">
                        Sau khi bấm liên kết và cấp quyền, hệ thống sẽ tự động thêm ngay lịch nhắc nhở vào Google Calendar của bạn.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsGoogleLinkModalOpen(false);
                    setPendingSyncAction(null);
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Để sau
                </button>

                <button
                  type="button"
                  disabled={isLinkingGoogle}
                  onClick={handleLinkGoogle}
                  className="w-full sm:flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                >
                  {isLinkingGoogle ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang liên kết Google...</span>
                    </>
                  ) : !isAuthenticated ? (
                    <span>Đăng nhập ngay</span>
                  ) : (
                    <>
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Liên kết với Google ngay</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
