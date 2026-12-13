"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Briefcase, Camera, Car, Home, KeyRound, PawPrint, Rocket, ShoppingBag, Users, Wrench, type LucideIcon } from "lucide-react";
import { HomeHero } from "@/components/customer/home-hero";
import { Reveal } from "@/components/customer/reveal";

const columnOrder = ["vehicles", "for-rent", "pets", "items-for-sale", "services", "real-estate", "community", "jobs"];

const looks: Record<string, { icon: LucideIcon; tile: string; chip: string; text: string }> = {
  vehicles: { icon: Car, tile: "from-emerald-400 to-green-600", chip: "hover:bg-emerald-500/10 hover:text-emerald-700 hover:border-emerald-500/30 dark:hover:text-emerald-300", text: "text-emerald-600" },
  "for-rent": { icon: KeyRound, tile: "from-indigo-400 to-blue-700", chip: "hover:bg-indigo-500/10 hover:text-indigo-700 hover:border-indigo-500/30 dark:hover:text-indigo-300", text: "text-indigo-600" },
  pets: { icon: PawPrint, tile: "from-orange-400 to-red-500", chip: "hover:bg-orange-500/10 hover:text-orange-700 hover:border-orange-500/30 dark:hover:text-orange-300", text: "text-orange-600" },
  "items-for-sale": { icon: ShoppingBag, tile: "from-sky-400 to-cyan-600", chip: "hover:bg-sky-500/10 hover:text-sky-700 hover:border-sky-500/30 dark:hover:text-sky-300", text: "text-sky-600" },
  services: { icon: Wrench, tile: "from-amber-400 to-orange-600", chip: "hover:bg-amber-500/10 hover:text-amber-700 hover:border-amber-500/30 dark:hover:text-amber-300", text: "text-amber-600" },
  "real-estate": { icon: Home, tile: "from-lime-400 to-green-600", chip: "hover:bg-lime-500/10 hover:text-lime-700 hover:border-lime-500/30 dark:hover:text-lime-300", text: "text-lime-600" },
  community: { icon: Users, tile: "from-violet-400 to-purple-700", chip: "hover:bg-violet-500/10 hover:text-violet-700 hover:border-violet-500/30 dark:hover:text-violet-300", text: "text-violet-600" },
  jobs: { icon: Briefcase, tile: "from-rose-400 to-pink-600", chip: "hover:bg-rose-500/10 hover:text-rose-700 hover:border-rose-500/30 dark:hover:text-rose-300", text: "text-rose-600" },
};

type Category = { name: string; slug: string; icon: string };
type Sub = { name: string; slug: string };

export function HomeDirectory({
  categories,
  subsByCategory,
}: {
  categories: Category[];
  subsByCategory: Record<string, Sub[]>;
}) {
  const reduce = useReducedMotion();
  const ordered = [...categories].sort((a, b) => {
    const left = columnOrder.indexOf(a.slug);
    const right = columnOrder.indexOf(b.slug);
    return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
  });

  const steps = [
    { icon: Camera, title: "Post your ad", text: "Add photos, a price and your contact details. It takes about two minutes and it is free." },
    { icon: Users, title: "Buyers find you", text: "Your ad shows up in searches, categories and nearby listings right away." },
    { icon: Rocket, title: "Close the deal", text: "Buyers call or email you directly. Meet in a public place and stay safe." },
  ];

  return (
    <div className="pb-4">
      <HomeHero popular={ordered.map((item) => ({ name: item.name, slug: item.slug }))} />
      <section className="mx-auto max-w-[1440px] px-3 pt-2 sm:px-5">
        <Reveal>
          <div className="mb-5 flex items-end justify-between gap-3 px-1">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Browse by category</h2>
              <p className="mt-1 text-sm text-muted-foreground">Pick a category to see what is on offer near you.</p>
            </div>
          </div>
        </Reveal>
        <div className="gap-3 sm:columns-2 lg:columns-3 xl:columns-4">
          {ordered.map((category, index) => {
            const subs = [...(subsByCategory[category.slug] || [])].sort((a, b) => a.name.localeCompare(b.name));
            const look = looks[category.slug] || looks.community;
            const Icon = look.icon;
            return (
              <motion.article
                key={category.slug}
                initial={reduce ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: reduce ? 0 : (index % 4) * 0.07, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                className="lift group/card mb-3 break-inside-avoid rounded-2xl border bg-card/85 p-3.5 shadow-soft backdrop-blur"
              >
                <Link href={`/category/${category.slug}`} className="group flex items-center gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${look.tile} text-white shadow-sm ring-1 ring-black/5 transition duration-300 group-hover/card:rotate-6 group-hover/card:scale-110`}>
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-bold leading-tight tracking-tight">{category.name}</span>
                    <span className="block text-[11px] font-medium text-muted-foreground">{subs.length} categories</span>
                  </span>
                  <ArrowUpRight className={`h-4 w-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${look.text}`} />
                </Link>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {subs.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/category/${category.slug}/${sub.slug}`}
                        className={`block rounded-full border border-transparent bg-muted/70 px-2.5 py-1 text-[12.5px] font-medium leading-4 text-slate-600 transition dark:text-slate-300 ${look.chip}`}
                      >
                        {sub.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <Reveal>
          <h2 className="text-center font-display text-2xl font-extrabold tracking-tight sm:text-3xl">How AdWall works</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.1}>
              <div className="lift relative h-full rounded-2xl border bg-card p-5 shadow-soft">
                <span className="absolute right-4 top-3 font-display text-5xl font-extrabold text-primary/10">{index + 1}</span>
                <span className="bg-aurora grid h-11 w-11 place-items-center rounded-xl text-white"><step.icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="bg-aurora relative overflow-hidden rounded-3xl px-6 py-10 text-center text-white shadow-glow sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 animate-drift rounded-full bg-white/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -right-8 h-52 w-52 animate-drift rounded-full bg-white/15 blur-2xl [animation-delay:-6s]" />
            <h2 className="relative font-display text-2xl font-extrabold sm:text-4xl">Got something to sell?</h2>
            <p className="relative mx-auto mt-2 max-w-lg text-sm text-white/85 sm:text-base">Post a free ad today and let local buyers come to you.</p>
            <Link href="/post" className="btn-shine relative mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:scale-105 active:scale-95">
              Post a free ad <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
