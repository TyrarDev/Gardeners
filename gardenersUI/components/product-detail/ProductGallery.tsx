"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Maximize2, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { ProductItem } from "@/types";

interface ProductGalleryProps {
  product: ProductItem;
  discountPct: number;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  product,
  discountPct,
}) => {
  // Curate a set of multi-angle high-quality gallery images based on the product
  const primaryImg =
    product.imageUrl ||
    "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=800";

  // Contextual gallery images for botanical gardening
  const galleryImages = React.useMemo(() => {
    return [
      {
        url: primaryImg,
        title: "Bao bì chính hãng & Quy cách",
        tag: "Ảnh chính",
      },
      {
        url: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=800",
        title: "Chi tiết hạt giống / Chất đất hữu cơ tơi xốp",
        tag: "Cận cảnh",
      },
      {
        url: "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?q=80&w=800",
        title: "Tỷ lệ nảy mầm và phát triển thực tế tại vườn",
        tag: "Thực tế",
      },
      {
        url: "https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?q=80&w=800",
        title: "Thu hoạch & Kết quả năng suất cao",
        tag: "Thu hoạch",
      },
    ];
  }, [primaryImg]);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    setZoomPos({ x, y });
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
  };

  const activeImage = galleryImages[activeIndex] || galleryImages[0];

  return (
    <div className="space-y-4">
      {/* Main Image Display with Hover Zoom */}
      <div
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMoveZoom}
        className="group relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 select-none cursor-crosshair shadow-xs"
      >
        <Image
          src={activeImage.url}
          alt={`${product.name} - ${activeImage.title}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          style={
            isZoomed
              ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: "scale(2.2)",
                }
              : undefined
          }
          className="object-cover transition-transform duration-150 ease-out"
        />

        {/* Discount Badge */}
        {discountPct > 0 && (
          <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-black bg-rose-500 text-white shadow-lg shadow-rose-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>-{discountPct}%</span>
          </div>
        )}

        {/* Tag on current image */}
        <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-xl bg-black/50 text-white text-[11px] font-medium backdrop-blur-md">
          {activeImage.tag}
        </div>

        {/* Action Controls Overlay */}
        <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
          <div className="px-3 py-1 rounded-xl bg-black/60 text-white text-[11px] backdrop-blur-md">
            Hình ảnh {activeIndex + 1}/{galleryImages.length}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsLightboxOpen(true);
            }}
            className="pointer-events-auto p-2.5 rounded-2xl bg-white/90 dark:bg-zinc-900/90 hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 shadow-md backdrop-blur-md transition-all cursor-pointer hover:scale-105"
            title="Xem toàn màn hình"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Left/Right Nav Arrows */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200 shadow-md backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          aria-label="Hình trước"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200 shadow-md backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          aria-label="Hình tiếp theo"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Thumbnails Navigation Row */}
      <div className="grid grid-cols-4 gap-3">
        {galleryImages.map((img, idx) => {
          const isSelected = activeIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative aspect-square rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-slate-100 dark:bg-zinc-800 ${
                isSelected
                  ? "border-emerald-600 ring-4 ring-emerald-500/20 shadow-md scale-[1.02]"
                  : "border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-400 opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.title}
                fill
                sizes="120px"
                className="object-cover"
              />
              <span className="absolute bottom-1 left-1 right-1 text-[9px] font-bold py-0.5 px-1 bg-black/60 text-white rounded text-center truncate backdrop-blur-xs">
                {img.tag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lightbox / Fullscreen Modal */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Hình trước"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Hình kế tiếp"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="relative max-w-4xl max-h-[85vh] w-full aspect-square flex flex-col items-center">
            <div className="relative w-full h-full rounded-2xl overflow-hidden">
              <Image
                src={activeImage.url}
                alt={activeImage.title}
                fill
                className="object-contain"
                sizes="(max-width: 1200px) 90vw, 1000px"
              />
            </div>
            <div className="mt-4 text-center text-white/90 text-sm font-medium">
              {activeImage.title} ({activeIndex + 1}/{galleryImages.length})
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
