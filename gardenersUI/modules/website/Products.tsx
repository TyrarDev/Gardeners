"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Sprout, ShieldCheck, Sparkles, RotateCcw } from "lucide-react";
import { useProductsQuery } from "@/hooks/useProductsQuery";
import { useCategoriesQuery } from "@/hooks/useCategoriesQuery";
import { ProductItem, ProductVariantItem, CategoryItem } from "@/types";
import { toast } from "@/components/ui/Toast";
import {
  ProductCard,
  ProductFilters,
  PRICE_RANGES,
  ProductToolbar,
  SortOption,
  ViewMode,
  ProductQuickViewModal,
  ProductCompareBar,
  ProductCompareModal,
  ProductReviewModal,
  MobileFilterDrawer,
} from "@/components/products";

import { useWishlistStore } from "@/stores/useWishlistStore";
import { useCartStore } from "@/stores/useCartStore";
import { matchAnyField } from "@/lib/searchUtils";

// Ánh xạ dự phòng tên danh mục cha -> nhóm từ khóa danh mục con (đảm bảo đếm & lọc chuẩn 100% kể cả khi API cũ chưa nạp SubCategories)
const PARENT_SUBCATEGORY_KEYWORDS: Record<string, RegExp> = {
  "Hạt giống": /rau ăn lá|củ\s*&\s*quả|hoa\s*&\s*cây kiểng|rau gia vị|thảo mộc|hạt giống/i,
  "Đất trồng & Giá thể": /đất sạch|mụn\s*&\s*xơ dừa|xơ dừa|giá thể|đá khoáng|perlite|pumice|đất trồng/i,
  "Phân bón & Thuốc": /phân hữu cơ|trùn quế|phân bón|dịch chuối|phân tan chậm|thuốc sinh học|dầu neem/i,
  "Chậu & Dụng cụ": /chậu|khay ươm|terracotta|kéo cắt|tỉa nhánh|bình tưới|dụng cụ/i,
};

function productMatchesCategory(
  prod: ProductItem,
  targetCategoryId: string,
  categories: CategoryItem[]
): boolean {
  if (prod.categoryId === targetCategoryId) return true;

  const rootCat = categories.find((c) => c.id === targetCategoryId);
  if (rootCat) {
    if (rootCat.subCategories && rootCat.subCategories.length > 0) {
      return rootCat.subCategories.some((s) => s.id === prod.categoryId);
    }
    const fallbackRegex = PARENT_SUBCATEGORY_KEYWORDS[rootCat.name.trim()];
    if (fallbackRegex && prod.categoryName) {
      return fallbackRegex.test(prod.categoryName);
    }
  }

  return false;
}

export interface ProductsPageProps {
  initialCategoryId?: string;
}

