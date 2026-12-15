"use client";

import { Dropdown } from "@/components/shared/dropdown";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Clock, LayoutGrid, List, Languages, Crosshair, Loader2, MapPin, MessageCircle, Phone, Search, Sparkles, Star, Wallet, Wrench, X } from "lucide-react";
import { Stars } from "@/components/customer/stars";
import { TRADE_ICONS } from "@/components/customer/trade-icons";
import { api, sized } from "@/lib/client";
import { TradeCover } from "@/components/customer/trade-cover";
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

function useProFacts(pro: Pro) {
  const trade = tradeOf(pro.subCategory?.slug);
  const Ico = ICONS[trade?.icon || "Wrench"] || Wrench;
  const phone = (pro.contactPhone || "").replace(/[^\d+]/g, "");
  const attrs = pro.attributes || {};
  const photo = pro.images?.[0]?.url || "";
  const skills = String(attrs.skills || "").split(",").map((item) => item.trim()).filter(Boolean);
  const charge = pro.priceType === "contact" || !pro.price ? "Quote on request" : `${money(pro.price)}${attrs.charges ? ` ${String(attrs.charges).toLowerCase()}` : ""}`;
  const availableNow = String(attrs.availability || "") === "Available now";
  const topRated = (pro.ratingCount || 0) >= 3 && (pro.ratingAvg || 0) >= 4.5;
  const wa = `https://wa.me/${phone.replace(/^\+/, "")}?text=${encodeURIComponent(`Hi ${pro.contactName}, I found you on Town Port. I need a ${pro.subCategory?.name?.toLowerCase() || "service"}.`)}`;
  return { trade, Ico, phone, attrs, photo, skills, charge, availableNow, topRated, wa, color: trade?.color || "from-indigo-400 to-violet-600" };
}

function Avatar({ pro, size, round }: { pro: Pro; size: string; round?: boolean }) {
  const { photo, color, Ico } = useProFacts(pro);
  return (
    <div className="relative shrink-0">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={pro.contactName} loading="lazy" className={`${size} ${round ? "rounded-full" : "rounded-2xl"} object-cover shadow-lg ring-4 ring-card transition duration-500 group-hover:scale-105`} />
      ) : (
        <span className={`grid ${size} place-items-center ${round ? "rounded-full" : "rounded-2xl"} bg-gradient-to-br ${color} text-3xl font-extrabold text-white shadow-lg ring-4 ring-card`}>{pro.contactName.slice(0, 1)}</span>
      )}
      <span className={`absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br ${color} text-white shadow ring-2 ring-card`}><Ico className="h-4 w-4" /></span>
    </div>
  );
}

function RatingLine({ pro }: { pro: Pro }) {
  return (
    <Link href={`/ad/${pro.slug}#reviews`} className="inline-flex items-center gap-1.5 text-[12px] hover:underline">
      {pro.ratingCount ? <><Stars value={pro.ratingAvg || 0} size="h-3.5 w-3.5" /><span className="text-sm font-bold">{(pro.ratingAvg || 0).toFixed(1)}</span><span className="text-sm text-muted-foreground">({pro.ratingCount})</span></> : <span className="text-muted-foreground">No reviews yet</span>}
    </Link>
  );
}

function Actions({ pro, compact }: { pro: Pro; compact?: boolean }) {
  const { phone, wa } = useProFacts(pro);
  return (
    <div className={`grid gap-2 ${compact ? "grid-cols-2 sm:grid-cols-1" : "grid-cols-[1fr_1fr_auto]"}`}>
      {phone ? (
        <a href={`tel:${phone}`} className="btn-shine inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground 2xl:text-[15px] transition hover:scale-[1.03] active:scale-95"><Phone className="h-4 w-4" /> Call</a>
      ) : (
        <Link href={`/ad/${pro.slug}`} className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Contact</Link>
      )}
      {phone ? (
        <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-sm font-bold text-white 2xl:text-[15px] transition hover:scale-[1.03] active:scale-95"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
      ) : (
        <Link href={`/ad/${pro.slug}`} className="inline-flex items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold">View</Link>
      )}
      {!compact && <Link href={`/ad/${pro.slug}`} aria-label="View full profile" title="View full profile" className="grid h-9 w-9 place-items-center rounded-full border transition hover:border-primary hover:text-primary"><ArrowUpRight className="h-4 w-4" /></Link>}
    </div>
  );
}

