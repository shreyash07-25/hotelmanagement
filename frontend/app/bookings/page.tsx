"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Booking, Hotel, createBooking, formatDate, getHotels, money, todayISO } from "@/lib/api";
import PageTitle from "@/components/PageTitle";
import { ErrorBox, Loading } from "@/components/States";

function BookingForm() {
  const params = useSearchParams();
  const preselected = params.get("hotelId") || "";

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [hotelId, setHotelId] = useState(preselected);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");

  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const loadHotels = async () => {
    setLoading(true);
    setLoadError("");
    try {
      setHotels(await getHotels());
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Failed to load hotels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels();
  }, []);

  const hotel = hotels.find((h) => String(h.id) === hotelId);
  const nights =
    checkIn && checkOut ? Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000) : 0;
  const total = hotel && nights > 0 ? hotel.pricePerNight * nights : 0;

  const validate = () => {
    const errs: string[] = [];
    if (!hotelId) errs.push("Please select a hotel.");
    if (!name.trim()) errs.push("Traveler name is required.");
    if (!email.trim()) errs.push("Email is required.");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push("Enter a valid email address.");
    if (!checkIn) errs.push("Check-in date is required.");
    else if (checkIn < todayISO()) errs.push("Check-in date cannot be in the past.");
    if (!checkOut) errs.push("Check-out date is required.");
    else if (checkIn && checkOut <= checkIn) errs.push("Check-out must be after check-in.");
    const g = Number(guests);
    if (!Number.isInteger(g) || g < 1 || g > 10) errs.push("Guests must be a whole number between 1 and 10.");
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;

    setSubmitting(true);
    try {
      const booking = await createBooking({
        hotelId: Number(hotelId),
        travelerName: name.trim(),
        email: email.trim(),
        checkIn,
        checkOut,
        guests: Number(guests),
      });
      setConfirmed(booking);
    } catch (err) {
      setErrors([err instanceof Error ? err.message : "Booking failed"]);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setConfirmed(null);
    setName("");
    setEmail("");
    setCheckIn("");
    setCheckOut("");
    setGuests("1");
    setErrors([]);
  };

  if (loading) return <Loading text="Loading hotels..." />;
  if (loadError) return <ErrorBox message={loadError} onRetry={loadHotels} />;

  if (confirmed) {
    return (
      <div className="mx-auto max-w-lg rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h2 className="mt-4 text-xl font-bold">Booking Confirmed!</h2>
        <p className="mt-1 text-sm text-slate-500">Thank you, {confirmed.travelerName}. Your stay is booked.</p>
        <p className="mt-5 text-sm text-slate-500">Booking ID</p>
        <p className="text-2xl font-bold text-sky-700">{confirmed.id}</p>
        <div className="mt-5 space-y-1 text-sm text-slate-700">
          <p>{confirmed.hotelName}</p>
          <p>{formatDate(confirmed.checkIn)} → {formatDate(confirmed.checkOut)} ({confirmed.nights} nights)</p>
          <p className="font-semibold">Total: {money(confirmed.totalAmount)}</p>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/reservations" className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700">
            View My Reservations
          </Link>
          <button onClick={reset} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium hover:bg-slate-50">
            Book Another
          </button>
        </div>
      </div>
    );
  }

  const input =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200";
  const label = "mb-1 block text-sm font-medium text-slate-700";

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
        {errors.length > 0 && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <ul className="list-inside list-disc space-y-0.5">
              {errors.map((er) => <li key={er}>{er}</li>)}
            </ul>
          </div>
        )}

        <div>
          <label className={label} htmlFor="hotel">Hotel</label>
          <select id="hotel" value={hotelId} onChange={(e) => setHotelId(e.target.value)} className={input}>
            <option value="">Select a hotel...</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>{h.name} — {h.location}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="name">Traveler name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="Jane Doe" />
          </div>
          <div>
            <label className={label} htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="jane@example.com" />
          </div>
          <div>
            <label className={label} htmlFor="checkin">Check-in</label>
            <input id="checkin" type="date" min={todayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label} htmlFor="checkout">Check-out</label>
            <input id="checkout" type="date" min={checkIn || todayISO()} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={input} />
          </div>
          <div>
            <label className={label} htmlFor="guests">Guests</label>
            <input id="guests" type="number" min={1} max={10} value={guests} onChange={(e) => setGuests(e.target.value)} className={input} />
          </div>
        </div>
      </div>

      {/* Price summary */}
      <div className="h-fit space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 className="font-semibold">Booking Summary</h3>
        {hotel ? (
          <>
            <p className="text-sm text-slate-600">{hotel.name}</p>
            <p className="text-sm text-slate-600">{hotel.roomType}</p>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-sm">
              <span>Price per night</span><span>{money(hotel.pricePerNight)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Nights</span><span>{nights > 0 ? nights : "-"}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-bold">
              <span>Total</span><span className="text-sky-700">{total ? money(total) : "-"}</span>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500">Select a hotel to see the price.</p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
        >
          {submitting ? "Booking..." : "Confirm Booking"}
        </button>
      </div>
    </form>
  );
}

export default function BookingsPage() {
  return (
    <div>
      <PageTitle title="Book a Hotel" subtitle="Fill in your details to reserve a room" />
      <Suspense fallback={<Loading />}>
        <BookingForm />
      </Suspense>
    </div>
  );
}
