import axios from "axios";
import type {
  Order,
  OrderFilter,
  OrderStats,
  Review,
  ReviewFilter,
  QA,
  QAFilter,
  PaginatedResponse,
  Product,
  ProductFilter,
  Category,
  User,
  UserFilter,
} from "@/types";

// Service URLs
const USER_SERVICE_URL = process.env.NEXT_PUBLIC_USER_SERVICE_URL || "http://localhost:8081";
const PRODUCT_SERVICE_URL = process.env.NEXT_PUBLIC_PRODUCT_SERVICE_URL || "http://localhost:8082";

// Create axios instances for each service
export const userApi = axios.create({
  baseURL: USER_SERVICE_URL,
  headers: { "Content-Type": "application/json" },
});

export const productApi = axios.create({
  baseURL: PRODUCT_SERVICE_URL,
  headers: { "Content-Type": "application/json" },
});

// Add token to requests for both APIs
const addAuthInterceptor = (instance: ReturnType<typeof axios.create>) => {
  instance.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("admin_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401 && typeof window !== "undefined") {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");
        document.cookie = "admin_token=; path=/; max-age=0; SameSite=Strict";
        window.location.href = "/login";
      }
      return Promise.reject(error);
    }
  );
};

addAuthInterceptor(userApi);
addAuthInterceptor(productApi);

// ==================== ORDER API ====================
export const orderApi = {
  list: async (filter?: OrderFilter): Promise<PaginatedResponse<Order>> => {
    const params = new URLSearchParams();
    if (filter?.status) params.append("status", filter.status);
    if (filter?.payment_status) params.append("payment_status", filter.payment_status);
    if (filter?.search) params.append("search", filter.search);
    if (filter?.date_from) params.append("date_from", filter.date_from);
    if (filter?.date_to) params.append("date_to", filter.date_to);
    if (filter?.page) params.append("page", filter.page.toString());
    if (filter?.limit) params.append("limit", filter.limit.toString());

    const { data } = await productApi.get(`/orders?${params.toString()}`);
    return data;
  },

  getById: async (id: number): Promise<Order> => {
    const { data } = await productApi.get(`/orders/${id}`);
    return data;
  },

  getStats: async (): Promise<OrderStats> => {
    const { data } = await productApi.get("/orders/stats");
    return data;
  },

  updateStatus: async (id: number, status: string): Promise<void> => {
    await productApi.put(`/orders/${id}/status`, { status });
  },

  getUserOrders: async (userId: number): Promise<PaginatedResponse<Order>> => {
    const { data } = await productApi.get(`/users/${userId}/orders`);
    return data;
  },
};

// ==================== REVIEW API ====================
export const reviewApi = {
  list: async (filter?: ReviewFilter): Promise<PaginatedResponse<Review>> => {
    const params = new URLSearchParams();
    if (filter?.status) params.append("status", filter.status);
    if (filter?.product_id) params.append("product_id", filter.product_id.toString());
    if (filter?.rating) params.append("rating", filter.rating.toString());
    if (filter?.page) params.append("page", filter.page.toString());
    if (filter?.limit) params.append("limit", filter.limit.toString());

    const { data } = await productApi.get(`/reviews?${params.toString()}`);
    return data;
  },

  getById: async (id: number): Promise<Review> => {
    const { data } = await productApi.get(`/reviews/${id}`);
    return data;
  },

  getByProduct: async (productId: number, page = 1, limit = 10): Promise<PaginatedResponse<Review>> => {
    const { data } = await productApi.get(`/products/${productId}/reviews?page=${page}&limit=${limit}`);
    return data;
  },

  updateStatus: async (id: number, status: string): Promise<void> => {
    await productApi.put(`/reviews/${id}/status`, { status });
  },

  addReply: async (id: number, reply: string): Promise<void> => {
    await productApi.post(`/reviews/${id}/reply`, { reply });
  },

  delete: async (id: number): Promise<void> => {
    await productApi.delete(`/reviews/${id}`);
  },
};

// ==================== Q&A API ====================
export const qaApi = {
  list: async (filter?: QAFilter): Promise<PaginatedResponse<QA>> => {
    const params = new URLSearchParams();
    if (filter?.status) params.append("status", filter.status);
    if (filter?.product_id) params.append("product_id", filter.product_id.toString());
    if (filter?.page) params.append("page", filter.page.toString());
    if (filter?.limit) params.append("limit", filter.limit.toString());

    const { data } = await productApi.get(`/qa?${params.toString()}`);
    return data;
  },

  getById: async (id: number): Promise<QA> => {
    const { data } = await productApi.get(`/qa/${id}`);
    return data;
  },

  getByProduct: async (productId: number, includePending = false): Promise<PaginatedResponse<QA>> => {
    const { data } = await productApi.get(`/products/${productId}/qa?include_pending=${includePending}`);
    return data;
  },

  answer: async (id: number, answer: string, answeredBy: number): Promise<void> => {
    await productApi.post(`/qa/${id}/answer`, { answer, answered_by: answeredBy });
  },

  delete: async (id: number): Promise<void> => {
    await productApi.delete(`/qa/${id}`);
  },

  getPendingCount: async (): Promise<number> => {
    const { data } = await productApi.get("/qa/pending-count");
    return data.pending_count;
  },
};

