"use client";

import { useState } from "react";
import { Hotel as HotelIcon } from "lucide-react";

// Shows the hotel photo; falls back to a gradient with an icon if the image can't load.
export default function HotelImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-sky-400 to-indigo-500 text-white ${className}`}>
        <HotelIcon className="h-10 w-10" />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
