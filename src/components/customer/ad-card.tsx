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

/** List view: a square photo on the left, title, price, place and a short description on the right. */
export function AdRow({ ad, index = 0 }: { ad: PublicAd; index?: number }) {
  const image = ad.images?.[0]?.url;
  const isNew = ad.createdAt ? Date.now() - new Date(ad.createdAt).getTime() < 3 * 86400000 : false;
  const tier = tierOf(ad.promoRank);
  const isHot = (ad.views || 0) >= 50;
  const place = ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city;
  return (
    <motion.article initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(index, 8) * 0.04 }} whileHover={{ x: 4 }} className={`group overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow duration-300 hover:shadow-glow ${tier?.ring || ""}`}>
      <Link href={`/ad/${ad.slug}`} className="flex gap-3 p-3 sm:gap-5 sm:p-4">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-muted sm:h-40 sm:w-40">
          {image ? <img src={sized(image, 400)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center bg-gradient-to-br from-primary/10 to-pink-400/10 text-xs text-muted-foreground">No photo</div>}
          {tier && <span className={`absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow ${tier.badge}`}><Sparkles className="h-3 w-3" /> {tier.name}</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-1.5">
            {isNew && <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">New</span>}
            {isHot && <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white"><Flame className="h-3 w-3" /> Hot</span>}
            {ad.category?.name && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{ad.subCategory?.name || ad.category.name}</span>}
          </div>
          <h3 className="mt-1.5 line-clamp-2 font-display text-base font-bold leading-snug transition-colors group-hover:text-primary sm:text-lg">{ad.title}</h3>
          <p className="mt-1 font-display text-lg font-extrabold text-primary sm:text-xl">{priceLabel(ad.price, ad.priceType)}</p>
          {ad.description && <p className="mt-1 line-clamp-2 hidden text-sm text-muted-foreground sm:block">{ad.description}</p>}
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {place}</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {when(ad.createdAt)}</span>
            <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {ad.views || 0}</span>
            {ad.ratingCount ? <span className="inline-flex items-center gap-1 font-semibold text-foreground"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {(ad.ratingAvg || 0).toFixed(1)} ({ad.ratingCount})</span> : null}
          </div>
        </div>
      </Link>
    </motion.article>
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
    <div className={view === "list" ? "grid gap-3 2xl:grid-cols-2" : "grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))]"}>
      {ads.map((ad, index) => (view === "list" ? <AdRow key={ad.id} ad={ad} index={index} /> : <AdCard key={ad.id} ad={ad} index={index} />))}
    </div>
  );
}