export default function ProductsPage({ initialCategoryId }: ProductsPageProps = {}) {
  // --- States for Filtering & Searching ---
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialCategoryId && initialCategoryId !== "all" ? initialCategoryId : null
  );
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyCombos, setOnlyCombos] = useState<boolean>(false);
  const [onlyWishlist, setOnlyWishlist] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // --- States for Modals & Interactive Features ---
  const [comparedProducts, setComparedProducts] = useState<ProductItem[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);

  // Shared persistent Wishlist Store
  const { favorites, toggleFavorite } = useWishlistStore();

  // --- Fetch Backend Data ---
  const { data: categories = [] } = useCategoriesQuery();
  const {
    data: allProducts = [],
    isLoading: isLoadingProducts,
    isError: isErrorProducts,
    refetch,
  } = useProductsQuery({ limit: 60 });

  // Add to Compare
  const handleToggleCompare = (product: ProductItem) => {
    if (comparedProducts.some((p) => p.id === product.id)) {
      setComparedProducts(comparedProducts.filter((p) => p.id !== product.id));
      toast.info("Đã bỏ so sánh", `Đã xóa ${product.name} khỏi danh sách so sánh.`);
    } else {
      if (comparedProducts.length >= 4) {
        toast.warning("Tối đa 4 sản phẩm", "Bạn chỉ có thể so sánh cùng lúc tối đa 4 sản phẩm.");
        return;
      }
      setComparedProducts([...comparedProducts, product]);
      toast.success("Đã thêm so sánh", `Đã thêm ${product.name} vào danh sách so sánh.`);
    }
  };

  // Add to Cart
  const handleAddToCart = (product: ProductItem, variant?: ProductVariantItem | null, qty: number = 1) => {
    useCartStore.getState().addItem(product, variant, qty);
    const vName = variant ? ` (${variant.variantName})` : "";
    toast.success("Đã thêm vào giỏ hàng", `${qty}x ${product.name}${vName} đã được thêm thành công.`);
  };

  // --- Filter and Sort Logic ---
  const filteredProducts = useMemo(() => {
    return allProducts
      .filter((prod) => {
        if (searchQuery.trim()) {
          const match = matchAnyField(
            [
              prod.name,
              prod.description,
              prod.categoryName,
              ...(prod.variants?.map((v) => v.sku) || []),
              ...(prod.variants?.map((v) => v.variantName) || []),
            ],
            searchQuery
          );
          if (!match) return false;
        }

        if (selectedCategoryId) {
          if (!productMatchesCategory(prod, selectedCategoryId, categories)) {
            return false;
          }
        }

        const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
        if (range && range.id !== "all") {
          const price = prod.price || prod.minPrice || 0;
          if (price < range.min || price > range.max) return false;
        }

        if (minRating > 0 && (prod.rating || 0) < minRating) return false;
        if (onlyInStock && (prod.totalStock || 0) <= 0) return false;
        if (onlyCombos && !prod.isCombo) return false;
        if (onlyWishlist && !favorites.includes(prod.id)) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return (a.price || a.minPrice) - (b.price || b.minPrice);
        if (sortBy === "price-desc") return (b.price || b.minPrice) - (a.price || a.minPrice);
        if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
        if (sortBy === "newest") return b.id.localeCompare(a.id);
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      });
  }, [
    allProducts,
    categories,
    searchQuery,
    selectedCategoryId,
    selectedPriceRange,
    minRating,
    onlyInStock,
    onlyCombos,
    onlyWishlist,
    favorites,
    sortBy,
  ]);

  const activeCategory = useMemo(() => {
    if (!selectedCategoryId) return null;
    const direct = categories.find((c) => c.id === selectedCategoryId);
    if (direct) return direct;
    for (const parent of categories) {
      const sub = parent.subCategories?.find((s) => s.id === selectedCategoryId);
      if (sub) return { id: sub.id, name: `${parent.name} • ${sub.name}`, parentId: parent.id };
    }
    return null;
  }, [categories, selectedCategoryId]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(selectedCategoryId) ||
    selectedPriceRange !== "all" ||
    minRating > 0 ||
    onlyInStock ||
    onlyCombos ||
    onlyWishlist;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategoryId(null);
    setSelectedPriceRange("all");
    setMinRating(0);
    setOnlyInStock(false);
    setOnlyCombos(false);
    setOnlyWishlist(false);
    setSortBy("featured");
  };

  const filterProps = {
    categories,
    selectedCategoryId,
    onSelectCategory: setSelectedCategoryId,
    selectedPriceRange,
    onSelectPriceRange: setSelectedPriceRange,
    minRating,
    onSelectMinRating: setMinRating,
    onlyInStock,
    onToggleInStock: setOnlyInStock,
    onlyCombos,
    onToggleCombos: setOnlyCombos,
    onlyWishlist,
    onToggleWishlist: setOnlyWishlist,
    wishlistCount: favorites.length,
    totalProductsCount: allProducts.length,
    getCategoryProductCount: (catId: string) => {
      return allProducts.filter((p) => productMatchesCategory(p, catId, categories)).length;
    },
    hasActiveFilters,
    onResetFilters: resetFilters,
  };

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* 1. Header Banner & Breadcrumb */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200/80 dark:border-zinc-800 pt-8 pb-10">
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          <nav className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-3">
            <Link href="/" className="hover:text-emerald-600 transition-colors">
              Trang chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-zinc-800 dark:text-zinc-200 font-semibold">
              Cửa hàng Nông Nghiệp
            </span>
            {activeCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-emerald-600 font-bold">{activeCategory.name}</span>
              </>
            )}
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                <Sprout className="w-3.5 h-3.5" />
                <span>Nông Nghiệp Đô Thị & Vật Tư Làm Vườn</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                {activeCategory ? activeCategory.name : "Danh Mục Sản Phẩm Chính Hãng"}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
                Cung cấp đầy đủ hạt giống thuần chủng F1, đất sạch dinh dưỡng, phân bón hữu cơ và dụng cụ làm vườn tiêu chuẩn cao.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700">
                <span className="text-zinc-400 block text-[10px] font-medium uppercase">Sẵn có trong kho</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">{allProducts.length} Mặt hàng</span>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300">
                <span className="block text-[10px] font-medium uppercase text-emerald-600 dark:text-emerald-400">Cam kết chất lượng</span>
                <span className="font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% Nảy mầm
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Sidebar (3 cols) */}
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-3 sticky top-24">
            <ProductFilters {...filterProps} />
          </aside>

          {/* Main Product Catalog (9 cols) */}
          <main className="lg:col-span-9 xl:col-span-9 space-y-6">
            <ProductToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onOpenMobileFilter={() => setIsMobileFilterOpen(true)}
              hasActiveFilters={hasActiveFilters}
              activeCategory={activeCategory}
              selectedPriceRange={selectedPriceRange}
              minRating={minRating}
              onlyInStock={onlyInStock}
              onlyCombos={onlyCombos}
              onlyWishlist={onlyWishlist}
              onClearCategory={() => setSelectedCategoryId(null)}
              onClearPriceRange={() => setSelectedPriceRange("all")}
              onClearMinRating={() => setMinRating(0)}
              onClearInStock={() => setOnlyInStock(false)}
              onClearCombos={() => setOnlyCombos(false)}
              onClearWishlist={() => setOnlyWishlist(false)}
              onResetAll={resetFilters}
            />

            {/* Loading Skeletons */}
            {isLoadingProducts && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-96 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-5 animate-pulse flex flex-col justify-between"
                  >
                    <div className="aspect-square w-full rounded-2xl bg-slate-200 dark:bg-zinc-800 mb-4" />
                    <div className="space-y-2">
                      <div className="h-4 w-1/3 bg-slate-200 dark:bg-zinc-800 rounded-md" />
                      <div className="h-5 w-4/5 bg-slate-200 dark:bg-zinc-800 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {isErrorProducts && !isLoadingProducts && (
              <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-3xl p-8 text-center space-y-3">
                <p className="text-sm text-rose-700 dark:text-rose-300 font-bold">
                  Không thể tải danh sách sản phẩm từ máy chủ.
                </p>
                <button
                  onClick={() => refetch()}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thử tải lại dữ liệu</span>
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoadingProducts && !isErrorProducts && filteredProducts.length === 0 && (
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Không tìm thấy sản phẩm nào phù hợp
                </h3>
                <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                  Hãy thử thay đổi từ khóa tìm kiếm hoặc bấm nút đặt lại toàn bộ bộ lọc bên dưới để xem tất cả sản phẩm.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  Xóa toàn bộ bộ lọc
                </button>
              </div>
            )}

            {/* Product Grid / List Rendering */}
            {!isLoadingProducts && filteredProducts.length > 0 && (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {filteredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    viewMode={viewMode}
                    isFavorite={favorites.includes(prod.id)}
                    isCompared={comparedProducts.some((p) => p.id === prod.id)}
                    onToggleFavorite={(p) => toggleFavorite(p.id, p.name)}
                    onToggleCompare={handleToggleCompare}
                    onOpenQuickView={setQuickViewProduct}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Floating Compare Bar */}
      <ProductCompareBar
        comparedProducts={comparedProducts}
        onRemoveProduct={handleToggleCompare}
        onClearAll={() => setComparedProducts([])}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
      />

      {/* Modals & Drawers */}
      <ProductCompareModal
        isOpen={isCompareModalOpen}
        comparedProducts={comparedProducts}
        allProducts={allProducts}
        onClose={() => setIsCompareModalOpen(false)}
        onAddToCart={handleAddToCart}
        onAddProductToCompare={handleToggleCompare}
        onRemoveProduct={handleToggleCompare}
      />

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <ProductReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
      />

      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        {...filterProps}
      />
    </div>
  );
}
