"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Billboard } from "@/components/customer/billboard";
import type { PublicAd } from "@/types";
import { ArrowRight, BadgeCheck, Car, Home, MapPin, Search, ShieldCheck, Sparkles, Zap } from "lucide-react";

const words = ["Cars", "Homes", "Jobs", "Pets", "Gigs", "Deals"];

export function HomeHero({ popular, ads = [] }: { popular: { name: string; slug: string }[]; ads?: PublicAd[] }) {
  const reduce = useReducedMotion();
  const withImage = ads.filter((ad) => ad.images?.[0]?.url);
  const top = withImage.filter((ad) => (ad.promoRank || 0) >= 3);
  const promoted = withImage.filter((ad) => (ad.promoRank || 0) >= 2);
  const showcase = (top.length >= 2 ? top : promoted.length >= 2 ? promoted : withImage).slice(0, 5);
  return (
    <section className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute -left-24 -top-24 h-72 w-72 animate-drift rounded-full bg-primary/25 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute -right-16 top-10 h-64 w-64 animate-drift rounded-full bg-pink-400/25 blur-3xl [animation-delay:-5s] sm:h-80 sm:w-80" />
        <div className="absolute bottom-0 left-1/3 h-56 w-56 animate-drift rounded-full bg-amber-300/25 blur-3xl [animation-delay:-9s]" />
      </div>

      <div className="mx-auto grid items-center gap-10 px-4 pb-10 pt-10 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 sm:pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:pb-14 lg:pt-16">
        <div className="min-w-0">
          <motion.span
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 text-xs font-semibold shadow-soft backdrop-blur"
          >
            <span className="relative grid h-2.5 w-2.5 place-items-center">
              <span className="absolute h-2.5 w-2.5 animate-pulse-ring rounded-full bg-accent" />
              <span className="h-2 w-2 rounded-full bg-accent" />
            </span>
            Fresh ads posted every day
          </motion.span>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6 }}
            className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Buy, sell &amp; rent{" "}
            <span className="relative inline-block align-baseline [clip-path:inset(-0.1em_-0.15em_-0.4em_-0.15em)]">
              <span aria-hidden className="invisible">Homes</span>
              {words.map((word, index) => (
                <span
                  key={word}
                  className="text-gradient absolute left-0 top-0 whitespace-nowrap pb-[0.25em] pr-[0.05em] opacity-0"
                  style={reduce ? (index === 0 ? { opacity: 1 } : undefined) : { animation: `wordIn ${words.length * 2.2}s ${index * 2.2}s infinite` }}
                >
                  {word}
                </span>
              ))}
            </span>
            <br />
            right around you.
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.6 }}
            className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg"
          >
            Town Port is your local marketplace. Find great deals nearby or post a free ad and reach buyers in minutes.
          </motion.p>

          <motion.form
            action="/search"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.6 }}
            className="mt-6 flex max-w-xl items-center gap-2 rounded-full border bg-card p-1.5 pl-4 shadow-glow"
          >
            <Search className="h-5 w-5 shrink-0 text-primary" />
            <input name="q" aria-label="Search ads" placeholder="Search cars, flats, jobs, pets..." className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm outline-none sm:text-base" />
            <button className="btn-shine bg-aurora inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-white transition active:scale-95 sm:px-6">
              Search <ArrowRight className="h-4 w-4" />
            </button>
          </motion.form>

          {popular.length > 0 && (
            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
              className="no-scrollbar mt-4 flex max-w-xl gap-2 overflow-x-auto pb-1"
            >
              {popular.slice(0, 6).map((item) => (
                <Link key={item.slug} href={`/category/${item.slug}`} className="shrink-0 rounded-full border bg-card/70 px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary">
                  {item.name}
                </Link>
              ))}
            </motion.div>
          )}

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6 }}
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground"
          >
            <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-accent" /> Free to post</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-accent" /> Moderated listings</span>
            <span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-accent" /> Contact sellers directly</span>
          </motion.div>
        </div>

        {showcase.length > 0 ? (
          <div className="min-w-0"><Billboard ads={showcase} /></div>
        ) : (
        <div aria-hidden className="relative mx-auto hidden h-[26rem] w-full max-w-md lg:block">
          <div className="absolute inset-6 rounded-[2.5rem] bg-aurora opacity-90 shadow-glow" />
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="absolute left-0 top-10 w-60 animate-float rounded-2xl border bg-card p-4 shadow-soft"
          >
            <div className="grid h-24 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 text-white"><Car className="h-10 w-10" /></div>
            <p className="mt-3 text-lg font-bold text-primary">₹ 4,50,000</p>
            <p className="text-sm font-medium">Well kept family hatchback</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> Pondy</p>
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="absolute bottom-6 right-0 w-56 animate-float-slow rounded-2xl border bg-card p-4 shadow-soft [animation-delay:-3s]"
          >
            <div className="grid h-20 place-items-center rounded-xl bg-gradient-to-br from-lime-400 to-green-600 text-white"><Home className="h-9 w-9" /></div>
            <p className="mt-3 text-lg font-bold text-primary">₹ 12,000 / mo</p>
            <p className="text-sm font-medium">2 BHK near the beach</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> Pondy</p>
          </motion.div>
          <span className="absolute right-4 top-4 inline-flex animate-float items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-soft [animation-delay:-1.5s]"><Sparkles className="h-3.5 w-3.5 text-amber-500" /> New today</span>
        </div>
        )}
      </div>
    </section>
  );
}
