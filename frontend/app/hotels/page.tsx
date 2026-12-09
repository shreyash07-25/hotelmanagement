"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BedDouble, MapPin, Search, Star, X } from "lucide-react";
import { Hotel, getHotels, money } from "@/lib/api";
import PageTitle from "@/components/PageTitle";
import HotelImage from "@/components/HotelImage";
import { Empty, ErrorBox, Loading } from "@/components/States";

export default function HotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setHotels(await getHotels());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load hotels");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const q = query.trim().toLowerCase();
  const filtered = hotels.filter((h) => h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q));

  return (
    <div>
      <PageTitle title="Hotels" subtitle="Find the perfect stay for your next trip" />

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by hotel name or destination..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        />
      </div>

      {loading && <Loading text="Loading hotels..." />}
      {error && <ErrorBox message={error} onRetry={load} />}
      {!loading && !error && filtered.length === 0 && <Empty text={`No hotels match "${query}".`} />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((h) => (
          <div key={h.id} className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            <HotelImage src={h.image} alt={h.name} className="h-44 w-full" />
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{h.name}</h3>
                <span className="flex shrink-0 items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {h.rating}
                </span>
              </div>
              <p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" /> {h.location}</p>
              <p className="flex items-center gap-1 text-sm text-slate-500"><BedDouble className="h-4 w-4" /> {h.roomType}</p>
              <p className="pt-1 text-lg font-bold text-sky-700">
                {money(h.pricePerNight)} <span className="text-sm font-normal text-slate-500">/ night</span>
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setSelected(h)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  Details
                </button>
                <Link
                  href={`/bookings?hotelId=${h.id}`}
                  className="flex-1 rounded-lg bg-sky-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Book Now
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Details panel */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <HotelImage src={selected.image} alt={selected.name} className="h-52 w-full" />
              <button
                onClick={() => setSelected(null)}
                className="absolute right-3 top-3 rounded-full bg-white p-1.5 shadow hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-5">
              <h2 className="text-xl font-bold">{selected.name}</h2>
              <p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" /> {selected.location}</p>
              <p className="text-sm text-slate-700">{selected.description}</p>
              <p className="text-sm"><span className="font-medium">Room type:</span> {selected.roomType}</p>
              <p className="text-sm"><span className="font-medium">Rating:</span> {selected.rating} / 5</p>
              <div className="flex flex-wrap gap-2">
                {selected.amenities.map((a) => (
                  <span key={a} className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">{a}</span>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2">
                <p className="text-lg font-bold text-sky-700">
                  {money(selected.pricePerNight)} <span className="text-sm font-normal text-slate-500">/ night</span>
                </p>
                <Link
                  href={`/bookings?hotelId=${selected.id}`}
                  className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Book Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