/** Grid card: coloured cover, overlapping photo, rating, skills, quick facts and big call buttons. */
function ProCard({ pro, index }: { pro: Pro; index: number }) {
  const { Ico, attrs, skills, charge, availableNow, topRated, color } = useProFacts(pro);
  return (
    <motion.article initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: Math.min(index, 9) * 0.05, type: "spring", stiffness: 200, damping: 20 }} whileHover={{ y: -8 }} className="group relative flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-shadow duration-300 hover:shadow-glow">
      <span aria-hidden className={`pointer-events-none absolute inset-0 z-20 rounded-3xl opacity-0 ring-2 ring-inset ring-white/0 transition duration-300 group-hover:opacity-100 group-hover:ring-primary/40`} />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />
      <div className={`relative h-16 overflow-hidden bg-gradient-to-br ${color}`}>
        <span className="absolute inset-0 bg-gradient-to-br from-slate-900/45 via-slate-900/10 to-transparent" />
        <TradeCover slug={pro.subCategory?.slug || ""} />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {topRated ? <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold text-amber-600 shadow"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> Top rated</span> : <span />}
          {pro.distanceKm !== null && <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur"><MapPin className="h-3 w-3" /> {pro.distanceKm < 1 ? "< 1 km" : `${pro.distanceKm} km`}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3.5 pb-3.5">
        <div className="-mt-8 flex items-end justify-between gap-2">
          <Avatar pro={pro} size="h-16 w-16" round />
          {availableNow && <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span> Available now</span>}
        </div>
        <h3 className="mt-1.5 truncate font-display text-lg font-extrabold leading-tight 2xl:text-xl">{pro.contactName}</h3>
        <p className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary 2xl:text-[13px]"><BadgeCheck className="h-3.5 w-3.5" /> {pro.subCategory?.name || "Local pro"}</p>
        <div className="mt-1.5"><RatingLine pro={pro} /></div>
        <dl className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
          <div className="rounded-xl bg-muted/60 px-2.5 py-1.5"><dt className="flex items-center gap-1 text-[11px] text-muted-foreground"><Clock className="h-3 w-3" /> Experience</dt><dd className="truncate text-[13px] font-bold">{attrs.experience ? `${attrs.experience} yrs` : "Experienced"}</dd></div>
          <div className="rounded-xl bg-muted/60 px-2.5 py-1.5"><dt className="flex items-center gap-1 text-[11px] text-muted-foreground"><Wallet className="h-3 w-3" /> Charges</dt><dd className="truncate text-[13px] font-bold">{charge}</dd></div>
        </dl>
        <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0 text-primary" /> <span className="truncate">{String(attrs.service_area || pro.city)}</span></p>
        <div className="mt-auto pt-2.5"><Actions pro={pro} /></div>
      </div>
    </motion.article>
  );
}

const PRO_COLS = "lg:grid-cols-[minmax(0,2.4fr)_1.5fr_0.8fr_1.2fr_0.9fr_auto]";

