"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { lookOf } from "@/components/customer/category-looks";
import { Billboard } from "@/components/customer/billboard";
import type { PublicAd } from "@/types";
import { ArrowRight, BadgeCheck, Car, Home, MapPin, Search, ShieldCheck, Sparkles, Zap } from "lucide-react";

const HINTS = ["2 BHK flat for rent", "used Honda Activa", "plumber near me", "part time jobs", "puppies for sale", "wedding photographer"];
const words = ["Cars", "Homes", "Jobs", "Pets", "Gigs", "Deals"];

export function HomeHero({ categories, subsByCategory, ads = [] }: { categories: { name: string; slug: string }[]; subsByCategory: Record<string, { name: string; slug: string }[]>; ads?: PublicAd[] }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [sub, setSub] = useState("");
  const [hintIndex, setHintIndex] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setHintIndex((value) => (value + 1) % HINTS.length), 2600);
    return () => clearInterval(timer);
  }, [reduce]);
  const hint = HINTS[hintIndex];
  const subs = category ? subsByCategory[category] || [] : [];
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category) params.set("category", category);
    if (category && sub) params.set("sub", sub);
    router.push(`/search?${params.toString()}`);
  }
  const showcase = ads.filter((ad) => ad.images?.[0]?.url).slice(0, 5);
  return (
    <section className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0 opacity-70" />
        <div className="absolute -left-24 -top-24 h-72 w-72 animate-drift rounded-full bg-pink-400/30 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute -right-16 top-10 h-64 w-64 animate-drift rounded-full bg-rose-300/30 blur-3xl [animation-delay:-5s] sm:h-80 sm:w-80" />
        <div className="absolute bottom-0 left-1/3 h-56 w-56 animate-drift rounded-full bg-orange-300/25 blur-3xl [animation-delay:-9s]" />
      </div>

      <div className="mx-auto grid items-center gap-10 px-4 pb-8 pt-6 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 sm:pt-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-10 lg:pt-10">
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
            className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.4rem]"
          >
            Buy, sell &amp; rent{" "}
            <span className="relative inline-block align-baseline [clip-path:inset(-0.1em_-0.15em_-0.4em_-0.15em)]">
              <span aria-hidden className="invisible">Homes</span>
              {words.map((word, index) => (
                <span
                  key={word}
                  className="text-gradient-hero absolute left-0 top-0 whitespace-nowrap pb-[0.25em] pr-[0.05em] opacity-0"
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

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.28, duration: 0.6 }}
            className="relative mt-7 max-w-2xl"
          >
            {/* soft pulsing glow + a slowly turning colour ring around the card */}
            <div aria-hidden className="pointer-events-none absolute -inset-3 -z-10 animate-pulse rounded-[2rem] bg-gradient-to-r from-pink-400/40 via-blue-400/30 to-orange-300/40 blur-2xl [animation-duration:4s]" />
            <div className="relative overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-pink-300 via-blue-300 to-orange-200 p-[1.5px] shadow-[0_26px_70px_-26px_hsl(var(--primary)/0.5)]">
              <form onSubmit={submit} className="relative rounded-[1.5rem] bg-card/95 p-3 backdrop-blur-xl sm:p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pink-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-pink-500" /></span>
                    What are you looking for?
                  </p>
                  <span className="hidden items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary sm:inline-flex"><Sparkles className="h-3 w-3" /> Free to use</span>
                </div>

                <div className="group relative flex items-center gap-2 rounded-2xl bg-background pl-4 pr-1.5 shadow-inner ring-1 ring-border transition duration-300 focus-within:shadow-[0_0_0_4px_hsl(var(--primary)/0.15)] focus-within:ring-2 focus-within:ring-primary">
                  <Search className="h-5 w-5 shrink-0 text-primary transition duration-300 group-focus-within:scale-125 group-focus-within:-rotate-12" />
                  <div className="relative min-w-0 flex-1">
                    <input value={q} onChange={(event) => setQ(event.target.value)} name="q" aria-label="Search ads" className="relative z-10 w-full bg-transparent py-3.5 text-base outline-none" />
                    {!q && (
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={hint} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-base text-muted-foreground/70">
                          Try &ldquo;{hint}&rdquo;
                        </motion.span>
                      </AnimatePresence>
                    )}
                  </div>
                  <button className="btn-shine bg-aurora group/btn inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-glow transition hover:scale-105 active:scale-95 sm:px-7">
                    Search <ArrowRight className="h-4 w-4 transition group-hover/btn:translate-x-1" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                  {[{ slug: "", name: "Everything", Icon: Sparkles, text: "" }, ...categories.map((item) => ({ slug: item.slug, name: item.name, Icon: lookOf(item.slug).icon, text: lookOf(item.slug).text }))].map(({ slug, name, Icon, text }, index) => {
                    const on = category === slug;
                    return (
                      <motion.button
                        type="button"
                        key={slug || "all"}
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + index * 0.04 }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => { setCategory(on && slug ? "" : slug); setSub(""); }}
                        className={`relative inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors ${on ? "border-transparent text-white" : "bg-background hover:border-primary/50 hover:text-primary"}`}
                      >
                        {on && <motion.span layoutId="hero-chip" transition={{ type: "spring", stiffness: 420, damping: 32 }} className="bg-aurora absolute inset-0 rounded-full shadow-md" />}
                        <span className="relative inline-flex items-center gap-1.5"><Icon className={`h-3.5 w-3.5 ${on ? "" : text}`} /> {name}</span>
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence initial={false}>
                  {subs.length > 0 && (
                    <motion.div key={category} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <p className="mb-1.5 mt-3 px-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Narrow it down</p>
                      <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                        {subs.map((item) => (
                          <button type="button" key={item.slug} onClick={() => setSub(sub === item.slug ? "" : item.slug)} className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${sub === item.slug ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary/50 hover:text-primary"}`}>{item.name}</button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </motion.div>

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
          <div className="relative min-w-0">
            <Billboard ads={showcase} />
            <motion.span aria-hidden animate={reduce ? undefined : { y: [0, -9, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="absolute -left-3 top-8 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xl sm:inline-flex"><span className="h-2 w-2 animate-pulse rounded-full bg-pink-500" /> Fresh today</motion.span>
            <motion.span aria-hidden animate={reduce ? undefined : { y: [0, 9, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }} className="absolute -bottom-3 right-6 hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xl sm:inline-flex"><Zap className="h-3.5 w-3.5 text-orange-500" /> Contact sellers directly</motion.span>
          </div>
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
