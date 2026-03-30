// User Types
export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  gender?: string;
  birthday?: string;
  first_name?: string;
  last_name?: string;
  role: 'customer' | 'admin';
  avatar_url?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  last_login?: string;
}

// Category Types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent_id?: number;
  image_url?: string;
  is_active: boolean;
  display_order: number;
  product_count?: number;
  children?: Category[];
  created_at?: string;
  updated_at?: string;
}

// Product Types
export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  alt_text?: string;
  is_primary: boolean;
  display_order: number;
}

export interface ProductTag {
  id: number;
  name: string;
  slug: string;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string;
  sku?: string;
  price: number;
  compare_at_price?: number;
  stock_quantity: number;
  is_active: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku?: string;
  short_description?: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  cost_per_item?: number;
  stock_quantity: number;
  low_stock_threshold: number;
  track_inventory: boolean;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  category_id?: number;
  category?: Category;
  images?: ProductImage[];
  variants?: ProductVariant[];
  tags?: ProductTag[];
  status: 'draft' | 'active' | 'archived';
  is_featured: boolean;
  view_count: number;
  sold_count: number;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  created_at?: string;
  updated_at?: string;
}

// Order Types
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  product_image?: string;
  variant_id?: number;
  variant_options?: string;
  sku?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at?: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  // Shipping info (matches backend fields)
  shipping_full_name: string;
  shipping_phone: string;
  shipping_province: string;
  shipping_district: string;
  shipping_ward: string;
  shipping_address: string;
  // Status
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  paid_at?: string;
  // Pricing
  subtotal: number;
  shipping_fee: number;
  discount_amount: number;
  coupon_code?: string;
  total: number; // Backend uses 'total' not 'total_amount'
  // Additional
  note?: string;
  cancelled_reason?: string;
  cancelled_at?: string;
  shipped_at?: string;
  delivered_at?: string;
  // Relations
  items?: OrderItem[];
  created_at?: string;
  updated_at?: string;
  // Joined data (may be added by backend in future)
  user_name?: string;
  user_email?: string;
}

export interface OrderStats {
  total_orders: number;
  total_revenue: number;
  pending_orders: number;
  processing_orders: number;
  shipped_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
}

// Review Types
export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  order_id?: number;
  rating: number;
  title?: string;
  content: string;
  images?: string; // JSON string of URLs from backend
  status: ReviewStatus;
  rejected_reason?: string;
  helpful_count: number;
  admin_reply?: string;
  admin_reply_at?: string;
  created_at?: string;
  updated_at?: string;
  // Joined data (may be added by backend in future)
  product?: Product;
  user_name?: string;
  product_name?: string;
  is_verified_purchase?: boolean;
}

export interface ProductRatingStats {
  average_rating: number;
  total_reviews: number;
  rating_distribution: Record<number, number>;
}

// Q&A Types
export type QAStatus = 'pending' | 'answered' | 'rejected';

export interface QA {
  id: number;
  product_id: number;
  user_id: number;
  question: string;
  answer?: string;
  status: QAStatus;
  answered_by?: number;
  answered_at?: string;
  helpful_count: number;
  created_at?: string;
  updated_at?: string;
  // Joined data (may be added by backend in future)
  product?: Product;
  user_name?: string;
  product_name?: string;
  answered_by_name?: string;
}

// Coupon Types
export interface Coupon {
  id: number;
  code: string;
  description?: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  max_discount?: number;
  min_order_value: number;
  max_uses?: number;
  max_uses_per_user: number;
  used_count: number;
  starts_at: string;
  expires_at: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// Dashboard Stats
export interface DashboardStats {
  total_products: number;
  total_orders: number;
  total_users: number;
  total_revenue: number;
  pending_orders: number;
  low_stock_products: number;
  recent_orders: Order[];
  top_products: Product[];
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Filter Types
export interface OrderFilter {
  status?: OrderStatus;
  payment_status?: PaymentStatus;
  user_id?: number;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ReviewFilter {
  status?: ReviewStatus;
  product_id?: number;
  user_id?: number;
  rating?: number;
  page?: number;
  limit?: number;
}

export interface QAFilter {
  status?: QAStatus;
  product_id?: number;
  page?: number;
  limit?: number;
}

export interface ProductFilter {
  category_id?: number;
  status?: string;
  is_featured?: boolean;
  in_stock?: boolean;
  min_price?: number;
  max_price?: number;
  search?: string;
  sort?: string;
  page?: number;
  page_size?: number;
}

export interface UserFilter {
  role?: string;
  is_active?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}