// ==================== PRODUCT API ====================
export const productsApi = {
  list: async (filter?: ProductFilter): Promise<{ products: Product[]; total: number; page: number; page_size: number; total_pages: number }> => {
    const params = new URLSearchParams();
    if (filter?.category_id) params.append("category_id", filter.category_id.toString());
    if (filter?.status) params.append("status", filter.status);
    if (filter?.is_featured !== undefined) params.append("is_featured", filter.is_featured.toString());
    if (filter?.in_stock) params.append("in_stock", "true");
    if (filter?.min_price) params.append("min_price", filter.min_price.toString());
    if (filter?.max_price) params.append("max_price", filter.max_price.toString());
    if (filter?.search) params.append("q", filter.search);
    if (filter?.sort) params.append("sort", filter.sort);
    if (filter?.page) params.append("page", filter.page.toString());
    if (filter?.page_size) params.append("page_size", filter.page_size.toString());

    const { data } = await productApi.get(`/products?${params.toString()}`);
    return data;
  },

  getById: async (id: number): Promise<Product> => {
    const { data } = await productApi.get(`/products/${id}`);
    return data;
  },

  create: async (product: Partial<Product>): Promise<Product> => {
    const { data } = await productApi.post("/products", product);
    return data.product;
  },

  update: async (id: number, product: Partial<Product>): Promise<Product> => {
    const { data } = await productApi.put(`/products/${id}`, product);
    return data.product;
  },

  delete: async (id: number): Promise<void> => {
    await productApi.delete(`/products/${id}`);
  },
};

// ==================== CATEGORY API ====================
export const categoryApi = {
  list: async (): Promise<Category[]> => {
    const { data } = await productApi.get("/categories");
    return data.categories || data;
  },

  getById: async (id: number): Promise<Category> => {
    const { data } = await productApi.get(`/categories/${id}`);
    return data;
  },

  getRootCategories: async (): Promise<Category[]> => {
    const { data } = await productApi.get("/categories/root");
    return data.categories || data;
  },

  create: async (category: Partial<Category>): Promise<Category> => {
    const { data } = await productApi.post("/categories", category);
    return data.category;
  },

  update: async (id: number, category: Partial<Category>): Promise<Category> => {
    const { data } = await productApi.put(`/categories/${id}`, category);
    return data.category;
  },

  delete: async (id: number): Promise<void> => {
    await productApi.delete(`/categories/${id}`);
  },
};

// ==================== USER API ====================
export const usersApi = {
  list: async (filter?: UserFilter): Promise<PaginatedResponse<User>> => {
    const params = new URLSearchParams();
    if (filter?.role) params.append("role", filter.role);
    if (filter?.is_active !== undefined) params.append("is_active", filter.is_active.toString());
    if (filter?.search) params.append("search", filter.search);
    if (filter?.page) params.append("page", filter.page.toString());
    if (filter?.limit) params.append("page_size", filter.limit.toString());

    const { data } = await userApi.get(`/api/v1/users?${params.toString()}`);
    return data;
  },

  getById: async (id: number): Promise<User> => {
    const { data } = await userApi.get(`/api/v1/users/${id}`);
    return data;
  },

  getCurrentUser: async (): Promise<User> => {
    const { data } = await userApi.get("/api/v1/users/me");
    return data;
  },
};

// ==================== PRODUCT IMAGES API ====================
export const productImagesApi = {
  add: async (
    productId: number,
    data: { image_url: string; alt_text?: string }
  ) => {
    const { data: res } = await productApi.post(
      `/products/${productId}/images`,
      data
    );
    return res.image as { id: number; product_id: number; image_url: string; alt_text: string; display_order: number; is_primary: boolean };
  },

  remove: async (productId: number, imageId: number): Promise<void> => {
    await productApi.delete(`/products/${productId}/images/${imageId}`);
  },
};

// ==================== AUTH API ====================
export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    const { data } = await userApi.post("/api/v1/auth/login", { email, password });
    return data;
  },

  logout: async (): Promise<void> => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    document.cookie = "admin_token=; path=/; max-age=0; SameSite=Strict";
  },
};

// Legacy export for backward compatibility
export const api = productApi;
export default api;