/** List view: one slim table-style row per pro. */
function ProRow({ pro }: { pro: Pro; index?: number }) {
  const { attrs, charge, availableNow, topRated, phone, wa, color, photo, Ico } = useProFacts(pro);
  const place = String(attrs.service_area || pro.city);
  return (
    <div className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 px-3 py-2.5 transition-colors hover:bg-muted/60 sm:px-4 ${PRO_COLS}`}>
      <Link href={`/ad/${pro.slug}`} className="flex min-w-0 items-center gap-3">
        {photo ? <img src={photo} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br ${color} font-bold text-white`}>{pro.contactName.slice(0, 1)}</span>}
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold group-hover:text-primary">{pro.contactName}</span>
            {topRated && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />}
            {availableNow && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Now</span>}
          </span>
          <span className="flex items-center gap-1 truncate text-xs text-muted-foreground"><Ico className="h-3 w-3 shrink-0 text-primary" /> {pro.subCategory?.name || "Local pro"}<span className="lg:hidden"> · {charge}</span></span>
        </span>
      </Link>
      <span className="hidden items-center gap-1.5 truncate text-[13px] text-muted-foreground lg:flex"><MapPin className="h-3.5 w-3.5 shrink-0 text-primary" /> <span className="truncate">{place}{pro.distanceKm !== null ? ` · ${pro.distanceKm < 1 ? "<1" : pro.distanceKm} km` : ""}</span></span>
      <span className="hidden text-[13px] lg:block">{attrs.experience ? `${attrs.experience} yrs` : "—"}</span>
      <span className="hidden truncate text-[13px] font-semibold lg:block">{charge}</span>
      <span className="hidden text-[13px] lg:block">{pro.ratingCount ? <span className="inline-flex items-center gap-1 font-semibold"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {(pro.ratingAvg || 0).toFixed(1)} <span className="font-normal text-muted-foreground">({pro.ratingCount})</span></span> : <span className="text-muted-foreground">New</span>}</span>
      <span className="flex items-center justify-end gap-1.5">
        {phone && <a href={`tel:${phone}`} aria-label="Call" title="Call" className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground transition hover:scale-110"><Phone className="h-4 w-4" /></a>}
        {phone && <a href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp" className="grid h-8 w-8 place-items-center rounded-full bg-emerald-500 text-white transition hover:scale-110"><MessageCircle className="h-4 w-4" /></a>}
        <Link href={`/ad/${pro.slug}`} aria-label="View profile" title="View profile" className="grid h-8 w-8 place-items-center rounded-full border transition hover:border-primary hover:text-primary"><ArrowUpRight className="h-4 w-4" /></Link>
      </span>
    </div>
  );
}

function ProGrid({ view, items }: { view: string; items: Pro[] }) {
  if (view !== "grid") return <ProList items={items} />;
  return <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] 2xl:grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))]">{items.map((pro, index) => <ProCard key={pro.id} pro={pro} index={index} />)}</div>;
}

