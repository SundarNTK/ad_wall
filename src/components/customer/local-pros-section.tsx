"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Crosshair, MapPin, PhoneCall, Wrench } from "lucide-react";
import { TRADES } from "@/lib/trades";
import { sized } from "@/lib/client";
import { TRADE_ICONS } from "@/components/customer/trade-icons";

const WORDS = ["plumber", "electrician", "carpenter", "painter", "mechanic", "driver", "cook"];

/** Dark, animated "Local Pros" band for the home page: radar pulse, rotating trade word and floating trade tiles. */
export function LocalProsSection() {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(WORDS[0]);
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
        if (chars === word.length) { deleting = true; timer = setTimeout(tick, 1400); return; }
        timer = setTimeout(tick, 90);
      } else {
        chars -= 1;
        setTyped(word.slice(0, chars));
        if (chars === 0) { deleting = false; index = (index + 1) % WORDS.length; timer = setTimeout(tick, 250); return; }
        timer = setTimeout(tick, 45);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [reduce]);

  return (
    <section className="mx-auto mt-10 max-w-7xl px-3 sm:px-6">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-5 text-white shadow-[0_30px_80px_-30px_rgba(79,70,229,0.7)] sm:p-9">
        {/* radar */}
        <div aria-hidden className="pointer-events-none absolute -left-24 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-y-1/2">
          {[0, 1, 2].map((ring) => (
            <motion.span key={ring} className="absolute inset-0 rounded-full border border-emerald-300/40" initial={{ scale: 0.2, opacity: 0.7 }} animate={reduce ? { scale: 0.6 + ring * 0.2, opacity: 0.25 } : { scale: 1, opacity: 0 }} transition={{ duration: 5, repeat: Infinity, delay: ring * 1.65, ease: "easeOut" }} />
          ))}
          <span className="absolute inset-[42%] rounded-full bg-emerald-400/20 blur-xl" />
        </div>
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 animate-drift rounded-full bg-fuchsia-500/25 blur-3xl" />
        {[
          { c: "left-[8%] top-[14%]", d: 0 }, { c: "left-[42%] top-[8%]", d: 1.2 }, { c: "left-[30%] bottom-[10%]", d: 2.1 },
        ].map((pin) => (
          <motion.span key={pin.c} aria-hidden className={`pointer-events-none absolute ${pin.c} -z-10 text-emerald-300/70`} animate={reduce ? undefined : { y: [0, -12, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 4, repeat: Infinity, delay: pin.d }}>
            <MapPin className="h-6 w-6" />
          </motion.span>
        ))}

        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] backdrop-blur">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
              Local Pros · near you
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Need a
              <span className="mt-1 block min-h-[1.25em] text-amber-300">
                {typed}
                <span aria-hidden className="ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] animate-pulse rounded-sm bg-pink-300" />
                <span className="text-white">?</span>
              </span>
            </h2>
            <p className="mt-3 max-w-md text-sm text-white/75 sm:text-base">Find skilled people close to you in a tap, then call or WhatsApp them directly. No middleman, no fees.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pros" className="btn-shine group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-indigo-700 shadow-xl transition hover:scale-105 active:scale-95">
                <Crosshair className="h-4 w-4" /> Find near me <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link href="/post?trade=plumber" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/20">
                <Wrench className="h-4 w-4" /> I am a pro: list free
              </Link>
            </div>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-white/65"><PhoneCall className="h-3.5 w-3.5 text-emerald-300" /> Free for pros to list. Customers call directly.</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {TRADES.map((trade, index) => {
              const Ico = TRADE_ICONS[trade.icon] || Wrench;
              return (
                <motion.div key={trade.slug} initial={reduce ? false : { opacity: 0, y: 24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + index * 0.05, type: "spring", stiffness: 220, damping: 18 }}>
                  <motion.div animate={reduce ? undefined : { y: [0, index % 2 ? -4 : 4, 0] }} transition={{ duration: 3.6 + (index % 4) * 0.5, repeat: Infinity, ease: "easeInOut", delay: index * 0.15 }}>
                    <Link href={`/pros?trade=${trade.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-white/25 transition duration-300 hover:-translate-y-1.5 hover:ring-2 hover:ring-white/70 hover:shadow-[0_22px_44px_-14px_rgba(255,255,255,0.45)] sm:aspect-[5/6]">
                      <img src={sized(trade.image, 360)} alt={trade.name} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                      <span className={`absolute inset-0 bg-gradient-to-t ${trade.color} opacity-30 mix-blend-multiply transition group-hover:opacity-10`} />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                      <span className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 blur-sm transition-all duration-700 group-hover:left-[130%]" />
                      <span className={`absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br ${trade.color} text-white shadow-lg ring-1 ring-white/50`}><Ico className="h-4 w-4" /></span>
                      <span className="absolute inset-x-2 bottom-2 text-left">
                        <span className="block text-[13px] font-extrabold leading-tight drop-shadow sm:text-sm">{trade.name}</span>
                        <span className="mt-0.5 hidden items-center gap-1 text-[10.5px] font-semibold text-white/80 sm:flex">Find near you <ArrowUpRight className="h-3 w-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                      </span>
                    </Link>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
