"use client";

import React, { useState, use, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useProductDetailQuery, useProductsQuery } from "@/hooks/useProductsQuery";
import { ProductVariantItem, ProductItem } from "@/types";
import { toast } from "@/components/ui/Toast";
import {
  ProductGallery,
  ProductInfo,
  ProductSpecsTabs,
  ProductReviews,
  ProductRelated,
  ProductStickyBar,
  ProductComboModal,
} from "@/components/product-detail";
import {
  ProductCompareModal,
  ProductQuickViewModal,
} from "@/components/products";
import { decodeProductId, encodeProductId } from "@/lib/productToken";
import { useWishlistStore } from "@/stores/useWishlistStore";
import { useCartStore } from "@/stores/useCartStore";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);
  const resolvedProductId = decodeProductId(id);
  const { data: product, isLoading, isError } = useProductDetailQuery(resolvedProductId);
  const { data: allProducts = [] } = useProductsQuery({ limit: 12 });

  // Selected variant state
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantItem | null>(null);

  // Favorites state from persistent Zustand store
  const { favorites, toggleFavorite, isFavorite } = useWishlistStore();

  // Product Comparison state
  const [comparedProducts, setComparedProducts] = useState<ProductItem[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Quick View modal state
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);

  // Combo Packages modal state
  const [isComboModalOpen, setIsComboModalOpen] = useState<boolean>(false);

  // Dynamic Island Sticky Bar scroll visibility state
  const [isStickyVisible, setIsStickyVisible] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsStickyVisible(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-rewrite URL to safe product token (prd_...) without reloading
  useEffect(() => {
    if (product?.id && typeof window !== "undefined") {
      const token = encodeProductId(product.id);
      if (id !== token) {
        window.history.replaceState(null, "", `/products/${token}`);
      }
    }
  }, [product?.id, id]);

  // Sync selected variant when product loads
  useEffect(() => {
    if (product && product.variants?.length > 0) {
      setSelectedVariant(product.variants[0]);
    } else {
      setSelectedVariant(null);
    }
  }, [product]);

  // Cross-sell bundle products: 2 items complementary from other categories
  const bundleItems = React.useMemo(() => {
    if (!product || !allProducts.length) return [];
    const others = allProducts.filter(
      (p) => p.id !== product.id && p.categoryId !== product.categoryId
    );
    if (others.length >= 2) return others.slice(0, 2);
    return allProducts.filter((p) => p.id !== product.id).slice(0, 2);
  }, [product, allProducts]);

  const handleToggleFavorite = (p: ProductItem) => {
    toggleFavorite(p.id, p.name);
  };

  const handleToggleCompare = (p: ProductItem) => {
    setComparedProducts((prev) => {
      const exists = prev.some((item) => item.id === p.id);
      if (exists) {
        toast.info("Đã bỏ so sánh", `Đã xóa ${p.name} khỏi danh sách so sánh.`);
        return prev.filter((item) => item.id !== p.id);
      }
      if (prev.length >= 4) {
        toast.warning("Giới hạn so sánh", "Bạn chỉ có thể so sánh tối đa 4 sản phẩm cùng lúc.");
        return prev;
      }
      toast.success("Đã thêm vào so sánh", `Đã thêm ${p.name} vào danh sách so sánh.`);
      return [...prev, p];
    });
  };

  const handleOpenCurrentProductCompare = () => {
    if (!product) return;
    setComparedProducts((prev) => {
      if (!prev.some((item) => item.id === product.id)) {
        if (prev.length >= 4) {
          toast.warning("Giới hạn so sánh", "Danh sách đã có 4 sản phẩm. Vui lòng bỏ bớt để thêm.");
          return prev;
        }
        return [...prev, product];
      }
      return prev;
    });
    setIsCompareModalOpen(true);
  };

  const handleAddToCart = (
    qty: number = 1,
    item?: ProductItem,
    variant?: ProductVariantItem | null
  ) => {
    const target = item || product;
    if (!target) return;
    const targetVariant =
      variant !== undefined ? variant : !item ? selectedVariant : null;

    // Immediately update reactive cart store
    useCartStore.getState().addItem(target, targetVariant, qty);

    const vName = targetVariant ? ` (${targetVariant.variantName})` : "";
    toast.success(
      "Đã thêm vào giỏ hàng",
      `${qty}x ${target.name}${vName} đã được thêm thành công.`
    );
  };

  const handleBuyNow = (qty: number = 1) => {
    if (!product) return;
    useCartStore.getState().addItem(product, selectedVariant, qty);
    const vName = selectedVariant ? ` (${selectedVariant.variantName})` : "";
    toast.success(
      "Đang chuyển đến thanh toán",
      `${qty}x ${product.name}${vName} đã sẵn sàng trong đơn hàng.`
    );
    router.push("/cart");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1720px] mx-auto space-y-8 animate-pulse">
          <div className="h-4 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-zinc-200 dark:border-zinc-800">
            <div className="lg:col-span-6 aspect-square bg-zinc-200 dark:bg-zinc-800 rounded-3xl" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-6 w-1/4 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
              <div className="h-10 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
              <div className="h-6 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              <div className="h-24 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
              <div className="h-12 w-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 flex items-center justify-center p-4">
        <div className="text-center bg-white dark:bg-zinc-900 rounded-3xl p-10 border border-zinc-200 dark:border-zinc-800 max-w-md space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 mx-auto flex items-center justify-center font-bold text-xl">
            !
          </div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Không tìm thấy sản phẩm
          </h2>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Sản phẩm có thể đã hết mùa vụ, ngừng phân phối hoặc đường link không tồn tại.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/25"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại cửa hàng</span>
          </Link>
        </div>
      </div>
    );
  }

  // Calculate discount percentage accurately based on real database prices
  const currentPrice = selectedVariant?.price || product.price || product.minPrice || 0;
  const originalPrice =
    selectedVariant?.originalPrice && selectedVariant.originalPrice > currentPrice
      ? selectedVariant.originalPrice
      : product.originalPrice && product.originalPrice > currentPrice
      ? product.originalPrice
      : null;
  const discountPct =
    originalPrice && originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 space-y-10">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 overflow-x-auto no-scrollbar whitespace-nowrap py-1"
        >
          <Link href="/" className="hover:text-emerald-600 transition-colors">
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
          <Link href="/products" className="hover:text-emerald-600 transition-colors">
            Cửa hàng nông nghiệp
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
          <Link
            href={`/products?categoryId=${product.categoryId}`}
            className="hover:text-emerald-600 font-semibold transition-colors text-emerald-600 dark:text-emerald-400"
          >
            {product.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
          <span className="text-zinc-800 dark:text-zinc-200 truncate max-w-xs font-medium">
            {product.name}
          </span>
        </nav>

        {/* Hero Section: Gallery (Left) & Product Info + Buy Together Bundle (Right) */}
        <section className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-10 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Gallery: Multi-images, zoom on hover, lightbox */}
            <div className="lg:col-span-6">
              <ProductGallery product={product} discountPct={discountPct} />
            </div>

            {/* Product Information, CTAs & Frequently Bought Together Bundle */}
            <div className="lg:col-span-6">
              <ProductInfo
                product={product}
                selectedVariant={selectedVariant}
                bundleItems={bundleItems}
                onSelectVariant={setSelectedVariant}
                onAddToCart={(qty, targetProd) => handleAddToCart(qty, targetProd)}
                onBuyNow={(qty) => handleBuyNow(qty)}
                isFav={isFavorite(product.id)}
                onToggleFav={() => toggleFavorite(product.id, product.name)}
                onToggleCompare={handleOpenCurrentProductCompare}
                isCompared={comparedProducts.some((c) => c.id === product.id)}
                onOpenComboModal={() => setIsComboModalOpen(true)}
              />
            </div>
          </div>
        </section>

        {/* Specifications, Botanical Cultivation Guide, Tabs */}
        <section>
          <ProductSpecsTabs product={product} />
        </section>

        {/* Customer Reviews & Ratings breakdown */}
        <section>
          <ProductReviews product={product} />
        </section>

        {/* Related Products & Cross-sell Botanical Bundle */}
        <section>
          <ProductRelated
            currentProduct={product}
            allProducts={allProducts}
            favorites={favorites}
            comparedProducts={comparedProducts}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onOpenQuickView={(p) => setQuickViewProduct(p)}
            onAddToCart={(p) => handleAddToCart(1, p)}
          />
        </section>
      </div>

      {/* Product Comparison Modal with in-modal product addition */}
      <ProductCompareModal
        isOpen={isCompareModalOpen}
        comparedProducts={comparedProducts}
        allProducts={allProducts}
        onClose={() => setIsCompareModalOpen(false)}
        onAddToCart={(p) => handleAddToCart(1, p)}
        onAddProductToCompare={handleToggleCompare}
        onRemoveProduct={(p) => setComparedProducts((prev) => prev.filter((i) => i.id !== p.id))}
      />

      {/* Quick View Modal for Related Products */}
      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p, v, q) => handleAddToCart(q || 1, p, v)}
      />

      {/* Product Combo Packages Modal */}
      {product && (
        <ProductComboModal
          isOpen={isComboModalOpen}
          onClose={() => setIsComboModalOpen(false)}
          currentProduct={product}
          allProducts={allProducts}
          onAddToCart={(p, qty) => handleAddToCart(qty || 1, p)}
        />
      )}

      {/* Single Unified Dynamic Island (combines Product Actions + Comparison Status) */}
      <ProductStickyBar
        product={product}
        selectedVariant={selectedVariant}
        comparedProducts={comparedProducts}
        onRemoveComparedProduct={(p) => setComparedProducts((prev) => prev.filter((i) => i.id !== p.id))}
        onClearCompared={() => setComparedProducts([])}
        onOpenCompareModal={() => setIsCompareModalOpen(true)}
        isVisible={isStickyVisible}
        onAddToCart={() => handleAddToCart(1)}
        onBuyNow={() => handleBuyNow(1)}
      />
    </div>
  );
}
