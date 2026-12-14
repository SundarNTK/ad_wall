import { sized } from "@/lib/client";
import Link from "next/link";
import { Globe, MapPin } from "lucide-react";
import { money, type PlaceOpt } from "@/lib/pricing";

const KIND: Record<PlaceOpt["kind"], { label: string; tone: string }> = {
  site: { label: "Website", tone: "bg-sky-500" },
  flex: { label: "Flex banner", tone: "bg-amber-500" },
  billboard: { label: "Billboard", tone: "bg-rose-500" },
};

/** A bookable advertising space with its photo, place and daily rate. */
export function AdSpaceCard({ place, href = "/post" }: { place: PlaceOpt; href?: string }) {
  const kind = KIND[place.kind];
  return (
    <Link href={href} className="lift neon-border group relative block overflow-hidden rounded-3xl bg-slate-900 shadow-soft">
      <div className="relative aspect-[4/5] sm:aspect-[5/6]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {place.image && <img src={sized(place.image, 640)} alt={place.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow ${kind.tone}`}>{kind.label}</span>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="font-display text-lg font-extrabold leading-tight">{place.name}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-white/80">{place.kind === "site" ? <Globe className="h-3.5 w-3.5 shrink-0" /> : <MapPin className="h-3.5 w-3.5 shrink-0" />}<span className="truncate">{place.kind === "site" ? (place.locationName || "On the website") : `${place.locationName}${place.city ? `, ${place.city}` : ""}`}</span></p>
          <div className="mt-3 flex items-center justify-between">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-slate-900">{money(place.ratePerDay)}<span className="text-[11px] font-semibold text-slate-500"> / day</span></span>
            <span className="text-xs font-semibold text-white/90 transition group-hover:translate-x-1">Book now →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
