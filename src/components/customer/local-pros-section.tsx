"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Crosshair, PhoneCall, Star, Wrench } from "lucide-react";
import { TRADES } from "@/lib/trades";
import { TRADE_ICONS } from "@/components/customer/trade-icons";

const SHOWN = ["plumber", "electrician", "carpenter", "painter", "mechanic", "driver", "cook-catering"];
const WORDS = ["plumber", "electrician", "carpenter", "painter", "mechanic", "driver", "cook"];
const photo = (url: string) => `${url}?auto=format&fit=crop&w=720&q=65`;

/** Local Pros band for the home page: a typed trade word, a matching photo, and a clean grid of trades. */
export function LocalProsSection() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(WORDS[0]);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let index = 0;
    let chars = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = WORDS[index];
      if (!deleting) {
        chars += 1;
        setTyped(word.slice(0, chars));
        if (chars === word.length) { deleting = true; timer = setTimeout(tick, 1600); return; }
        timer = setTimeout(tick, 90);
      } else {
        chars -= 1;
        setTyped(word.slice(0, chars));
        if (chars === 0) { deleting = false; index = (index + 1) % WORDS.length; setNow(index); timer = setTimeout(tick, 250); return; }
        timer = setTimeout(tick, 45);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [reduce]);

  const current = TRADES.find((trade) => trade.slug === SHOWN[now]) || TRADES[0];

  const CurrentIcon = TRADE_ICONS[current.icon] || Wrench;

  return (
    <section className="mx-auto mt-10 px-3 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
      <div className="neon-border relative isolate overflow-hidden rounded-[2rem] bg-card p-5 shadow-soft sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 animate-drift rounded-full bg-pink-400/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-72 w-72 animate-drift rounded-full bg-orange-300/20 blur-3xl [animation-delay:-6s]" />
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>
              Local Pros · near you
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Need a{" "}
              <span className="relative inline-block min-w-[3ch] align-baseline">
                <span className="text-gradient">{typed}</span>
                <span aria-hidden className="ml-1 inline-block h-[0.85em] w-[4px] translate-y-[0.08em] animate-pulse rounded-sm bg-pink-500" />
              </span>
              <span className="block text-foreground">near you?</span>
            </h2>
            <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">Find skilled people close to you in a tap, then call or WhatsApp them directly. No middleman, no fees.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/pros" className="btn-shine bg-aurora group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-glow transition hover:scale-105 active:scale-95">
                <Crosshair className="h-4 w-4" /> Find near me <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link href="/post?trade=plumber" className="inline-flex items-center gap-2 rounded-full border bg-card px-6 py-3 text-sm font-bold transition hover:border-primary hover:text-primary">
                <Wrench className="h-4 w-4" /> I am a pro: list free
              </Link>
            </div>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground"><PhoneCall className="h-3.5 w-3.5 text-accent" /> Free for pros to list. Customers call directly.</p>
          </div>

          {/* photo stage: every trade photo is stacked and cross-faded, so there is never a blank frame */}
          <div className="relative mx-auto w-full max-w-lg pb-5 pl-3">
            <div aria-hidden className="absolute -left-1 top-4 bottom-1 right-4 rounded-[2rem] bg-gradient-to-br from-pink-500 via-rose-400 to-orange-300" />
            <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-slate-200 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.6)] ring-4 ring-card">
              {SHOWN.map((slug) => {
                const trade = TRADES.find((item) => item.slug === slug);
                if (!trade) return null;
                const on = slug === current.slug;
                return <img key={slug} src={photo(trade.image)} alt={on ? `${trade.name} at work` : ""} loading={on ? "eager" : "lazy"} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${on ? "opacity-100" : "opacity-0"}`} />;
              })}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-800 shadow backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Verified nearby</span>
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow backdrop-blur"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> 4.8 rated</span>
            </div>
            <motion.span aria-hidden animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute -right-1 top-1/3 hidden items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg sm:inline-flex"><PhoneCall className="h-3.5 w-3.5" /> Call or WhatsApp</motion.span>
            <motion.div key={current.slug} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="absolute -bottom-0 left-0 flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-xl">
              <span className="bg-aurora grid h-11 w-11 place-items-center rounded-xl text-white"><CurrentIcon strokeWidth={1.6} className="h-5 w-5" /></span>
              <span>
                <span className="block font-display text-base font-extrabold leading-tight">{current.name}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Available near you</span>
              </span>
            </motion.div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {TRADES.map((trade, index) => {
            const Ico = TRADE_ICONS[trade.icon] || Wrench;
            const on = trade.slug === current.slug;
            return (
              <motion.div key={trade.slug} initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }}>
                <Link href={`/pros?trade=${trade.slug}`} className={`group relative flex items-center gap-2.5 overflow-hidden rounded-2xl border bg-background p-2 pr-3 text-[13px] font-semibold shadow-sm transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lg ${on ? "border-transparent shadow-md" : ""}`}>
                  <span aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${trade.color} transition duration-300 ${on ? "opacity-15" : "opacity-0 group-hover:opacity-15"}`} />
                  <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${trade.color} text-white shadow-md transition duration-300 group-hover:rotate-6 group-hover:scale-110`}>
                    <Ico strokeWidth={1.8} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="relative min-w-0 leading-tight">{trade.name}</span>
                  <ArrowUpRight className="relative ml-auto h-3.5 w-3.5 shrink-0 opacity-0 transition duration-300 group-hover:opacity-70" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
