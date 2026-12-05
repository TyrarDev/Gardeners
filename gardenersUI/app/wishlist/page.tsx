"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Search,
  Filter,
  Grid,
  List,
  ArrowRight,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  PackageCheck,
  CheckCircle2,
  RotateCcw,
  Star,
  Layers,
} from "lucide-react";
import { useWishlistStore } from "@/stores/useWishlistStore";
import { useCartStore } from "@/stores/useCartStore";
import { useProductsQuery } from "@/hooks/useProductsQuery";
import { ProductItem } from "@/types";
import Select from "@/components/ui/Select";
import {
  ProductCard,
  ProductQuickViewModal,
  ProductCompareModal,
  ProductCompareBar,
} from "@/components/products";
import { toast } from "@/components/ui/Toast";
import ConfirmActionModal from "@/components/modals/ConfirmActionModal";
import { useFormatPrice } from "@/stores/useCurrencyStore";

export default function WishlistPage() {
  const formatVND = useFormatPrice();
  const [mounted, setMounted] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"recent" | "price-asc" | "price-desc" | "rating">("recent");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Interactive Modals
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [comparedProducts, setComparedProducts] = useState<ProductItem[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState<boolean>(false);

  // Stores
  const { favorites, savedProducts, toggleFavorite, removeFavorite, clearWishlist } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();

  // Load backend products
  const { data: allProducts = [], isLoading } = useProductsQuery({ limit: 100 });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter and match favorite products (merging API data + local cached data)
  const favoriteProducts: ProductItem[] = useMemo(() => {
    if (!mounted || favorites.length === 0) return [];

    // Map each favorite ID to its corresponding ProductItem
    const list: ProductItem[] = [];
    favorites.forEach((favId) => {
      // 1. Check in allProducts from API
      const fromApi = allProducts.find((p) => p.id === favId);
      if (fromApi) {
        list.push(fromApi);
      } else if (savedProducts[favId]) {
        // 2. Fallback to cached product in store
        list.push(savedProducts[favId]);
      }
    });

    return list;
  }, [mounted, favorites, allProducts, savedProducts]);

  // Extract unique categories from favorite products
  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    favoriteProducts.forEach((p) => {
      if (p.categoryName) cats.add(p.categoryName);
    });
    return Array.from(cats);
  }, [favoriteProducts]);

  // Apply search, category filter and sorting
  const filteredProducts = useMemo(() => {
    let result = [...favoriteProducts];

    // Filter by search keyword
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter((p) => p.categoryName === selectedCategory);
    }

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => (a.price || a.minPrice || 0) - (b.price || b.minPrice || 0));
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => (b.price || b.minPrice || 0) - (a.price || a.minPrice || 0));
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [favoriteProducts, searchQuery, selectedCategory, sortBy]);

  // Bulk: Add all items to cart
  const handleAddAllToCart = () => {
    if (favoriteProducts.length === 0) return;

    let addedCount = 0;
    favoriteProducts.forEach((prod) => {
      if (prod.totalStock > 0) {
        addToCart(prod, prod.variants?.[0] || null, 1);
        addedCount++;
      }
    });

    if (addedCount > 0) {
      toast.success(
        "Đã thêm vào giỏ hàng!",
        `Đã chuyển ${addedCount} sản phẩm yêu thích còn hàng vào giỏ.`
      );
    } else {
      toast.warning("Hết hàng", "Tất cả sản phẩm trong danh sách hiện đang tạm hết hàng.");
    }
  };

  // Compare toggling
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

  // Add single item to cart
  const handleAddToCart = (product: ProductItem) => {
    addToCart(product, product.variants?.[0] || null, 1);
    toast.success("Đã thêm vào giỏ hàng", `Đã thêm ${product.name} vào giỏ hàng của bạn.`);
  };

  if (!mounted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-zinc-500 mb-6">
        <Link href="/" className="hover:text-emerald-600 transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
          Sản phẩm yêu thích
        </span>
      </nav>

      {/* Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500/10 via-emerald-500/5 to-teal-500/10 border border-rose-500/20 dark:border-rose-500/10 p-6 sm:p-10 mb-8 backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-900 shadow-2xs">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>Bộ sưu tập yêu thích • {favorites.length} sản phẩm</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Sản phẩm yêu thích của bạn
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Nơi lưu trữ những hạt giống chất lượng, cây cảnh tươi tốt và phân bón hữu cơ bạn quan tâm để dễ dàng theo dõi giá và đặt mua bất kỳ lúc nào.
            </p>
          </div>

          {/* Bulk Action Buttons */}
          {favoriteProducts.length > 0 && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleAddAllToCart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 transition-all active:scale-[0.98] cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Thêm tất cả vào giỏ</span>
              </button>
              <button
                type="button"
                onClick={() => setIsClearModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-all cursor-pointer"
                title="Xóa toàn bộ"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Xóa tất cả</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {favoriteProducts.length === 0 ? (
        /* ========================================================= */
        /* EMPTY STATE */
        /* ========================================================= */
        <div className="text-center py-16 px-4 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 max-w-2xl mx-auto shadow-xl">
          <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto mb-5 shadow-inner">
            <Heart className="w-10 h-10 animate-pulse fill-rose-500/30" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
            Danh sách yêu thích đang trống
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mb-8 leading-relaxed">
            Bạn chưa lưu sản phẩm nào vào bộ sưu tập. Hãy khám phá các loại cây cảnh, hạt giống nảy mầm khỏe và vật tư làm vườn của Gardeners nhé!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/products"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition-all active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Khám phá cửa hàng ngay</span>
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 font-semibold text-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Về trang chủ</span>
            </Link>
          </div>

          {/* Featured Suggestion Section */}
          {allProducts.length > 0 && (
            <div className="mt-14 pt-10 border-t border-zinc-200 dark:border-zinc-800 text-left">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Gợi ý sản phẩm nổi bật dành cho bạn</span>
                  </h3>
                  <p className="text-xs text-zinc-500">Các sản phẩm bán chạy được nông gia yêu thích nhất</p>
                </div>
                <Link
                  href="/products"
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  <span>Xem tất cả</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {allProducts.slice(0, 4).map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    viewMode="grid"
                    isFavorite={favorites.includes(item.id)}
                    isCompared={comparedProducts.some((c) => c.id === item.id)}
                    onToggleFavorite={(p) => toggleFavorite(p.id, p.name, p)}
                    onToggleCompare={handleToggleCompare}
                    onOpenQuickView={(p) => setQuickViewProduct(p)}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ========================================================= */
        /* POPULATED WISHLIST GRID & TOOLBAR */
        /* ========================================================= */
        <div className="space-y-6">
          {/* Controls Filter & Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh trong danh sách yêu thích..."
                className="w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
              />
            </div>

            {/* Category Pills & Sorting Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Category selector */}
              {availableCategories.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selectedCategory === "all"
                        ? "bg-emerald-600 text-white shadow-2xs"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200"
                    }`}
                  >
                    Tất cả ({favoriteProducts.length})
                  </button>
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        selectedCategory === cat
                          ? "bg-emerald-600 text-white shadow-2xs"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              {/* Sort Selector */}
              <div className="w-44 sm:w-52 shrink-0">
                <Select
                  value={sortBy}
                  onChange={(val) => setSortBy(val as any)}
                  options={[
                    { value: "recent", label: "Mới thêm gần đây" },
                    { value: "price-asc", label: "Giá: Thấp đến cao" },
                    { value: "price-desc", label: "Giá: Cao đến thấp" },
                    { value: "rating", label: "Đánh giá cao nhất" },
                  ]}
                  size="sm"
                  searchable={false}
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-zinc-700 text-emerald-600 shadow-2xs"
                      : "text-zinc-400 hover:text-zinc-600"
                  }`}
                  title="Xem dạng lưới"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white dark:bg-zinc-700 text-emerald-600 shadow-2xs"
                      : "text-zinc-400 hover:text-zinc-600"
                  }`}
                  title="Xem dạng danh sách"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* No search results hint */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6">
              <Search className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Không tìm thấy sản phẩm yêu thích phù hợp với từ khóa &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="mt-3 text-xs text-emerald-600 font-bold hover:underline"
              >
                Xóa bộ lọc tìm kiếm
              </button>
            </div>
          ) : (
            /* Products Grid or List */
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
                  : "flex flex-col gap-4"
              }
            >
              <AnimatePresence>
                {filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.25 }}
                  >
                    <ProductCard
                      product={product}
                      viewMode={viewMode}
                      isFavorite={true}
                      isCompared={comparedProducts.some((c) => c.id === product.id)}
                      onToggleFavorite={(p) => removeFavorite(p.id, p.name)}
                      onToggleCompare={handleToggleCompare}
                      onOpenQuickView={(p) => setQuickViewProduct(p)}
                      onAddToCart={handleAddToCart}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* Quick View Interactive Modal */}
      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={(prod, variant, qty) => {
            addToCart(prod, variant, qty || 1);
            toast.success("Đã thêm vào giỏ hàng", `Đã thêm ${qty || 1} x ${prod.name} vào giỏ.`);
            setQuickViewProduct(null);
          }}
        />
      )}

      {/* Floating Product Compare Bar */}
      <ProductCompareBar
        comparedProducts={comparedProducts}
        onRemoveProduct={(p: ProductItem) => setComparedProducts(comparedProducts.filter((c) => c.id !== p.id))}
        onClearAll={() => setComparedProducts([])}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
      />

      {/* Product Compare Modal */}
      <ProductCompareModal
        isOpen={isCompareModalOpen}
        comparedProducts={comparedProducts}
        allProducts={allProducts}
        onClose={() => setIsCompareModalOpen(false)}
        onAddToCart={handleAddToCart}
        onAddProductToCompare={handleToggleCompare}
        onRemoveProduct={(p) => setComparedProducts(comparedProducts.filter((c) => c.id !== p.id))}
      />

      {/* Confirm Clear All Wishlist Modal */}
      <ConfirmActionModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={() => {
          clearWishlist();
          setIsClearModalOpen(false);
          toast.info(
            "Đã dọn danh sách yêu thích",
            "Toàn bộ sản phẩm đã được xóa khỏi danh sách yêu thích."
          );
        }}
        title="Xóa tất cả sản phẩm yêu thích?"
        description={
          <>
            Bạn có chắc chắn muốn xóa toàn bộ{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {favoriteProducts.length} sản phẩm
            </strong>{" "}
            khỏi danh sách yêu thích của mình không?
          </>
        }
        confirmText="Xóa tất cả"
        cancelText="Giữ lại"
      />
    </div>
  );
}
