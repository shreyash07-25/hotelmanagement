"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Booking, cancelBooking, formatDate, getBookings, money } from "@/lib/api";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import { Empty, ErrorBox, Loading } from "@/components/States";

export default function ReservationsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await getBookings());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reservations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (b: Booking) => {
    if (!window.confirm(`Cancel booking ${b.id} at ${b.hotelName}?`)) return;
    setCancelling(b.id);
    setActionError("");
    try {
      const updated = await cancelBooking(b.id);
      setBookings((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Could not cancel booking");
    } finally {
      setCancelling(null);
    }
  };

  const cancelButton = (b: Booking) =>
    b.status === "Confirmed" ? (
      <button
        onClick={() => handleCancel(b)}
        disabled={cancelling === b.id}
        className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
      >
        {cancelling === b.id ? "Cancelling..." : "Cancel Booking"}
      </button>
    ) : (
      <span className="text-xs text-slate-400">—</span>
    );

  return (
    <div>
      <PageTitle title="My Reservations" subtitle="View and manage all your bookings" />

      {actionError && <div className="mb-4"><ErrorBox message={actionError} /></div>}
      {loading && <Loading text="Loading reservations..." />}
      {error && <ErrorBox message={error} onRetry={load} />}
      {!loading && !error && bookings.length === 0 && (
        <Empty text="You have no reservations yet.">
          <Link href="/hotels" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
            Browse Hotels
          </Link>
        </Empty>
      )}

      {!loading && !error && bookings.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Traveler</th>
                  <th className="px-4 py-3">Hotel</th>
                  <th className="px-4 py-3">Check-in</th>
                  <th className="px-4 py-3">Check-out</th>
                  <th className="px-4 py-3">Guests</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-medium">{b.id}</td>
                    <td className="px-4 py-3">{b.travelerName}</td>
                    <td className="px-4 py-3">{b.hotelName}</td>
                    <td className="px-4 py-3">{formatDate(b.checkIn)}</td>
                    <td className="px-4 py-3">{formatDate(b.checkOut)}</td>
                    <td className="px-4 py-3">{b.guests}</td>
                    <td className="px-4 py-3">{money(b.totalAmount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">{cancelButton(b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {bookings.map((b) => (
              <div key={b.id} className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{b.id}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-sm font-medium">{b.hotelName}</p>
                <p className="text-sm text-slate-500">{b.travelerName} · {b.guests} guest(s)</p>
                <p className="text-sm text-slate-500">{formatDate(b.checkIn)} → {formatDate(b.checkOut)}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-sky-700">{money(b.totalAmount)}</span>
                  {cancelButton(b)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
