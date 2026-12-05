"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sprout,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Star,
  CheckCircle2,
  BookOpen,
  Search,
  X,
  Plus,
  Minus,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sun,
  Droplets,
  Calendar,
  Compass,
  Check,
  Building,
  Home as HomeIcon,
  Laptop,
  Flame,
  Layers,
} from "lucide-react";
import { useCategoriesQuery } from "@/hooks/useCategoriesQuery";
import { useProductsQuery } from "@/hooks/useProductsQuery";
import { useAnnouncementsQuery } from "@/hooks/useSettingsQuery";
import { ProductItem, ProductVariantItem } from "@/types";
import { toast } from "@/components/ui/Toast";
import { encodeProductId } from "@/lib/productToken";
import { useCartStore } from "@/stores/useCartStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useFormatPrice } from "@/stores/useCurrencyStore";
import WeatherSeasonalAdvisor from "@/components/garden/WeatherSeasonalAdvisor";

const DEFAULT_FALLBACK_IMG =
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80";

const CATEGORY_ICONS: Record<string, string> = {
  "Hạt giống": "🌱",
  "Đất trồng & Giá thể": "🪴",
  "Phân bón & Thuốc": "🧪",
  "Chậu & Dụng cụ": "🧰",
};

// 3 distinct garden space scenarios
const GARDEN_SPACES = [
  {
    id: "balcony",
    name: "Ban công chung cư",
    icon: Building,
    area: "< 5m²",
    desc: "Tận dụng tối đa diện tích hẹp và ánh sáng xiên ban công.",
    solutions: [
      "Sử dụng chậu nhựa có màng trữ nước thông minh chống tràn ra sàn",
      "Ưu tiên rau ăn lá ngắn ngày: xà lách lolo, cải ngọt, rau thơm gia vị",
      "Tưới phun sương nhẹ vào buổi sáng sớm, tránh tưới đẫm buổi tối",
    ],
    harvestTime: "25 - 30 ngày",
    recommendedCategory: "Chậu & Dụng cụ",
  },
  {
    id: "rooftop",
    name: "Sân thượng đón nắng",
    icon: HomeIcon,
    area: "10 - 30m²",
    desc: "Nhiều nắng trực tiếp, không gian thoáng đãng để làm giàn leo.",
    solutions: [
      "Trộn đất sạch Namix cùng mụn dừa đã xử lý chát để giữ ẩm bền bỉ",
      "Trồng dưa lưới ruột cam, cà chua bi leo giàn năng suất vượt trội",
      "Bón thúc phân trùn quế và tưới dịch chuối humic định kỳ mỗi tuần",
    ],
    harvestTime: "60 - 75 ngày",
    recommendedCategory: "Đất trồng & Giá thể",
  },
  {
    id: "indoor",
    name: "Bàn làm việc & Trong nhà",
    icon: Laptop,
    area: "< 2m²",
    desc: "Không gian trang trí nội thất, giảm căng thẳng làm việc.",
    solutions: [
      "Dùng đất nung Akadama Nhật Bản nhập khẩu thoát nước cực nhanh",
      "Thích hợp sen đá, bonsai mini, kim ngân, trầu bà thanh lọc không khí",
      "Chỉ tưới ẩm gốc 1 lần/tuần bằng bình xịt áp suất cao",
    ],
    harvestTime: "Cây kiểng lâu năm",
    recommendedCategory: "Hạt giống",
  },
];

