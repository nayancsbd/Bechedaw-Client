export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface PublicSellerSummary {
  id: string;
  name: string;
  businessName: string;
  image: string;
  avgRating: number;
  reviewCount: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
  createdAt: string;
}

export interface ListingItem {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  seller: PublicSellerSummary;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Array<{ path: string; message: string }>;
}
