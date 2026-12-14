"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Eye, LayoutPanelTop, MapPin, Megaphone, Sparkles, Globe2 } from "lucide-react";
import { priceLabel, sized } from "@/lib/client";
import { MEDIA_LABEL } from "@/lib/pricing";
import { tierOf } from "@/lib/tiers";
import type { PublicAd } from "@/types";


/** Cinematic poster wall of the advertisements people paid to promote. */
export function Spotlight({ ads }: { ads: PublicAd[] }) {
  const reduce = useReducedMotion();
  if (!ads.length) return null;
  return (
    <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 py-3 sm:mx-0 sm:px-1">
      {ads.map((ad, index) => {
        const c = ad.campaign;
        const MediaIcon = c?.mediaType === "billboard" ? Megaphone : c?.mediaType === "site" ? Globe2 : LayoutPanelTop;
        const tier = tierOf(ad.promoRank);
        const big = index === 0;
        return (
          <motion.div key={ad.id} initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: Math.min(index, 4) * 0.07, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }} className={`shrink-0 snap-start ${big ? "w-[84%] sm:w-[52%] lg:w-[36%]" : "w-[66%] sm:w-[34%] lg:w-[24%]"}`}>
            <Link href={`/ad/${ad.slug}`} className="lift neon-border group relative block h-[26rem] overflow-hidden sm:h-[30rem] rounded-3xl bg-slate-900 shadow-soft">
              {ad.images?.[0]?.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sized(ad.images[0].url, 720)} alt={ad.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />
              <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                {tier ? <span className={`badge-pulse inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md ${tier.badge}`}><Sparkles className="h-3 w-3" /> {tier.name}</span> : <span />}
                {c && <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur"><MediaIcon className="h-3 w-3" /> {MEDIA_LABEL[c.mediaType]}</span>}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className={`line-clamp-3 font-display font-extrabold leading-tight ${big ? "text-2xl sm:text-3xl" : "text-lg"}`}>{ad.title}</h3>
                {c?.placeName && <p className="mt-1.5 flex items-center gap-1 text-xs text-white/80"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">On show at {c.placeName}{c.placeCity ? `, ${c.placeCity}` : ""}</span></p>}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold text-slate-900">{priceLabel(ad.price, ad.priceType)}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-white/80"><Eye className="h-3.5 w-3.5" />{ad.views || 0}<ArrowUpRight className="ml-1 h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