// Seasonal calendar schedule
const SEASONAL_CROPS = [
  {
    crop: "Cà chua bi & Dưa lưới F1",
    season: "Vụ Xuân - Hè",
    temp: "25°C - 32°C",
    sunlight: "Nắng nhiều (6 - 8h/ngày)",
    tip: "Thụ phấn bổ sung vào 8h - 9h sáng để tỷ lệ đậu trái đạt trên 95%.",
  },
  {
    crop: "Xà lách xoăn Lollo & Rau cải",
    season: "Quanh năm",
    temp: "18°C - 28°C",
    sunlight: "Nắng vừa (4 - 6h/ngày)",
    tip: "Thu hoạch tỉa lá ngoài ăn dần giúp cây tiếp tục ra lá non liên tục.",
  },
  {
    crop: "Sen đá & Bonsai rễ trần",
    season: "Thu - Đông",
    temp: "16°C - 26°C",
    sunlight: "Nắng tán xạ / ánh sáng lọc",
    tip: "Giá thể Akadama trộn Perlite chống úng rễ triệt để khi trời ẩm.",
  },
];

const Home: React.FC = () => {
  const router = useRouter();
  const formatVND = useFormatPrice();
  const { isAuthenticated, user } = useAuthStore();
  const [userCropNames, setUserCropNames] = useState<string[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantItem | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeSpaceTab, setActiveSpaceTab] = useState<string>("balcony");

  // Carousel Refs & Scroll State
  const catalogCarouselRef = useRef<HTMLDivElement>(null);
  const featuredCarouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeftCatalog, setCanScrollLeftCatalog] = useState(false);
  const [canScrollRightCatalog, setCanScrollRightCatalog] = useState(true);
  const [canScrollLeftFeatured, setCanScrollLeftFeatured] = useState(false);
  const [canScrollRightFeatured, setCanScrollRightFeatured] = useState(true);
  const [isHoveredCatalog, setIsHoveredCatalog] = useState(false);
  const [isHoveredFeatured, setIsHoveredFeatured] = useState(false);

  // Real categories & announcements
  const { data: categories = [], isLoading: isLoadingCategories } = useCategoriesQuery();
  const { data: announcements = [] } = useAnnouncementsQuery();

  // Real products
  const {
    data: products = [],
    isLoading: isLoadingProducts,
    isError: isErrorProducts,
  } = useProductsQuery({
    categoryId: selectedCategoryId || undefined,
    keyword: searchKeyword.trim() || undefined,
    limit: 50,
  });

  // Top featured products for the featured carousel (top rated / bestsellers)
  const featuredProducts = useMemo(() => {
    return products.slice(0, 6);
  }, [products]);

  // Open quick view modal
  const handleOpenQuickView = (product: ProductItem) => {
    setQuickViewProduct(product);
    setSelectedVariant(product.variants?.[0] || null);
    setQuantity(1);
  };

  // Toggle favorite
  const toggleFavorite = (id: string, name: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter((f) => f !== id));
      toast.info("Đã xóa khỏi yêu thích", `${name} đã được bỏ khỏi danh sách.`);
    } else {
      setFavorites([...favorites, id]);
      toast.success("Đã thêm vào yêu thích", `${name} đã được lưu vào mục yêu thích.`);
    }
  };

  // Add to cart
  const handleAddToCart = (product: ProductItem, variant?: ProductVariantItem | null, qty: number = 1) => {
    useCartStore.getState().addItem(product, variant, qty);
    const vName = variant ? ` (${variant.variantName})` : "";
    toast.success(
      "Đã thêm vào giỏ hàng",
      `${qty}x ${product.name}${vName} đã được thêm thành công.`
    );
    if (quickViewProduct) {
      setQuickViewProduct(null);
    }
  };

  // Active category
  const activeCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    return categories.find((c) => c.id === selectedCategoryId) || null;
  }, [categories, selectedCategoryId]);

  // Dynamic smooth scroll handler for carousel
  const scrollTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: "left" | "right"
  ) => {
    if (!ref.current) return;
    const container = ref.current;
    const firstCard = container.querySelector<HTMLElement>(":scope > div");
    const singleStep = firstCard ? firstCard.offsetWidth + 24 : 344;
    // Advance 2 cards on desktop, 1 card on mobile
    const multiplier = typeof window !== "undefined" && window.innerWidth >= 1024 ? 2 : 1;
    const scrollAmount = singleStep * multiplier;

    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const handleCatalogScroll = () => {
    if (!catalogCarouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = catalogCarouselRef.current;
    setCanScrollLeftCatalog(scrollLeft > 10);
    setCanScrollRightCatalog(scrollLeft + clientWidth < scrollWidth - 10);
  };

  const handleFeaturedScroll = () => {
    if (!featuredCarouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = featuredCarouselRef.current;
    setCanScrollLeftFeatured(scrollLeft > 10);
    setCanScrollRightFeatured(scrollLeft + clientWidth < scrollWidth - 10);
  };

  // Reset catalog carousel position when category changes
  useEffect(() => {
    if (catalogCarouselRef.current) {
      catalogCarouselRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [selectedCategoryId, searchKeyword]);

  // Nạp danh sách cây trồng riêng của người dùng đang đăng nhập để phân tích thời tiết cá nhân hóa
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setUserCropNames([]);
      return;
    }

    const loadUserCrops = () => {
      try {
        const raw = localStorage.getItem(`gardeners_user_crops_${user.id}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setUserCropNames(
              parsed.map((c: { name?: string }) => c?.name || "").filter(Boolean)
            );
            return;
          }
        }
      } catch {}
      setUserCropNames([
        "Cà chua bi Cherry F1",
        "Xà lách xoăn Lollo Bionda",
        "Dưa leo Baby F1 nhiệt đới",
        "Dâu tây Hana Nhật Bản",
        "Ớt chuông ngọt Sweet Pepper",
      ]);
    };

    loadUserCrops();

    const onCropsChanged = (evt: Event) => {
      const detail = (evt as CustomEvent<{ userId?: string; cropNames?: string[] }>).detail;
      if (detail?.userId === user.id && Array.isArray(detail.cropNames)) {
        setUserCropNames(detail.cropNames);
      }
    };
    window.addEventListener("gardeners:user-crops-changed", onCropsChanged);
    return () => window.removeEventListener("gardeners:user-crops-changed", onCropsChanged);
  }, [isAuthenticated, user?.id]);

  // Keep scroll arrow availability up to date on data load & resize
  useEffect(() => {
    const updateScrollState = () => {
      if (catalogCarouselRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = catalogCarouselRef.current;
        setCanScrollLeftCatalog(scrollLeft > 10);
        setCanScrollRightCatalog(scrollLeft + clientWidth < scrollWidth - 10);
      }
      if (featuredCarouselRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = featuredCarouselRef.current;
        setCanScrollLeftFeatured(scrollLeft > 10);
        setCanScrollRightFeatured(scrollLeft + clientWidth < scrollWidth - 10);
      }
    };

    updateScrollState();
    const timer = setTimeout(updateScrollState, 350);
    window.addEventListener("resize", updateScrollState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [products, featuredProducts]);

  // Auto-slide for Main Catalog Carousel (smooth slide every 4 seconds, pause on hover)
  useEffect(() => {
    if (isHoveredCatalog || products.length <= 1) return;

    const interval = setInterval(() => {
      if (!catalogCarouselRef.current) return;
      const el = catalogCarouselRef.current;
      const isEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 25;

      if (isEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const firstCard = el.querySelector<HTMLElement>(":scope > div");
        const step = firstCard ? firstCard.offsetWidth + 24 : 344;
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isHoveredCatalog, products.length]);

  // Auto-slide for Featured Carousel (smooth slide every 4.5 seconds, pause on hover)
  useEffect(() => {
    if (isHoveredFeatured || featuredProducts.length <= 1) return;

    const interval = setInterval(() => {
      if (!featuredCarouselRef.current) return;
      const el = featuredCarouselRef.current;
      const isEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 25;

      if (isEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const firstCard = el.querySelector<HTMLElement>(":scope > div");
        const step = firstCard ? firstCard.offsetWidth + 24 : 344;
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [isHoveredFeatured, featuredProducts.length]);

  const scrollToCatalog = () => {
    const el = document.getElementById("product-catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Reusable Product Card Component
  const renderProductCard = (prod: ProductItem) => {
    const isFav = favorites.includes(prod.id);
    return (
      <div
        key={prod.id}
        onClick={() => router.push(`/products/${encodeProductId(prod.id)}`)}
        className="w-[280px] sm:w-[320px] shrink-0 snap-start rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-2xl hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
      >
        <div>
          {/* Image Area with Badges */}
          <div className="relative w-full h-52 bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <img
              src={prod.imageUrl || DEFAULT_FALLBACK_IMG}
              alt={prod.name}
              onError={(e) => {
                e.currentTarget.src = DEFAULT_FALLBACK_IMG;
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />

            {/* Tag badge */}
            {prod.tag && (
              <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-600/90 text-white shadow-xs backdrop-blur-xs">
                {prod.tag}
              </span>
            )}

            {/* Favorite button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(prod.id, prod.name);
              }}
              aria-label="Thêm vào yêu thích"
              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 shadow-sm hover:scale-110 transition-transform cursor-pointer z-10"
            >
              <Heart
                className={`w-3.5 h-3.5 ${isFav ? "fill-rose-500 text-rose-500" : "text-zinc-400"
                  }`}
              />
            </button>

            {/* Quick view button overlay */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenQuickView(prod);
              }}
              aria-label={`Xem nhanh ${prod.name}`}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-zinc-800 dark:text-zinc-200 text-xs font-bold opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 shadow-md hover:bg-emerald-600 hover:text-white cursor-pointer z-10"
            >
              Xem nhanh
            </button>
          </div>

          {/* Card Body */}
          <div className="p-4 space-y-2 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                {prod.categoryName}
              </span>

              <div className="flex items-center gap-1 text-amber-500 font-semibold text-[11px]">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{prod.rating.toFixed(1)}</span>
                <span className="text-zinc-400 font-normal">
                  ({prod.reviewCount})
                </span>
              </div>
            </div>

            <h3
              className="font-bold text-zinc-900 dark:text-zinc-100 text-sm group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1"
              title={prod.name}
            >
              {prod.name}
            </h3>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
              {prod.description}
            </p>

            {/* Packaging preview */}
            {prod.variants && prod.variants.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1">
                {prod.variants.slice(0, 2).map((v) => (
                  <span
                    key={v.id}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-medium"
                  >
                    {v.variantName}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Card Footer: Price & Action */}
        <div className="p-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="text-left">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                {formatVND(prod.price)}
              </span>
              {prod.originalPrice && prod.originalPrice > prod.price && (
                <span className="text-xs text-zinc-400 line-through">
                  {formatVND(prod.originalPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              <span>Sẵn {prod.totalStock} sản phẩm</span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAddToCart(prod, prod.variants?.[0], 1);
            }}
            aria-label={`Thêm ${prod.name} vào giỏ hàng`}
            className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-all cursor-pointer shadow-xs active:scale-95 z-10"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen bg-slate-50/50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* 0. Top Announcement Ticker */}
      {announcements.length > 0 && (
        <div className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 text-white text-xs font-medium py-2 px-4 shadow-xs">
          <div className="w-full max-w-[1720px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-[10px]">
                📢
              </span>
              <span className="font-bold tracking-wide uppercase text-[11px] bg-white/10 px-2 py-0.5 rounded-md">
                Thông báo
              </span>
            </div>
            <div className="flex-1 truncate text-center sm:text-left text-emerald-50">
              <span>{announcements[0]}</span>
            </div>
            <button
              onClick={scrollToCatalog}
              className="hidden md:inline-flex items-center gap-1 hover:underline text-emerald-100 text-[11px] font-semibold shrink-0 cursor-pointer"
            >
              <span>Xem ưu đãi</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* 1. Full-Width Hero Section */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-emerald-100/50 via-teal-50/20 to-transparent dark:from-emerald-950/30 dark:via-zinc-900/40 dark:to-transparent py-14 sm:py-20 border-b border-zinc-200/60 dark:border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(#059669_1px,transparent_1px)] [background-size:28px_28px] opacity-15 pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/90 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-semibold shadow-xs">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Nông nghiệp Đô thị thông minh & Hữu cơ trọn gói</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.15]">
              Kiến tạo khu vườn{" "}
              <span className="block bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 bg-clip-text text-transparent">
                Xanh Ngát & Dồi Dào
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              Cung cấp giải pháp trọn gói cho ban công và sân thượng: từ hạt giống F1 nảy mầm khỏe, đất sạch dinh dưỡng Namix vi sinh, phân trùn quế đến hệ thống chậu thông minh tự dưỡng.
            </p>

            {/* Quick Search */}
            <div className="max-w-2xl mx-auto pt-2">
              <div className="relative flex items-center shadow-lg rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-700/80 p-2 focus-within:ring-2 focus-within:ring-emerald-500/50 transition-all">
                <Search className="w-5 h-5 text-zinc-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Tìm nhanh: Cà chua bi, Đất Namix, Trùn quế, Chậu nhựa, Bình xịt..."
                  className="w-full bg-transparent px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden"
                />
                {searchKeyword && (
                  <button
                    onClick={() => setSearchKeyword("")}
                    className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={scrollToCatalog}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
                >
                  Tìm kiếm
                </button>
              </div>
            </div>

            {/* Quick category filter chips directly linked to carousel */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => {
                  setSelectedCategoryId(null);
                  scrollToCatalog();
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${selectedCategoryId === null
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                  : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500"
                  }`}
              >
                <span>🌱 Tất cả sản phẩm</span>
              </button>

              {categories.map((cat) => {
                const icon = CATEGORY_ICONS[cat.name] || "🌿";
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryId(isSelected ? null : cat.id);
                      scrollToCatalog();
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isSelected
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                      : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500"
                      }`}
                  >
                    <span>{icon}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Bestsellers Carousel (Sản phẩm nổi bật dạng Carousel trượt ngang) */}
      {featuredProducts.length > 0 && (
        <section className="py-12 bg-white dark:bg-zinc-900 border-b border-zinc-200/60 dark:border-zinc-800 relative">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                  <Flame className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50">
                    Sản Phẩm Bán Chạy Nhất
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Được nhiều nhà vườn và gia đình tin dùng nhất trong mùa vụ này
                  </p>
                </div>
              </div>

              {/* Bestseller Badge */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-xs font-semibold">
                <Flame className="w-3.5 h-3.5" />
                <span>Tuyển chọn hàng đầu</span>
              </div>
            </div>

            {/* Horizontal Carousel with Floating Next/Prev Arrows & Auto-Slide */}
            <div
              className="relative group/featured"
              onMouseEnter={() => setIsHoveredFeatured(true)}
              onMouseLeave={() => setIsHoveredFeatured(false)}
              onTouchStart={() => setIsHoveredFeatured(true)}
              onTouchEnd={() => setIsHoveredFeatured(false)}
            >
              {/* Floating Prev Button */}
              <button
                type="button"
                onClick={() => scrollTrack(featuredCarouselRef, "left")}
                disabled={!canScrollLeftFeatured}
                aria-label="Cuộn sang trái"
                className={`absolute left-1 sm:-left-5 lg:-left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/90 dark:border-zinc-700 shadow-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer ${!canScrollLeftFeatured
                  ? "opacity-0 pointer-events-none scale-90"
                  : "opacity-95 hover:opacity-100 scale-100"
                  }`}
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>

              {/* Floating Next Button */}
              <button
                type="button"
                onClick={() => scrollTrack(featuredCarouselRef, "right")}
                disabled={!canScrollRightFeatured}
                aria-label="Cuộn sang phải"
                className={`absolute right-1 sm:-right-5 lg:-right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/90 dark:border-zinc-700 shadow-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer ${!canScrollRightFeatured
                  ? "opacity-0 pointer-events-none scale-90"
                  : "opacity-95 hover:opacity-100 scale-100"
                  }`}
              >
                <ChevronRight className="w-6 h-6 stroke-[2.5]" />
              </button>

              {/* Scroll Track - No Scrollbar */}
              <div
                ref={featuredCarouselRef}
                onScroll={handleFeaturedScroll}
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-proximity py-2 no-scrollbar [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
              >
                {featuredProducts.map((prod) => renderProductCard(prod))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Primary Product Carousel with Category Filtering (Carousel chính theo Danh mục) */}
      <section
        id="product-catalog"
        className="py-14 sm:py-16 w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12"
      >
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-zinc-200/80 dark:border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sprout className="w-4 h-4" />
              <span>
                {activeCategory ? `Danh mục: ${activeCategory.name}` : "Vật tư & Hạt giống tuyển chọn"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
              {activeCategory ? activeCategory.name : "Tất Cả Sản Phẩm Nông Nghiệp"}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Hiển thị {products.length} sản phẩm dạng Carousel trượt ngang – Kéo hoặc bấm mũi tên để xem thêm
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{products.length} sản phẩm sẵn có</span>
            </div>

            {selectedCategoryId && (
              <button
                onClick={() => setSelectedCategoryId(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Xem tất cả danh mục</span>
              </button>
            )}
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoadingProducts && (
          <div className="flex gap-6 overflow-hidden py-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-[280px] sm:w-[320px] shrink-0 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-4 animate-pulse space-y-4"
              >
                <div className="w-full h-52 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
                <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded-md w-3/4" />
                <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded-md w-1/2" />
                <div className="pt-4 flex justify-between items-center">
                  <div className="h-6 bg-zinc-200 dark:bg-zinc-800 rounded-md w-24" />
                  <div className="w-9 h-9 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isErrorProducts && (
          <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-rose-100 dark:border-rose-950/40 p-8">
            <p className="text-base font-semibold text-rose-600 dark:text-rose-400">
              Không thể tải danh sách sản phẩm.
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Vui lòng kiểm tra lại kết nối mạng hoặc thử lại sau ít phút.
            </p>
          </div>
        )}

        {/* Empty State */}
        {!isLoadingProducts && !isErrorProducts && products.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <p className="text-base font-bold text-zinc-800 dark:text-zinc-200">
              Không tìm thấy sản phẩm phù hợp
            </p>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Hãy thử tìm với từ khóa khác hoặc bỏ chọn bộ lọc danh mục.
            </p>
            <button
              onClick={() => {
                setSelectedCategoryId(null);
                setSearchKeyword("");
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <span>Xem lại tất cả sản phẩm</span>
            </button>
          </div>
        )}

        {/* Main Products Carousel Track with Floating Next/Prev Arrows & Auto-Slide */}
        {!isLoadingProducts && !isErrorProducts && products.length > 0 && (
          <div
            className="relative group/catalog"
            onMouseEnter={() => setIsHoveredCatalog(true)}
            onMouseLeave={() => setIsHoveredCatalog(false)}
            onTouchStart={() => setIsHoveredCatalog(true)}
            onTouchEnd={() => setIsHoveredCatalog(false)}
          >
            {/* Floating Prev Button */}
            <button
              type="button"
              onClick={() => scrollTrack(catalogCarouselRef, "left")}
              disabled={!canScrollLeftCatalog}
              aria-label="Sản phẩm trước"
              className={`absolute left-1 sm:-left-5 lg:-left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/90 dark:border-zinc-700 shadow-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer ${!canScrollLeftCatalog
                ? "opacity-0 pointer-events-none scale-90"
                : "opacity-95 hover:opacity-100 scale-100"
                }`}
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Floating Next Button */}
            <button
              type="button"
              onClick={() => scrollTrack(catalogCarouselRef, "right")}
              disabled={!canScrollRightCatalog}
              aria-label="Sản phẩm tiếp theo"
              className={`absolute right-1 sm:-right-5 lg:-right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/95 dark:bg-zinc-800/95 backdrop-blur-md border border-zinc-200/90 dark:border-zinc-700 shadow-xl flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-500 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer ${!canScrollRightCatalog
                ? "opacity-0 pointer-events-none scale-90"
                : "opacity-95 hover:opacity-100 scale-100"
                }`}
            >
              <ChevronRight className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Scroll Track - No Scrollbar */}
            <div
              ref={catalogCarouselRef}
              onScroll={handleCatalogScroll}
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-proximity py-4 no-scrollbar [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
            >
              {products.map((prod) => renderProductCard(prod))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Interactive Garden Space Planner (Giải pháp theo không gian) */}
      <section className="py-16 bg-white dark:bg-zinc-900 border-t border-zinc-200/60 dark:border-zinc-800">
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                <span>Gợi ý theo diện tích nhà bạn</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
                Giải Pháp Quy Hoạch Vườn Đô Thị
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md">
              Chọn không gian phù hợp với ngôi nhà bạn để xem hướng dẫn bố trí chậu trồng, ánh sáng và chế độ dinh dưỡng tối ưu.
            </p>
          </div>

          {/* Space Tabs */}
          <div className="flex flex-wrap gap-3 mb-8">
            {GARDEN_SPACES.map((space) => {
              const Icon = space.icon;
              const isActive = activeSpaceTab === space.id;
              return (
                <button
                  key={space.id}
                  onClick={() => setActiveSpaceTab(space.id)}
                  className={`flex items-center gap-3 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${isActive
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
                    : "bg-slate-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-emerald-500"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{space.name}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${isActive
                      ? "bg-white/20 text-white"
                      : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                      }`}
                  >
                    {space.area}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Space Details */}
          {(() => {
            const currentSpace =
              GARDEN_SPACES.find((s) => s.id === activeSpaceTab) || GARDEN_SPACES[0];
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl p-6 sm:p-10 bg-slate-50/70 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700">
                <div className="lg:col-span-8 space-y-6">
                  <div>
                    <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
                      {currentSpace.name} ({currentSpace.area})
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                      {currentSpace.desc}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Nguyên tắc bố trí & Kỹ thuật canh tác:
                    </h4>
                    <ul className="space-y-2.5">
                      {currentSpace.solutions.map((sol, i) => (
                        <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{sol}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-2 text-xs">
                    <div className="flex items-center gap-2 text-zinc-500">
                      <Sun className="w-4 h-4 text-amber-500" />
                      <span>Thời gian cho thu hoạch: <strong className="text-zinc-800 dark:text-zinc-200">{currentSpace.harvestTime}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-center space-y-4">
                  <span className="text-3xl">🌿</span>
                  <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                    Bắt đầu với vật tư phù hợp
                  </h4>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Xem ngay các sản phẩm chuyên dụng trong danh mục {currentSpace.recommendedCategory}
                  </p>
                  <button
                    onClick={() => {
                      const found = categories.find((c) => c.name.includes(currentSpace.recommendedCategory.split(" ")[0]));
                      if (found) setSelectedCategoryId(found.id);
                      scrollToCatalog();
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    Xem sản phẩm trong Carousel
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 5. Weather & Seasonal Planting Advisor — Chỉ hiển thị khi khách hàng đã đăng nhập và cá nhân hóa theo khu vườn của tài khoản đó */}
      {isAuthenticated && user && (
        <section className="py-16 w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>Thời tiết & Thời vụ nông nghiệp</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
              Cảnh Báo Tưới Cây & Lịch Mùa Vụ Thực Tế
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2">
              Phân tích trực tiếp nhiệt độ, độ ẩm, tia UV tại khu vực vườn của <strong>{user.fullName}</strong> để nhắc lịch tưới nước an toàn và gợi ý giống cây dễ nảy mầm nhất
            </p>
          </div>

          <WeatherSeasonalAdvisor
            variant="home"
            activeCropNames={userCropNames}
            onSelectProductKeyword={(kw) => {
              setSelectedCategoryId(null);
              setSearchKeyword(kw);
              scrollToCatalog();
              toast.info("Đã lọc theo mùa vụ", `Đang hiển thị sản phẩm gợi ý cho "${kw}".`);
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SEASONAL_CROPS.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {item.season}
                  </span>
                  <span className="text-xs font-medium text-zinc-400">{item.temp}</span>
                </div>

                <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                  {item.crop}
                </h3>

                <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Ánh sáng: {item.sunlight}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Droplets className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">Lưu ý: {item.tip}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Quick View / Variant Selection Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {quickViewProduct.categoryName}
                </span>
                {quickViewProduct.tag && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                    {quickViewProduct.tag}
                  </span>
                )}
              </div>
              <button
                onClick={() => setQuickViewProduct(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                {/* Image preview */}
                <div className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 relative">
                  <img
                    src={quickViewProduct.imageUrl || DEFAULT_FALLBACK_IMG}
                    alt={quickViewProduct.name}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_FALLBACK_IMG;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info & Variants */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">
                      {quickViewProduct.name}
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center text-amber-500 text-xs font-bold">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400 mr-1" />
                        <span>{quickViewProduct.rating.toFixed(1)}</span>
                      </div>
                      <span className="text-xs text-zinc-400">
                        ({quickViewProduct.reviewCount} đánh giá)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                      {formatVND(selectedVariant ? selectedVariant.price : quickViewProduct.price)}
                    </span>
                    {quickViewProduct.originalPrice && (
                      <span className="text-sm text-zinc-400 line-through">
                        {formatVND(quickViewProduct.originalPrice)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {quickViewProduct.description}
                  </p>

                  {/* Variant Selection */}
                  {quickViewProduct.variants && quickViewProduct.variants.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Quy cách đóng gói:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {quickViewProduct.variants.map((v) => {
                          const isSelected = selectedVariant?.id === v.id;
                          return (
                            <button
                              key={v.id}
                              onClick={() => setSelectedVariant(v)}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${isSelected
                                ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 ring-2 ring-emerald-500/30"
                                : "border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-emerald-400"
                                }`}
                            >
                              <div>{v.variantName}</div>
                              <div className="text-[10px] text-zinc-500 mt-0.5">
                                {formatVND(v.price)} • Còn {v.stockQuantity}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Quantity selector */}
                  <div className="flex items-center gap-3 pt-2">
                    <label className="text-xs font-bold text-zinc-500">Số lượng:</label>
                    <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-800">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-bold text-zinc-800 dark:text-zinc-200">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => q + 1)}
                        className="p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Usage Instruction */}
              {quickViewProduct.usageInstruction && (
                <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-zinc-800/60 border border-emerald-100 dark:border-zinc-700/60 space-y-1.5">
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    <span>Hướng dẫn gieo trồng & Sử dụng chuẩn kỹ thuật:</span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {quickViewProduct.usageInstruction}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4 bg-zinc-50/50 dark:bg-zinc-900/50">
              <div>
                <span className="text-[11px] text-zinc-400">Tổng thanh toán:</span>
                <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                  {formatVND(
                    (selectedVariant ? selectedVariant.price : quickViewProduct.price) * quantity
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuickViewProduct(null)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  onClick={() =>
                    handleAddToCart(quickViewProduct, selectedVariant, quantity)
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Thêm vào giỏ hàng</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
