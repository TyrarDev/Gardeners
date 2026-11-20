export interface OrderItemDetail {
  productName: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
}

export interface OrderItem {
  id: string;
  orderCode: string;
  createOrder: string;
  paidAt?: string | null;
  shipFee?: number;
  discount?: number;
  totalAmount: number;
  shipAddress?: string;
  itemsSummary: string;
  paymentMethod: string;
  paymentStatus: string;
  transactionRef?: string;
  orderStatus: string;
  items?: OrderItemDetail[];
}

export interface KeysetPaginatedResponse<T> {
  items: T[];
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
  totalCount: number;
}

export interface ApiResponseObject<T> {
  status: number;
  message: string;
  data: T | null;
}