function ProList({ items }: { items: Pro[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
      <div className={`hidden gap-x-4 border-b bg-muted/50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground lg:grid ${PRO_COLS}`}>
        <span>Pro</span><span>Area</span><span>Experience</span><span>Charges</span><span>Rating</span><span className="text-right">Contact</span>
      </div>
      <div className="divide-y">{items.map((pro, index) => <ProRow key={pro.id} pro={pro} index={index} />)}</div>
    </div>
  );
}

export function ProsDirectory({ initial, counts, initialTrade = "" }: { initial: Pro[]; counts: Record<string, number>; initialTrade?: string }) {
  const [trade, setTrade] = useState(initialTrade);
  const [q, setQ] = useState("");
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [posLabel, setPosLabel] = useState("");
  const [radius, setRadius] = useState(25);
  const [topRated, setTopRated] = useState(false);
  const [view, setView] = useState<"grid" | "list">("list");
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
          <label className="inline-flex items-center gap-2 rounded-full border bg-background py-1.5 pl-3 pr-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="sr-only">Pick your area</span>
            <Dropdown bare aria-label="Pick your area" placeholder="Or pick your area" className="min-w-[10rem]" value={posLabel && AREAS.some((area) => area.name === posLabel) ? posLabel : ""} onChange={(event) => { const area = AREAS.find((item) => item.name === event.target.value); if (area) { setPos({ lat: area.lat, lng: area.lng }); setPosLabel(area.name); setGeoError(""); } else { setPos(null); setPosLabel(""); } }}>
              <option value="">Or pick your area</option>
              {AREAS.map((area) => <option key={area.name} value={area.name}>{area.name}</option>)}
            </Dropdown>
          </label>
          <button type="button" onClick={locate} disabled={locating} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold ${pos ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground"}`}>
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />} {pos ? "Location on" : "Find near me"}
          </button>
        </div>
        {geoError && !pos && <p className="mt-2 px-2 text-xs font-medium text-danger">{geoError}</p>}
        {pos && <p className="mt-2 flex items-center gap-1.5 px-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300"><MapPin className="h-4 w-4" /> Using {posLabel}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2 px-1 text-sm empty:hidden">
          {pos && (
            <>
              <span className="text-xs font-semibold text-muted-foreground">Within</span>
              {[5, 10, 25, 50].map((km) => <button key={km} type="button" onClick={() => setRadius(km)} className={`rounded-full border px-3 py-1 text-xs font-bold transition ${radius === km ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>{km} km</button>)}
              <button type="button" onClick={() => { setPos(null); setPosLabel(""); }} className="ml-1 text-xs font-semibold text-primary hover:underline">Clear location</button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[230px_1fr] lg:items-start">
      <nav aria-label="Trades" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:rounded-3xl lg:border lg:bg-card lg:p-2 lg:shadow-soft">
        <button type="button" onClick={() => pick("")} className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition lg:border-transparent ${trade === "" ? "border-primary bg-primary/10 text-primary" : "bg-card hover:bg-muted"}`}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white"><Sparkles className="h-4 w-4" /></span>
          <span className="min-w-0 flex-1 whitespace-nowrap text-[13px] font-bold">All pros</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{Object.values(counts).reduce((sum, value) => sum + value, 0)}</span>
        </button>
        {TRADES.map((item) => {
          const Ico = ICONS[item.icon] || Wrench;
          return (
            <button key={item.slug} type="button" onClick={() => pick(item.slug)} className={`group flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition lg:border-transparent ${trade === item.slug ? "border-primary bg-primary/10 text-primary" : "bg-card hover:bg-muted"}`}>
              <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-900 ring-1 ring-slate-700/50 dark:bg-white/10"><span aria-hidden className={`absolute inset-0.5 rounded-md bg-gradient-to-br ${item.color} opacity-30 blur-sm`} /><Ico strokeWidth={1.5} className={`relative h-4 w-4 ${item.accent}`} /></span>
              <span className="min-w-0 flex-1 whitespace-nowrap text-[13px] font-semibold lg:whitespace-normal lg:leading-tight">{item.name}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{counts[item.slug] || 0}</span>
            </button>
          );
        })}
      </nav>

      <div ref={listRef} className="min-w-0 scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold sm:text-2xl">{active ? `${active.name}s` : "Local pros"}{pos ? " near you" : ""}</h2>
          <p className="text-sm text-muted-foreground">{loading ? "Searching…" : `${items.length} ${items.length === 1 ? "result" : "results"}${pos ? ", nearest first" : ""}`}</p>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {active && <p className="mr-auto text-sm text-muted-foreground">{active.tip}</p>}
          <button type="button" onClick={() => setTopRated((value) => !value)} className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${topRated ? "border-amber-400 bg-amber-400/15 text-amber-700 dark:text-amber-300" : "hover:border-primary/40"}`}><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Top rated first</button>
          <div className="inline-flex rounded-full border p-1 text-xs font-bold">
            <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition ${view === "grid" ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary"}`}><LayoutGrid className="h-3.5 w-3.5" /> Grid</button>
            <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition ${view === "list" ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary"}`}><List className="h-3.5 w-3.5" /> List</button>
          </div>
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
              {nearItems.length > 0 && <ProGrid view={view} items={nearItems} />}
              {farItems.length > 0 && (
                <>
                  {pos && nearItems.length > 0 && <p className="mb-3 mt-8 text-sm font-bold text-muted-foreground">Also available in other areas</p>}
                  <ProGrid view={view} items={farItems} />
                </>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
}
