"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Clock, Languages, Crosshair, Loader2, MapPin, MessageCircle, Phone, Search, Sparkles, Star, Wallet, Wrench, X } from "lucide-react";
import { Stars } from "@/components/customer/stars";
import { TRADE_ICONS } from "@/components/customer/trade-icons";
import { api } from "@/lib/client";
import { AREAS, TRADES } from "@/lib/trades";
import { money } from "@/lib/pricing";

const ICONS = TRADE_ICONS;

export type Pro = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  priceType: string;
  attributes: Record<string, string | number>;
  images?: { url: string }[];
  contactName: string;
  contactPhone: string;
  city: string;
  subCategory: { name: string; slug: string } | null;
  distanceKm: number | null;
  promoRank: number;
  views?: number;
  ratingAvg?: number;
  ratingCount?: number;
};

const tradeOf = (slug?: string) => TRADES.find((item) => item.slug === slug);

function ProCard({ pro, index }: { pro: Pro; index: number }) {
  const trade = tradeOf(pro.subCategory?.slug);
  const Ico = ICONS[trade?.icon || "Wrench"] || Wrench;
  const phone = (pro.contactPhone || "").replace(/[^\d+]/g, "");
  const waNumber = phone.replace(/^\+/, "");
  const attrs = pro.attributes || {};
  const photo = pro.images?.[0]?.url || "";
  const skills = String(attrs.skills || "").split(",").map((item) => item.trim()).filter(Boolean).slice(0, 4);
  const charge = pro.priceType === "contact" || !pro.price ? "Quote on request" : `${money(pro.price)}${attrs.charges ? ` ${String(attrs.charges).toLowerCase()}` : ""}`;
  return (
    <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.04 }} className="lift flex flex-col rounded-3xl border bg-card p-4 shadow-soft">
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={pro.contactName} loading="lazy" className="h-16 w-16 rounded-2xl object-cover shadow-md ring-2 ring-primary/20" />
          ) : (
            <span className={`grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br ${trade?.color || "from-indigo-400 to-violet-600"} text-3xl font-extrabold text-white shadow-md`}>{pro.contactName.slice(0, 1)}</span>
          )}
          <span className={`absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br ${trade?.color || "from-indigo-400 to-violet-600"} text-white ring-2 ring-card`}><Ico className="h-3.5 w-3.5" /></span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold leading-tight">{pro.contactName}</p>
          <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"><BadgeCheck className="h-3 w-3" /> {pro.subCategory?.name || "Local pro"}</p>
          <Link href={`/ad/${pro.slug}#reviews`} className="mt-1 flex items-center gap-1.5 text-[12px] hover:underline">
            {pro.ratingCount ? <><Stars value={pro.ratingAvg || 0} size="h-3.5 w-3.5" /><span className="font-bold">{(pro.ratingAvg || 0).toFixed(1)}</span><span className="text-muted-foreground">({pro.ratingCount})</span></> : <span className="text-muted-foreground">No reviews yet</span>}
          </Link>
        </div>
        {pro.distanceKm !== null && <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">{pro.distanceKm < 1 ? "< 1 km" : `${pro.distanceKm} km`}</span>}
      </div>
      <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{pro.description}</p>
      {skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{skills.map((skill) => <span key={skill} className="rounded-full border bg-muted/60 px-2.5 py-1 text-[11px] font-semibold">{skill}</span>)}</div>}
      <ul className="mt-3 grid gap-1.5 text-[13px]">
        <li className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 shrink-0 text-primary" /> {attrs.experience ? `${attrs.experience} years experience` : "Experienced"} · {String(attrs.availability || "Call to check")}</li>
        <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0 text-primary" /> <span className="truncate">{String(attrs.service_area || pro.city)}</span></li>
        {attrs.languages ? <li className="flex items-center gap-2"><Languages className="h-3.5 w-3.5 shrink-0 text-primary" /> {String(attrs.languages)}</li> : null}
        <li className="flex items-center gap-2 font-semibold"><Wallet className="h-3.5 w-3.5 shrink-0 text-primary" /> {charge}</li>
      </ul>
      <div className="mt-4 grid grid-cols-[1fr_1fr] gap-2">
        {phone ? (
          <a href={`tel:${phone}`} className="btn-shine inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground"><Phone className="h-4 w-4" /> Call</a>
        ) : (
          <Link href={`/ad/${pro.slug}`} className="inline-flex items-center justify-center rounded-full bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground">Contact</Link>
        )}
        {phone ? (
          <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi ${pro.contactName}, I found you on AdWall. I need a ${pro.subCategory?.name?.toLowerCase() || "service"}.`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500 px-3 py-2.5 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
        ) : (
          <Link href={`/ad/${pro.slug}`} className="inline-flex items-center justify-center rounded-full border px-3 py-2.5 text-sm font-semibold">View</Link>
        )}
      </div>
      <Link href={`/ad/${pro.slug}`} className="mt-2 text-center text-xs font-semibold text-primary hover:underline">View full profile</Link>
    </motion.article>
  );
}

export function ProsDirectory({ initial, counts, initialTrade = "" }: { initial: Pro[]; counts: Record<string, number>; initialTrade?: string }) {
  const [trade, setTrade] = useState(initialTrade);
  const [q, setQ] = useState("");
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [posLabel, setPosLabel] = useState("");
  const [radius, setRadius] = useState(25);
  const [topRated, setTopRated] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [items, setItems] = useState<Pro[]>(initial);
  const [loading, setLoading] = useState(false);
  const first = useRef(true);
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (nextTrade: string, nextQ: string, nextPos: { lat: number; lng: number } | null) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (nextTrade) params.set("trade", nextTrade);
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextPos) { params.set("lat", String(nextPos.lat)); params.set("lng", String(nextPos.lng)); }
    const result = await api<{ items: Pro[] }>(`/api/pros?${params}`);
    setItems(result.data?.items || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const timer = setTimeout(() => load(trade, q, pos), q ? 300 : 0);
    return () => clearTimeout(timer);
  }, [trade, q, pos, load]);

  /** Names the position for people: the closest known area and how far it is. */
  function describe(lat: number, lng: number) {
    const rad = (value: number) => (value * Math.PI) / 180;
    let best = AREAS[0];
    let bestKm = Infinity;
    for (const area of AREAS) {
      const h = Math.sin(rad(area.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(area.lat)) * Math.sin(rad(area.lng - lng) / 2) ** 2;
      const km = 6371 * 2 * Math.asin(Math.sqrt(h));
      if (km < bestKm) { best = area; bestKm = km; }
    }
    return bestKm <= 3 ? `near ${best.name}` : bestKm <= 60 ? `${Math.round(bestKm)} km from ${best.name}` : `${Math.round(bestKm)} km away from our listed areas`;
  }

  function locate() {
    setGeoError("");
    if (!navigator.geolocation) { setGeoError("Your browser cannot share its location. Pick your area from the list instead."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setGeoError("");
        setPos({ lat: latitude, lng: longitude });
        setPosLabel(`your location (${describe(latitude, longitude)}${accuracy ? `, accurate to ${accuracy > 1000 ? `${Math.round(accuracy / 1000)} km` : `${Math.round(accuracy)} m`}` : ""})`);
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        setGeoError(error.code === 1 ? "Location is blocked for this site. Click the lock icon in the address bar, allow Location, then tap the button again." : error.code === 3 ? "Finding your location took too long. Tap the button to try again, or pick your area." : "Your device could not work out its location. Check that location services are on, or pick your area.");
      },
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 },
    );
  }

  function pick(slug: string) {
    setTrade(slug);
    setTimeout(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const active = tradeOf(trade);
  const sorted = topRated ? [...items].sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0) || (b.ratingCount || 0) - (a.ratingCount || 0)) : items;
  const nearItems = pos ? sorted.filter((pro) => pro.distanceKm !== null && pro.distanceKm <= radius) : sorted;
  const farItems = pos ? sorted.filter((pro) => pro.distanceKm === null || pro.distanceKm > radius) : [];
  return (
    <div>
      <div className="rounded-3xl border bg-card p-3 shadow-soft sm:p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border bg-background px-4 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search a trade, name or area, e.g. plumber Lawspet" aria-label="Search local pros" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")}><X className="h-4 w-4 text-muted-foreground" /></button>}
          </label>
          <button type="button" onClick={locate} disabled={locating} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold ${pos ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground"}`}>
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />} {pos ? "Location on" : "Find near me"}
          </button>
        </div>
        {geoError && !pos && <p className="mt-2 px-2 text-xs font-medium text-danger">{geoError}</p>}
        {pos && <p className="mt-2 flex items-center gap-1.5 px-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300"><MapPin className="h-4 w-4" /> Using {posLabel}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-sm">
          <label className="inline-flex items-center gap-2 rounded-full border bg-background py-1.5 pl-3 pr-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="sr-only">Pick your area</span>
            <select value={posLabel && AREAS.some((area) => area.name === posLabel) ? posLabel : ""} onChange={(event) => { const area = AREAS.find((item) => item.name === event.target.value); if (area) { setPos({ lat: area.lat, lng: area.lng }); setPosLabel(area.name); setGeoError(""); } else { setPos(null); setPosLabel(""); } }} className="bg-transparent pr-1 text-sm font-medium outline-none">
              <option value="">Or pick your area</option>
              {AREAS.map((area) => <option key={area.name} value={area.name}>{area.name}</option>)}
            </select>
          </label>
          {pos && (
            <>
              <span className="text-xs font-semibold text-muted-foreground">Within</span>
              {[5, 10, 25, 50].map((km) => <button key={km} type="button" onClick={() => setRadius(km)} className={`rounded-full border px-3 py-1 text-xs font-bold transition ${radius === km ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>{km} km</button>)}
              <button type="button" onClick={() => { setPos(null); setPosLabel(""); }} className="ml-1 text-xs font-semibold text-primary hover:underline">Clear location</button>
            </>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
        <button type="button" onClick={() => pick("")} className={`rounded-2xl border p-3 text-center transition ${trade === "" ? "border-primary bg-primary/10" : "bg-card hover:border-primary/40"}`}>
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-600 text-white"><Sparkles className="h-5 w-5" /></span>
          <span className="mt-1.5 block text-[13px] font-bold">All pros</span>
          <span className="text-[11px] text-muted-foreground">{Object.values(counts).reduce((sum, value) => sum + value, 0)} listed</span>
        </button>
        {TRADES.map((item) => {
          const Ico = ICONS[item.icon] || Wrench;
          return (
            <button key={item.slug} type="button" onClick={() => pick(item.slug)} className={`rounded-2xl border p-3 text-center transition ${trade === item.slug ? "border-primary bg-primary/10" : "bg-card hover:border-primary/40"}`}>
              <span className={`mx-auto grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${item.color} text-white`}><Ico className="h-5 w-5" /></span>
              <span className="mt-1.5 block text-[13px] font-bold leading-tight">{item.name}</span>
              <span className="text-[11px] text-muted-foreground">{counts[item.slug] || 0} listed</span>
            </button>
          );
        })}
      </div>

      <div ref={listRef} className="mt-8 scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold sm:text-2xl">{active ? `${active.name}s` : "Local pros"}{pos ? " near you" : ""}</h2>
          <p className="text-sm text-muted-foreground">{loading ? "Searching…" : `${items.length} ${items.length === 1 ? "result" : "results"}${pos ? ", nearest first" : ""}`}</p>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {active && <p className="mr-auto text-sm text-muted-foreground">{active.tip}</p>}
          <button type="button" onClick={() => setTopRated((value) => !value)} className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${topRated ? "border-amber-400 bg-amber-400/15 text-amber-700 dark:text-amber-300" : "hover:border-primary/40"}`}><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Top rated first</button>
        </div>
        <AnimatePresence mode="popLayout">
          {items.length === 0 && !loading ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-3xl border border-dashed bg-card p-8 text-center">
              <p className="font-display text-lg font-bold">No {active ? active.name.toLowerCase() : "pros"} listed here yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Are you one? Be the first to list yourself, it is free.</p>
              <Link href={active ? `/post?trade=${active.slug}` : "/post"} className="btn-shine bg-aurora mt-4 inline-flex rounded-full px-5 py-2.5 text-sm font-bold text-white">List myself free</Link>
            </motion.div>
          ) : (
            <div key="list" className={loading ? "opacity-60" : ""}>
              {pos && nearItems.length > 0 && <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-bold text-emerald-700 dark:text-emerald-300"><MapPin className="h-4 w-4" /> {nearItems.length} within {radius} km of {posLabel}</p>}
              {pos && nearItems.length === 0 && items.length > 0 && (
                <div className="mb-4 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                  <p className="font-bold">No {active ? active.name.toLowerCase() : "pro"} within {radius} km of {posLabel}.</p>
                  <p className="mt-0.5">Here are the ones available in other areas, nearest first. You can also try a bigger distance.</p>
                </div>
              )}
              {nearItems.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{nearItems.map((pro, index) => <ProCard key={pro.id} pro={pro} index={index} />)}</div>}
              {farItems.length > 0 && (
                <>
                  {pos && nearItems.length > 0 && <p className="mb-3 mt-8 text-sm font-bold text-muted-foreground">Also available in other areas</p>}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{farItems.map((pro, index) => <ProCard key={pro.id} pro={pro} index={index} />)}</div>
                </>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
