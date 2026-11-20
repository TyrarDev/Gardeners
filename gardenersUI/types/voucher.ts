export interface VoucherItem {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "Percent" | "FixedAmount" | "FreeShip" | string;
  discountValue: number;
  minOrderValue: number;
  maxDiscountValue: number;
  startDate: string;
  endDate: string;
  isExpired: boolean;
  badgeText: string;
}

