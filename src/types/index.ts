export type CarCategory = "economy" | "premium" | "suv" | "luxury" | "van";
export type FuelType = "petrol" | "diesel" | "electric" | "hybrid";
export type Transmission = "auto" | "manual";
export type CarStatus = "available" | "rented" | "maintenance" | "retired";

export interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  category: CarCategory;
  fuel_type: FuelType;
  transmission: Transmission;
  seats: number;
  doors: number;
  daily_rate: number;
  deposit_amount: number;
  mileage: number;
  license_plate: string;
  status: CarStatus;
  features: string[];
  images: string[];
  rating?: number;
  reviews_count?: number;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled";

export interface Booking {
  id: string;
  user_id: string;
  car_id: string;
  car?: Car;
  pickup_date: string;
  return_date: string;
  pickup_location: string;
  return_location: string;
  status: BookingStatus;
  total_amount: number;
  deposit_paid: number;
  payment_status: "unpaid" | "partial" | "paid" | "refunded";
  notes?: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: "user" | "admin" | "manager";
  license_number?: string;
  license_verified: boolean;
  loyalty_points: number;
  is_blacklisted: boolean;
  avatar_url?: string;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  user_id: string;
  user?: User;
  status: "open" | "closed";
  last_message?: Message;
  unread_count: number;
  created_at: string;
}
