/**
 * VELOX API client
 * Wraps fetch() calls to the Django REST API at /api/v1/*
 * Handles JWT auth, token refresh, and typed responses.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// ─── Token storage helpers (browser only) ────────────────────────────────────

function getTokens() {
  if (typeof window === "undefined") return { access: null, refresh: null };
  return {
    access:  localStorage.getItem("velox_access"),
    refresh: localStorage.getItem("velox_refresh"),
  };
}

function setTokens(access: string, refresh: string) {
  localStorage.setItem("velox_access", access);
  localStorage.setItem("velox_refresh", refresh);
}

function clearTokens() {
  localStorage.removeItem("velox_access");
  localStorage.removeItem("velox_refresh");
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const { access } = getTokens();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (access) headers["Authorization"] = `Bearer ${access}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // Token expired — try refresh once
  if (res.status === 401 && retry) {
    const refreshed = await refreshTokens();
    if (refreshed) return apiFetch<T>(path, options, false);
    clearTokens();
    if (typeof window !== "undefined") window.location.href = "/";
    throw new Error("Session expired. Please log in again.");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    // DRF can return validation errors as { field: ["msg", ...], ... } — flatten them
    let message = body?.detail || body?.message;
    if (!message && body && typeof body === "object") {
      const msgs = Object.values(body).flat().filter(Boolean);
      if (msgs.length) message = (msgs as string[]).join(" ");
    }
    throw new ApiError(res.status, message || "Request failed", body);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

async function refreshTokens(): Promise<boolean> {
  const { refresh } = getTokens();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.access, data.refresh ?? refresh);
    return true;
  } catch {
    return false;
  }
}

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.status = status;
    this.body   = body;
    this.name   = "ApiError";
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const auth = {
  async register(data: { email: string; full_name: string; phone?: string; password: string; password2: string }) {
    const res = await apiFetch<{ data: User; access: string; refresh: string; message: string }>(
      "/api/v1/auth/register/",
      { method: "POST", body: JSON.stringify(data) },
    );
    setTokens(res.access, res.refresh);
    return res;
  },

  async login(email: string, password: string) {
    const res = await apiFetch<{ access: string; refresh: string }>(
      "/api/v1/auth/login/",
      { method: "POST", body: JSON.stringify({ email, password }) },
    );
    setTokens(res.access, res.refresh);
    return res;
  },

  async logout() {
    const { refresh } = getTokens();
    if (refresh) {
      await apiFetch("/api/v1/auth/logout/", {
        method: "POST",
        body: JSON.stringify({ refresh }),
      }).catch(() => {});
    }
    clearTokens();
  },

  async me(): Promise<User> {
    return apiFetch<User>("/api/v1/auth/me/");
  },

  async updateMe(data: Partial<User>): Promise<User> {
    return apiFetch<User>("/api/v1/auth/me/", { method: "PATCH", body: JSON.stringify(data) });
  },

  async uploadLicense(file: File): Promise<{ url: string }> {
    const { access } = getTokens();
    const formData = new FormData();
    formData.append("photo", file);
    const res = await fetch(`${API_BASE}/api/v1/auth/upload-license/`, {
      method: "POST",
      headers: access ? { Authorization: `Bearer ${access}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(res.status, body?.detail || "Upload failed", body);
    }
    return res.json();
  },

  isAuthenticated(): boolean {
    return Boolean(getTokens().access);
  },
};

// ─── Fleet ────────────────────────────────────────────────────────────────────

export const fleet = {
  async list(params?: Record<string, string | number>): Promise<PaginatedResponse<Car>> {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch<PaginatedResponse<Car>>(`/api/v1/cars/${qs}`, {}, false);
  },

  async get(id: string): Promise<Car> {
    return apiFetch<Car>(`/api/v1/cars/${id}/`, {}, false);
  },

  async create(data: CarCreatePayload): Promise<Car> {
    return apiFetch<Car>("/api/v1/cars/", { method: "POST", body: JSON.stringify(data) });
  },

  async update(id: string, data: Partial<CarCreatePayload>): Promise<Car> {
    return apiFetch<Car>(`/api/v1/cars/${id}/`, { method: "PATCH", body: JSON.stringify(data) });
  },

  async delete(id: string): Promise<void> {
    await apiFetch(`/api/v1/cars/${id}/`, { method: "DELETE" });
  },

  async uploadImage(file: File): Promise<{ url: string }> {
    const { access } = getTokens();
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${API_BASE}/api/v1/cars/upload-image/`, {
      method: "POST",
      headers: access ? { Authorization: `Bearer ${access}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(res.status, body?.detail || "Upload failed", body);
    }
    return res.json();
  },

  async availability(id: string, from: string, to: string) {
    return apiFetch<{ car_id: string; available: boolean; conflicts: unknown[] }>(
      `/api/v1/cars/${id}/availability/?from=${from}&to=${to}`,
      {},
      false,
    );
  },
};

// ─── Users (admin) ────────────────────────────────────────────────────────────

export const users = {
  async list(params?: Record<string, string | number>): Promise<PaginatedResponse<User>> {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch<PaginatedResponse<User>>(`/api/v1/auth/users/${qs}`);
  },
  async get(id: string): Promise<User> {
    return apiFetch<User>(`/api/v1/auth/users/${id}/`);
  },
  async update(id: string, data: Partial<User>): Promise<User> {
    return apiFetch<User>(`/api/v1/auth/users/${id}/`, { method: "PATCH", body: JSON.stringify(data) });
  },
};

// ─── Bookings ─────────────────────────────────────────────────────────────────

export const bookings = {
  async list(params?: Record<string, string>): Promise<PaginatedResponse<Booking>> {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return apiFetch<PaginatedResponse<Booking>>(`/api/v1/bookings/${qs}`);
  },

  async get(id: string): Promise<Booking> {
    return apiFetch<Booking>(`/api/v1/bookings/${id}/`);
  },

  async create(data: BookingCreatePayload): Promise<Booking> {
    return apiFetch<Booking>("/api/v1/bookings/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async cancel(id: string, reason?: string): Promise<void> {
    await apiFetch(`/api/v1/bookings/${id}/cancel/`, {
      method: "DELETE",
      body: JSON.stringify({ reason }),
    });
  },

  async updateStatus(id: string, status: string, extra?: object): Promise<Booking> {
    return apiFetch<Booking>(`/api/v1/bookings/${id}/status/`, {
      method: "PATCH",
      body: JSON.stringify({ status, ...extra }),
    });
  },
};

// ─── Chat ─────────────────────────────────────────────────────────────────────

export const chat = {
  async rooms(): Promise<PaginatedResponse<ChatRoom>> {
    return apiFetch<PaginatedResponse<ChatRoom>>("/api/v1/chat/rooms/");
  },

  async createRoom(subject?: string): Promise<ChatRoom> {
    return apiFetch<ChatRoom>("/api/v1/chat/rooms/", {
      method: "POST",
      body: JSON.stringify({ subject }),
    });
  },

  async messages(roomId: string, page = 1): Promise<PaginatedResponse<Message>> {
    return apiFetch<PaginatedResponse<Message>>(
      `/api/v1/chat/rooms/${roomId}/messages/?page=${page}`
    );
  },

  async sendMessage(roomId: string, content: string, type = "text"): Promise<Message> {
    return apiFetch<Message>(`/api/v1/chat/rooms/${roomId}/messages/`, {
      method: "POST",
      body: JSON.stringify({ room: roomId, content, message_type: type }),
    });
  },

  async markRead(roomId: string): Promise<void> {
    await apiFetch(`/api/v1/chat/rooms/${roomId}/read/`, { method: "POST" });
  },
};

// ─── Notifications ────────────────────────────────────────────────────────────

export const notifications = {
  async list(): Promise<PaginatedResponse<Notification>> {
    return apiFetch<PaginatedResponse<Notification>>("/api/v1/notifications/");
  },

  async markRead(id: string): Promise<Notification> {
    return apiFetch<Notification>(`/api/v1/notifications/${id}/read/`, { method: "PATCH" });
  },

  async markAllRead(): Promise<{ marked_read: number }> {
    return apiFetch("/api/v1/notifications/read-all/", { method: "POST" });
  },
};

// ─── Reviews ──────────────────────────────────────────────────────────────────

export const reviews = {
  async list(carId: string): Promise<PaginatedResponse<Review>> {
    return apiFetch<PaginatedResponse<Review>>(`/api/v1/cars/${carId}/reviews/`, {}, false);
  },

  async create(carId: string, data: { rating: number; comment: string }): Promise<Review> {
    return apiFetch<Review>(`/api/v1/cars/${carId}/reviews/`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// ─── Analytics (admin) ────────────────────────────────────────────────────────

export const analytics = {
  async overview() {
    return apiFetch<{ data: AnalyticsOverview }>("/api/v1/analytics/overview/");
  },

  async revenue(params?: { period?: "daily" | "monthly"; days?: number }) {
    const qs = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
    return apiFetch<{ data: RevenuePoint[] }>(`/api/v1/analytics/revenue/${qs}`);
  },

  async fleet() {
    return apiFetch<{ data: FleetUtilizationItem[] }>("/api/v1/analytics/fleet/");
  },

  async customers() {
    return apiFetch<{ data: CustomerAnalytics }>("/api/v1/analytics/customers/");
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: "customer" | "admin" | "manager" | "agent" | "accountant";
  license_number: string | null;
  license_expiry: string | null;
  license_verified: boolean;
  license_photo_url: string;
  loyalty_points: number;
  is_blacklisted: boolean;
  avatar_url: string;
  is_active: boolean;
  created_at: string;
  bookings_count?: number;
  total_spent?: number;
}

export interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  fuel_type: string;
  transmission: string;
  seats: number;
  doors: number;
  daily_rate: number;
  deposit_amount: number;
  status: "available" | "rented" | "maintenance" | "retired";
  images: string[];
  features: string[];
  license_plate: string;
  color: string;
  avg_rating: number | null;
  description: string;
  mileage: number;
}

export interface BookingUser {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  avatar_url: string;
  license_number: string | null;
  license_expiry: string | null;
  license_verified: boolean;
  license_photo_url: string;
}

export interface Booking {
  id: string;
  user: BookingUser;
  car: Car;
  pickup_date: string;
  return_date: string;
  actual_return_date: string | null;
  pickup_location: string;
  return_location: string;
  status: string;
  payment_status: string;
  total_amount: number;
  deposit_amount: number;
  add_ons: AddOn[];
  notes: string;
  duration_days: number;
  created_at: string;
}

export interface CarCreatePayload {
  name: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  fuel_type: string;
  transmission: string;
  seats: number;
  doors: number;
  daily_rate: number;
  deposit_amount: number;
  color: string;
  mileage: number;
  license_plate: string;
  description: string;
  features: string[];
  images: string[];
}

export interface BookingCreatePayload {
  car_id: string;
  pickup_date: string;
  return_date: string;
  pickup_location: string;
  return_location: string;
  add_ons?: AddOn[];
  notes?: string;
}

export interface AddOn {
  name: string;
  price_per_day: number;
}

export interface ChatRoom {
  id: string;
  user: User;
  admin: User | null;
  subject: string;
  status: "open" | "closed";
  last_message: Message | null;
  unread_count: number;
  updated_at: string;
}

export interface Message {
  id: string;
  room: string;
  sender: User;
  content: string;
  message_type: "text" | "image" | "file";
  file_url: string;
  is_read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  action_url: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AnalyticsOverview {
  bookings_this_month: number;
  revenue_this_month: number;
  pending_bookings: number;
  total_customers: number;
  fleet: Record<string, number>;
  total_cars: number;
  active_rentals: number;
  overdue_rentals: number;
  maintenance_cars: number;
  // Month-over-month trends (null when no prior month data)
  revenue_last_month: number;
  bookings_last_month: number;
  revenue_trend_pct: number | null;
  bookings_trend_pct: number | null;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
  bookings: number;
}

export interface FleetUtilizationItem {
  id: string;
  name: string;
  brand: string;
  model: string;
  status: string;
  daily_rate: number;
  total_bookings: number;
  avg_rating: number | null;
}

export interface Review {
  id: string;
  user: User;
  car: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface CustomerAnalytics {
  total_customers: number;
  active_customers: number;
  blacklisted: number;
  verified_license: number;
  top_customers: Array<{
    user__id: string;
    user__full_name: string;
    user__email: string;
    total_spend: number;
    bookings: number;
  }>;
}
