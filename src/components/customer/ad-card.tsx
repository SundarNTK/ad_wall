"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Eye, Flame, MapPin, Sparkles, Star } from "lucide-react";
import { priceLabel, when, sized } from "@/lib/client";
import { tierOf } from "@/lib/tiers";
import type { PublicAd } from "@/types";

export function AdCard({ ad, index = 0 }: { ad: PublicAd; index?: number }) {
  const image = ad.images?.[0]?.url;
  const isNew = ad.createdAt ? Date.now() - new Date(ad.createdAt).getTime() < 3 * 86400000 : false;
  const tier = tierOf(ad.promoRank);
  const isHot = (ad.views || 0) >= 50;
  return (
    <motion.article initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(index, 8) * 0.04 }} whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }} className={`flex h-full flex-col group spotlight overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow duration-300 hover:shadow-glow ${tier?.ring || ""}`} onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`); event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`); }}>
      <Link href={`/ad/${ad.slug}`} className="flex flex-1 flex-col">
        <div className="relative h-44 overflow-hidden bg-muted sm:h-48">
          {image ? <img src={sized(image, 560)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center bg-gradient-to-br from-primary/10 to-pink-400/10 text-sm text-muted-foreground">No photo</div>}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {tier && <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-md ${tier.badge}`}><Sparkles className="h-3 w-3" /> {tier.name}</span>}
            {isNew && <span className="rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow-md">New</span>}
            {isHot && <span className="badge-pulse inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-xs font-bold text-white shadow-md"><Flame className="h-3 w-3" /> Hot</span>}
          </div>
        </div>
        <div className="flex-1 space-y-2 p-4">
          <p className="font-display text-lg font-extrabold text-primary">{priceLabel(ad.price, ad.priceType)}</p>
          <h3 className="line-clamp-2 min-h-[3rem] font-medium transition-colors group-hover:text-primary">{ad.title}</h3>
          <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> {ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city}</p>
          <p className="text-xs text-muted-foreground">{when(ad.createdAt)} · <Eye className="mb-0.5 inline h-3 w-3" /> {ad.views || 0}</p>
        </div>
      </Link>
    </motion.article>
  );
}

const AD_COLS = "lg:grid-cols-[minmax(0,3.2fr)_1.3fr_1.4fr_1fr_0.9fr_0.6fr]";

/** List view: one slim table-style row per ad. */
export function AdRow({ ad }: { ad: PublicAd; index?: number }) {
  const image = ad.images?.[0]?.url;
  const isNew = ad.createdAt ? Date.now() - new Date(ad.createdAt).getTime() < 3 * 86400000 : false;
  const isHot = (ad.views || 0) >= 50;
  const tier = tierOf(ad.promoRank);
  const place = ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city;
  return (
    <Link href={`/ad/${ad.slug}`} className={`group grid items-center gap-x-4 gap-y-0.5 px-3 py-2.5 transition-colors hover:bg-muted/60 sm:px-4 grid-cols-[auto_minmax(0,1fr)_auto] lg:grid ${AD_COLS}`}>
      <div className="col-span-2 flex min-w-0 items-center gap-3 lg:col-span-1">
        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-muted">
          {image ? <img src={sized(image, 120)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center bg-gradient-to-br from-primary/10 to-fuchsia-500/10 text-muted-foreground"><Sparkles className="h-4 w-4" /></span>}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold transition-colors group-hover:text-primary">{ad.title}</span>
            {tier && <span className={`hidden shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:inline ${tier.badge}`}>{tier.name}</span>}
            {isNew && <span className="shrink-0 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">New</span>}
            {isHot && <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-white"><Flame className="h-2.5 w-2.5" /> Hot</span>}
          </span>
          <span className="block truncate text-xs text-muted-foreground lg:hidden">{ad.subCategory?.name || ad.category?.name} · {place}</span>
        </span>
      </div>
      <span className="hidden truncate text-[13px] text-muted-foreground lg:block">{ad.subCategory?.name || ad.category?.name}</span>
      <span className="hidden items-center gap-1 truncate text-[13px] text-muted-foreground lg:flex"><MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{place}</span></span>
      <span className="text-right text-sm font-extrabold text-primary lg:text-left">{priceLabel(ad.price, ad.priceType)}</span>
      <span className="hidden text-[13px] text-muted-foreground lg:block">{when(ad.createdAt)}</span>
      <span className="hidden items-center justify-end gap-3 text-[13px] text-muted-foreground lg:flex">
        <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {ad.views || 0}</span>
        {ad.ratingCount ? <span className="inline-flex items-center gap-0.5 font-semibold text-foreground"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{(ad.ratingAvg || 0).toFixed(1)}</span> : null}
      </span>
    </Link>
  );
}

function AdListHeader() {
  return (
    <div className={`hidden gap-x-4 border-b bg-muted/50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground lg:grid ${AD_COLS}`}>
      <span>Ad</span><span>Category</span><span>Location</span><span>Price</span><span>Posted</span><span className="text-right">Views</span>
    </div>
  );
}

export function AdGrid({ ads, view = "grid" }: { ads: PublicAd[]; view?: "grid" | "list" }) {
  if (!ads.length) {
    return (
      <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
        <h3 className="text-xl font-semibold">No ads match yet</h3>
        <p className="mt-2 text-muted-foreground">Try a wider location, fewer filters, or check back soon.</p>
      </div>
    );
  }
  return (
    view === "list" ? (
      <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
        <AdListHeader />
        <div className="divide-y">{ads.map((ad, index) => <AdRow key={ad.id} ad={ad} index={index} />)}</div>
      </div>
    ) : (
      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))]">
        {ads.map((ad, index) => <AdCard key={ad.id} ad={ad} index={index} />)}
      </div>
    )
  );
}
