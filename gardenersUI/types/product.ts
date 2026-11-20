export interface ProductVariantItem {
  id: string;
  productId: string;
  sku?: string | null;
  variantName: string;
  price: number;
  originalPrice?: number;
  stockQuantity: number;
}

export interface ProductItem {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  usageInstruction: string;
  isCombo: boolean;
  price: number;
  originalPrice?: number;
  minPrice: number;
  maxPrice: number;
  totalStock: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  images?: string[];
  tag?: string;
  variants: ProductVariantItem[];
}
