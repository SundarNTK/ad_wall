"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Crown, Eye, LayoutPanelTop, MapPin, Megaphone, Sparkles, Globe2 } from "lucide-react";
import { priceLabel, sized } from "@/lib/client";
import { MEDIA_LABEL } from "@/lib/pricing";
import { tierOf } from "@/lib/tiers";
import type { PublicAd } from "@/types";


/** Cinematic poster wall of the advertisements people paid to promote. */
export function Spotlight({ ads, scroller, pinned = false }: { ads: PublicAd[]; scroller?: React.RefObject<HTMLDivElement | null>; pinned?: boolean }) {
  const reduce = useReducedMotion();
  if (!ads.length) return null;
  return (
    <div ref={scroller} className={`no-scrollbar -mx-3 flex gap-4 overflow-x-auto px-3 py-4 sm:mx-0 sm:px-1 ${pinned ? "" : "snap-x snap-mandatory scroll-smooth"}`}>
      {ads.map((ad, index) => {
        const c = ad.campaign;
        const MediaIcon = c?.mediaType === "billboard" ? Megaphone : c?.mediaType === "site" ? Globe2 : LayoutPanelTop;
        const tier = tierOf(ad.promoRank);
        const big = index === 0;
        return (
          <motion.div key={ad.id} initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: Math.min(index, 4) * 0.07, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }} className={`shrink-0 ${pinned ? "" : "snap-start"} ${big ? "w-[84%] sm:w-[52%] lg:w-[36%]" : "w-[66%] sm:w-[34%] lg:w-[24%]"}`}>
            <Link href={`/ad/${ad.slug}`} className={`lift group relative block overflow-hidden rounded-3xl bg-slate-900 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.8)] ${pinned ? "h-[clamp(14rem,calc(100svh-30rem),30rem)]" : "h-[26rem] sm:h-[30rem]"} ${(ad.promoRank || 0) >= 3 ? "ring-2 ring-amber-300/90 shadow-[0_0_40px_-6px_rgba(251,191,36,0.6)]" : "ring-1 ring-white/25"}`}>
              <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/3 -skew-x-12 bg-white/20 opacity-0 blur-md transition duration-700 group-hover:translate-x-[460%] group-hover:opacity-100" />
              {ad.images?.[0]?.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sized(ad.images[0].url, 720)} alt={ad.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />
              <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                {tier ? <span className={`badge-pulse inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md ${tier.badge}`}><Sparkles className="h-3 w-3" /> {tier.name}</span> : <span />}
                {c && <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur"><MediaIcon className="h-3 w-3 shrink-0" /> <span className="truncate">{MEDIA_LABEL[c.mediaType]}</span></span>}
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


/** The home page's showcase stage: a dark, glowing section with arrows, a live count and the poster carousel. */
export function SpotlightSection({ ads }: { ads: PublicAd[] }) {
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const top = ads.filter((ad) => (ad.promoRank || 0) >= 3).length;

  const outer = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState(false);
  const [extra, setExtra] = useState(0);
  const STICKY = 76;
  const LEAD = 240; // scroll held on the first card before the cards start moving (about 2 mouse-wheel notches)
  const DWELL = 240; // scroll held on the last card before the page moves on (about 2 notches)

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  // Pinned mode (desktop): the section sticks while page scrolling moves the cards sideways. When the last card is reached the page continues down.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const size = () => {
      const max = el.scrollWidth - el.clientWidth;
      const on = !reduce && window.innerWidth >= 768 && max > 40;
      setPin(on);
      setExtra(on ? Math.round(max) : 0);
    };
    size();
    const timer = setTimeout(size, 600);
    window.addEventListener("resize", size);
    return () => { clearTimeout(timer); window.removeEventListener("resize", size); };
  }, [ads.length, reduce]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    let frame = 0;
    const onPage = () => {
      if (!pin || !outer.current || !extra) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = outer.current!.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (STICKY - rect.top - LEAD) / extra));
        el.scrollLeft = progress * extra;
      });
    };
    onPage();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("scroll", onPage, { passive: true });
    window.addEventListener("resize", measure);
    return () => { cancelAnimationFrame(frame); el.removeEventListener("scroll", measure); window.removeEventListener("scroll", onPage); window.removeEventListener("resize", measure); };
  }, [measure, ads.length, pin, extra]);

  function go(direction: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth * 0.7);
    if (pin && outer.current) {
      const target = Math.min(extra, Math.max(0, el.scrollLeft + direction * step));
      const top = window.scrollY + outer.current.getBoundingClientRect().top - STICKY + LEAD + target;
      window.scrollTo({ top, behavior: "smooth" });
    } else el.scrollBy({ left: direction * step, behavior: "smooth" });
  }
  if (!ads.length) return null;
  return (
    <section ref={outer} className="relative mx-auto mt-10 px-3 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
      <div className={`relative isolate overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-amber-50 via-white to-fuchsia-50 px-4 pb-6 pt-7 shadow-[0_30px_80px_-35px_rgba(168,85,247,0.55)] dark:border-white/10 dark:from-slate-900 dark:via-indigo-950 dark:to-purple-950 sm:px-8 sm:pb-8 sm:pt-9 ${pin ? "sticky top-[76px]" : ""}`}>
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 -z-10 h-80 w-80 animate-drift rounded-full bg-amber-300/50 blur-3xl dark:bg-amber-400/20" />
        <div aria-hidden className="pointer-events-none absolute -right-16 top-6 -z-10 h-72 w-72 animate-drift rounded-full bg-fuchsia-300/45 blur-3xl [animation-delay:-5s] dark:bg-fuchsia-500/20" />
        <div aria-hidden className="pointer-events-none absolute bottom-[-6rem] left-1/3 -z-10 h-72 w-72 animate-drift rounded-full bg-sky-300/40 blur-3xl [animation-delay:-9s] dark:bg-sky-500/15" />
        <motion.div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full border-2 border-dashed border-amber-400/40" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} />
        <motion.div aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 -z-10 h-72 w-72 rounded-full border-2 border-dashed border-fuchsia-400/35" animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 55, repeat: Infinity, ease: "linear" }} />
        {[{ c: "left-[12%] top-6", d: 0 }, { c: "left-[48%] top-4", d: 1 }, { c: "right-[14%] top-10", d: 2 }].map((spark) => (
          <motion.span key={spark.c} aria-hidden className={`pointer-events-none absolute ${spark.c} -z-10 text-amber-500`} animate={reduce ? undefined : { scale: [0.6, 1.2, 0.6], rotate: [0, 30, 0], opacity: [0.3, 1, 0.3] }} transition={{ duration: 3, repeat: Infinity, delay: spark.d }}>
            <Sparkles className="h-5 w-5 fill-amber-400" />
          </motion.span>
        ))}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-700 dark:bg-amber-300/10 dark:text-amber-300">
              <Crown className="h-3.5 w-3.5" /> Featured advertisers
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Ads in the <span className="bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 bg-clip-text text-transparent">spotlight</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base [@media(max-height:760px)]:hidden">Offers from advertisers on the Promoted and Top Spotlight plans. They are shown first, everywhere on Town Port.</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full border bg-white px-3 py-1 shadow-sm dark:bg-white/10">{ads.length} live now</span>
              {top > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-slate-900"><Crown className="h-3 w-3" /> {top} Top Spotlight</span>}
            </div>
          </motion.div>
          <div className="flex items-center gap-2">
            <Link href="/advertise" className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-white px-4 py-2 text-sm font-bold text-primary shadow-sm transition hover:bg-primary hover:text-primary-foreground dark:bg-white/10 sm:inline-flex">Get your ad here <ArrowUpRight className="h-4 w-4" /></Link>
            <button type="button" aria-label="Previous ads" onClick={() => go(-1)} disabled={edge.start} className="grid h-11 w-11 place-items-center rounded-full border bg-white text-foreground shadow-sm transition hover:scale-110 disabled:opacity-30 disabled:hover:scale-100 dark:bg-white/10"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Next ads" onClick={() => go(1)} disabled={edge.end} className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg transition hover:scale-110 disabled:opacity-30 disabled:hover:scale-100"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>

        <div className="relative mt-4">
          <Spotlight ads={ads} scroller={scroller} pinned={pin} />
          {!edge.end && <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-fuchsia-50/90 to-transparent dark:from-indigo-950/60" />}
        </div>
      </div>
      {pin && <div aria-hidden style={{ height: LEAD + extra + DWELL }} />}
    </section>
  );
}
