// Small helper functions that call the Express backend with fetch.

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface Hotel {
  id: number;
  name: string;
  location: string;
  pricePerNight: number;
  rating: number;
  roomType: string;
  description: string;
  amenities: string[];
  image: string;
}

export interface Booking {
  id: string;
  hotelId: number;
  hotelName: string;
  travelerName: string;
  email: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  totalAmount: number;
  status: "Confirmed" | "Cancelled";
  createdAt: string;
}

export interface NewBooking {
  hotelId: number;
  travelerName: string;
  email: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running on port 5000.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data as T;
}

export const getHotels = () => request<Hotel[]>("/api/hotels");
export const getBookings = () => request<Booking[]>("/api/bookings");
export const createBooking = (b: NewBooking) =>
  request<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(b) });
export const cancelBooking = (id: string) =>
  request<Booking>(`/api/bookings/${id}`, { method: "PUT", body: JSON.stringify({ status: "Cancelled" }) });

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
