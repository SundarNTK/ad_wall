"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Eye, MapPin, Sparkles } from "lucide-react";
import { priceLabel, sized } from "@/lib/client";
import { PAID_ADS } from "@/lib/features";
import { tierOf } from "@/lib/tiers";
import type { PublicAd } from "@/types";

const DURATION = 5500;

/** Large auto-rotating "billboard" that showcases promoted ads. */
export function Billboard({ ads }: { ads: PublicAd[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const count = ads.length;

  const go = useCallback((step: number) => {
    setDir(step);
    setIndex((value) => (value + step + count) % count);
  }, [count]);

  useEffect(() => {
    if (reduce || paused || count < 2) return;
    const timer = setTimeout(() => go(1), DURATION);
    return () => clearTimeout(timer);
  }, [index, paused, reduce, count, go]);

  if (!count) return null;
  const ad = ads[index];
  const image = ad.images?.[0]?.url;
  const place = ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city;

  return (
    <div
      className="neon-border relative h-[22rem] overflow-hidden rounded-3xl bg-slate-900 shadow-glow sm:h-[24rem] lg:h-[26rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Most viewed ads"
    >
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div
          key={ad.id}
          custom={dir}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -60 }}
          transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          drag={count > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) go(info.offset.x < 0 ? 1 : -1); }}
          className="absolute inset-0"
        >
          {image ? (
            <img src={sized(image, 1100)} alt="" draggable={false} className="kenburns absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="bg-aurora absolute inset-0" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-5 pb-9 sm:p-8 sm:pb-11">
            <motion.span initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className={`badge-pulse inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${tierOf(ad.promoRank)?.badge || "bg-aurora text-white"}`}>
              <Sparkles className="h-3.5 w-3.5" /> {PAID_ADS ? tierOf(ad.promoRank)?.name || "Promoted" : "Most viewed"}
            </motion.span>
            <motion.h2 initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className="mt-3 line-clamp-2 font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl">
              {ad.title}
            </motion.h2>
            <motion.div initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
              <span className="rounded-full bg-white px-3.5 py-1 font-display text-lg font-extrabold text-slate-900">{priceLabel(ad.price, ad.priceType)}</span>
              {place && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {place}</span>}
              <span className="inline-flex items-center gap-1"><Eye className="h-4 w-4" /> {ad.views || 0}</span>
            </motion.div>
            <motion.div initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
              <Link href={`/ad/${ad.slug}`} className="btn-shine mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-lg transition hover:scale-105 active:scale-95">
                View this ad <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <>
          <div className="absolute inset-x-5 bottom-4 flex gap-1.5 sm:inset-x-8">
            {ads.map((item, dot) => (
              <button key={item.id} aria-label={`Show ad ${dot + 1}`} onClick={() => { setDir(dot > index ? 1 : -1); setIndex(dot); }} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30">
                {dot === index && !reduce ? (
                  <span key={`${index}-${paused}`} className="progress-fill block h-full bg-white" style={{ ["--dur" as string]: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} />
                ) : (
                  <span className={`block h-full bg-white ${dot < index ? "w-full" : "w-0"} ${dot === index ? "w-full" : ""}`} />
                )}
              </button>
            ))}
          </div>
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/40 p-1 text-white backdrop-blur">
            <button aria-label="Previous ad" onClick={() => go(-1)} className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-white/20 active:scale-90"><ChevronLeft className="h-4 w-4" /></button>
            <span className="px-1 text-xs font-semibold tabular-nums">{index + 1} / {count}</span>
            <button aria-label="Next ad" onClick={() => go(1)} className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-white/20 active:scale-90"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </>
      )}
    </div>
  );
}
