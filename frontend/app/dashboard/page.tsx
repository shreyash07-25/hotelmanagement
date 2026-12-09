"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, CalendarClock, CheckCircle2, ClipboardList } from "lucide-react";
import { Booking, formatDate, getBookings, getHotels, money, todayISO } from "@/lib/api";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import { Empty, ErrorBox, Loading } from "@/components/States";

export default function DashboardPage() {
  const [hotelCount, setHotelCount] = useState(0);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [hotels, bks] = await Promise.all([getHotels(), getBookings()]);
      setHotelCount(hotels.length);
      setBookings(bks);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading text="Loading dashboard..." />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const today = todayISO();
  const upcoming = bookings.filter((b) => b.status === "Confirmed" && b.checkIn >= today).length;
  const completed = bookings.filter((b) => b.status === "Confirmed" && b.checkOut < today).length;
  const recent = bookings.slice(0, 5);

  const stats = [
    { label: "Total Hotels", value: hotelCount, icon: Building2, color: "bg-sky-100 text-sky-600" },
    { label: "Total Bookings", value: bookings.length, icon: ClipboardList, color: "bg-indigo-100 text-indigo-600" },
    { label: "Upcoming Reservations", value: upcoming, icon: CalendarClock, color: "bg-amber-100 text-amber-600" },
    { label: "Completed Bookings", value: completed, icon: CheckCircle2, color: "bg-emerald-100 text-emerald-600" },
  ];

  return (
    <div>
      <PageTitle title="Dashboard" subtitle="Overview of your travel bookings" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className={`rounded-lg p-3 ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold">Recent Booking Activity</h2>
      {recent.length === 0 ? (
        <Empty text="No bookings yet." />
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Traveler</th>
                <th className="px-4 py-3">Hotel</th>
                <th className="px-4 py-3">Check-in</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-medium">{b.id}</td>
                  <td className="px-4 py-3">{b.travelerName}</td>
                  <td className="px-4 py-3">{b.hotelName}</td>
                  <td className="px-4 py-3">{formatDate(b.checkIn)}</td>
                  <td className="px-4 py-3">{money(b.totalAmount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
