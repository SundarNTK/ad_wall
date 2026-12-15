"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Eye } from "lucide-react";
import { lookOf } from "@/components/customer/category-looks";
import { HomeHero } from "@/components/customer/home-hero";
import { Reveal } from "@/components/customer/reveal";
import { AdCard } from "@/components/customer/ad-card";
import { LocalProsSection } from "@/components/customer/local-pros-section";
import type { PublicAd } from "@/types";

const columnOrder = ["vehicles", "for-rent", "pets", "items-for-sale", "services", "real-estate", "community", "jobs"];

type Category = { name: string; slug: string; icon: string };
type Sub = { name: string; slug: string };

export function HomeDirectory({ categories, subsByCategory, ads = [] }: { categories: Category[]; subsByCategory: Record<string, Sub[]>; ads?: PublicAd[] }) {
  const reduce = useReducedMotion();
  // Home shows what people actually look at: the most viewed live ads.
  const byViews = [...ads].sort((a, b) => (b.views || 0) - (a.views || 0));
  const mostViewed = byViews.slice(0, 8);
  const ordered = [...categories]
    .filter((item) => item.slug === "local-pros" || (subsByCategory[item.slug] || []).length > 0)
    .sort((a, b) => {
      const left = columnOrder.indexOf(a.slug);
      const right = columnOrder.indexOf(b.slug);
      return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
    });

  return (
    <div className="pb-4">
      <HomeHero categories={ordered.map((item) => ({ name: item.name, slug: item.slug }))} subsByCategory={subsByCategory} ads={byViews} />

      <section className="mx-auto mt-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Reveal>
          <div className="mb-5 text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Browse by <span className="text-gradient">category</span></h2>
            <p className="mt-1 text-sm text-muted-foreground">Tap a category. You can narrow it down by type once you are inside.</p>
          </div>
        </Reveal>
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3 sm:gap-4">
          {ordered.map((category, index) => {
            const look = lookOf(category.slug);
            const Icon = look.icon;
            return (
              <motion.div
                key={category.slug}
                className="w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.75rem)] lg:w-[calc(25%-0.75rem)]"
                initial={reduce ? false : { opacity: 0, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: reduce ? 0 : (index % 4) * 0.06, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <Link href={category.slug === "local-pros" ? "/pros" : `/category/${category.slug}`} className={`group relative flex h-full items-center gap-3 overflow-hidden rounded-2xl border bg-card p-3.5 shadow-soft transition duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:flex-col sm:gap-2 sm:p-5 sm:text-center ${look.ring}`}>
                  <span aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${look.wash} to-transparent opacity-70 transition duration-300 group-hover:opacity-100`} />
                  <span aria-hidden className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${look.icon_bg} opacity-10 blur-xl transition duration-500 group-hover:scale-150 group-hover:opacity-30`} />
                  <span className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${look.icon_bg} text-white shadow-lg transition duration-300 group-hover:-rotate-6 group-hover:scale-110 sm:h-14 sm:w-14`}>
                    <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.7} />
                  </span>
                  <span className="relative min-w-0">
                    <span className="block font-display text-[15px] font-extrabold leading-tight tracking-tight sm:text-base">{category.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{look.tagline}</span>
                  </span>
                  <ArrowUpRight className={`absolute right-3 top-3 h-4 w-4 opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 ${look.text}`} />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {mostViewed.length > 0 && (
        <section className="mx-auto mt-12 px-3 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
          <Reveal>
            <div className="mb-4 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-primary"><Eye className="h-3.5 w-3.5" /> Most viewed</p>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">What people are <span className="text-gradient">looking at</span></h2>
              </div>
              <Link href="/search" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2">View all <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
          <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 py-3 sm:mx-0 sm:px-1">
            {mostViewed.map((ad, index) => (
              <div key={ad.id} className="flex w-[78%] shrink-0 snap-start sm:w-[44%] md:w-[31%] xl:w-[23.5%]"><AdCard ad={ad} index={index} /></div>
            ))}
          </div>
        </section>
      )}

      <LocalProsSection />

      <section className="mx-auto mt-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Reveal>
          <div className="bg-aurora relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-3xl px-6 py-9 text-center text-white shadow-glow sm:flex-row sm:px-10 sm:text-left">
            <div className="pointer-events-none absolute -left-10 -top-12 h-44 w-44 animate-drift rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 right-24 h-48 w-48 animate-drift rounded-full bg-orange-400/30 blur-3xl [animation-delay:-6s]" />
            <div className="relative">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Have something to sell, rent or offer?</h2>
              <p className="mt-1 text-sm text-white/85 sm:text-base">Post a free ad in a few minutes and reach people nearby.</p>
            </div>
            <Link href="/post" className="btn-shine bg-sunrise relative inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 active:scale-95">
              Post a free ad <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
