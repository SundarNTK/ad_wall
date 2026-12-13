"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { priceLabel } from "@/lib/client";
import { ArrowUpRight, BadgeCheck, Briefcase, Calculator, Camera, Car, CreditCard, Layers, Star, ShieldCheck, LayoutGrid, Megaphone, MapPinned, Home, KeyRound, PawPrint, Rocket, ShoppingBag, Users, Wrench, type LucideIcon } from "lucide-react";
import { HomeHero } from "@/components/customer/home-hero";
import { Reveal } from "@/components/customer/reveal";
import { Counter } from "@/components/customer/fx";
import { AdCard } from "@/components/customer/ad-card";
import { Spotlight } from "@/components/customer/spotlight";
import { AdSpaceCard } from "@/components/customer/ad-space-card";
import type { PlaceOpt } from "@/lib/pricing";
import { TRADES } from "@/lib/trades";
import { TRADE_ICONS } from "@/components/customer/trade-icons";
import type { PublicAd } from "@/types";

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
  ads = [],
  stats = { ads: 0, cities: 0 },
  spaces = [],
}: {
  categories: Category[];
  subsByCategory: Record<string, Sub[]>;
  ads?: PublicAd[];
  stats?: { ads: number; cities: number };
  spaces?: PlaceOpt[];
}) {
  const promoted = ads.filter((ad) => (ad.promoRank || 0) >= 2 && ad.images?.[0]?.url).slice(0, 8);
  const featured = ads.filter((ad) => (ad.promoRank || 0) === 1).slice(0, 8);
  const showSpaces = [...spaces].sort((a, b) => ({ billboard: 0, flex: 1, site: 2 })[a.kind] - ({ billboard: 0, flex: 1, site: 2 })[b.kind]).slice(0, 8);
  const subTotal = Object.values(subsByCategory).reduce((sum, list) => sum + list.length, 0);
  const statItems = [
    { label: "Live ads", value: stats.ads, icon: Megaphone },
    { label: "Categories", value: subTotal || categories.length, icon: LayoutGrid },
    { label: "Cities", value: stats.cities, icon: MapPinned },
  ].filter((item) => item.value > 0);
  const trending = ads.slice(0, 8);
  const reduce = useReducedMotion();
  const ordered = [...categories].sort((a, b) => {
    const left = columnOrder.indexOf(a.slug);
    const right = columnOrder.indexOf(b.slug);
    return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
  });

  const steps = [
    { icon: Layers, title: "Design your campaign", text: "Upload your ad creative, then choose website, flex banner, or billboard, the place, the size and how long it runs." },
    { icon: Calculator, title: "See your price", text: "The cost is worked out instantly from the options you pick, with discounts for longer bookings." },
    { icon: ShieldCheck, title: "We review it", text: "Our team checks every ad before it goes anywhere near the public." },
    { icon: CreditCard, title: "Pay and go live", text: "Once approved, pay securely. Your ad is published straight away." },
    { icon: Rocket, title: "Get promoted", text: "Add a Featured, Promoted or Top Spotlight plan to be shown first on the site." },
  ];

  return (
    <div className="pb-4">
      <HomeHero popular={ordered.map((item) => ({ name: item.name, slug: item.slug }))} ads={ads} />

      {statItems.length > 0 && (
        <section className="mx-auto -mt-2 max-w-5xl px-4 sm:px-6">
          <Reveal>
            <div className="neon-border glass grid grid-cols-3 divide-x rounded-3xl p-4 text-center shadow-soft sm:p-6">
              {statItems.map((item) => (
                <div key={item.label} className="flex flex-col items-center px-2">
                  <item.icon className="mb-1 h-5 w-5 text-primary sm:h-6 sm:w-6" />
                  <Counter value={item.value} suffix="+" className="text-gradient font-display text-3xl font-extrabold sm:text-5xl" />
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-foreground/75 sm:text-sm">{item.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      <section className="mx-auto mt-10 max-w-7xl px-3 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border bg-card p-5 shadow-soft sm:p-8">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-primary"><Wrench className="h-3.5 w-3.5" /> Local Pros</p>
                <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">Skilled people, right near you</h2>
                <p className="mt-2 text-sm text-muted-foreground sm:text-base">Plumbers, electricians, mechanics and more. Pick the work you need, see who is closest and call them directly.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <Link href="/pros" className="lift group rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 p-4 text-white shadow-glow">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/80">I need someone</span>
                    <span className="mt-0.5 flex items-center justify-between font-display text-lg font-extrabold">Find near me <ArrowUpRight className="h-5 w-5 transition group-hover:translate-x-1" /></span>
                    <span className="text-xs text-white/85">Search by trade, call or WhatsApp</span>
                  </Link>
                  <Link href="/post?trade=plumber" className="lift group rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">I am a professional</span>
                    <span className="mt-0.5 flex items-center justify-between font-display text-lg font-extrabold">List myself free <ArrowUpRight className="h-5 w-5 text-primary transition group-hover:translate-x-1" /></span>
                    <span className="text-xs text-muted-foreground">Get calls from people nearby</span>
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {TRADES.map((trade, index) => {
                  const Ico = TRADE_ICONS[trade.icon] || Wrench;
                  return (
                    <motion.div key={trade.slug} initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.03 }}>
                      <Link href={`/pros?trade=${trade.slug}`} className="lift group flex h-full flex-col items-center rounded-2xl border bg-background p-3 text-center hover:border-primary/50">
                        <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${trade.color} text-white shadow-md transition group-hover:scale-110 group-hover:-rotate-6`}><Ico className="h-6 w-6" /></span>
                        <span className="mt-2 text-[13px] font-bold leading-tight">{trade.name}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {promoted.length > 0 && (
        <section className="relative mx-auto mt-10 max-w-7xl px-3 sm:px-6">
          <Reveal>
            <div className="mb-4 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Now showing</p>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">In the spotlight</h2>
                <p className="mt-1 text-sm text-muted-foreground">Ads from advertisers on the Promoted and Top Spotlight plans, running on AdWall and around the city.</p>
              </div>
              <Link href="/search" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2">All ads <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
          <Spotlight ads={promoted} />
        </section>
      )}

      {featured.length > 0 && (
        <section className="mx-auto mt-10 max-w-7xl px-3 sm:px-6">
          <Reveal>
            <div className="mb-4 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sky-600"><Star className="h-3.5 w-3.5 fill-sky-500" /> Featured</p>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Featured picks</h2>
                <p className="mt-1 text-sm text-muted-foreground">Ads from advertisers who chose a Featured plan. They are always shown above regular listings.</p>
              </div>
            </div>
          </Reveal>
          <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 py-3 sm:mx-0 sm:px-1">
            {featured.map((ad, index) => <div key={ad.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] md:w-[31%] xl:w-[23.5%]"><AdCard ad={ad} index={index} /></div>)}
          </div>
        </section>
      )}

      {trending.length > 0 && (
        <section className="mx-auto mt-10 max-w-7xl px-3 sm:px-6">
          <Reveal>
            <div className="mb-4 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Just listed</p>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Trending ads near you</h2>
              </div>
              <Link href="/search" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2">View all <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
          <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 py-3 sm:mx-0 sm:px-1">
            {trending.map((ad, index) => (
              <div key={ad.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] md:w-[31%] xl:w-[23.5%]"><AdCard ad={ad} index={index} /></div>
            ))}
          </div>
        </section>
      )}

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
                className="lift group/card spotlight mb-3 break-inside-avoid rounded-2xl border bg-card/85 p-3.5 shadow-soft backdrop-blur"
                onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`); event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`); }}
              >
                <Link href={`/category/${category.slug}`} className="group flex items-center gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${look.tile} text-white shadow-sm ring-1 ring-black/5 transition duration-300 group-hover/card:rotate-6 group-hover/card:scale-110`}>
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-bold leading-tight tracking-tight">{category.name}</span>
                    <span className="block text-xs font-semibold text-foreground/65">{subs.length} categories</span>
                  </span>
                  <ArrowUpRight className={`h-4 w-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${look.text}`} />
                </Link>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {subs.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/category/${category.slug}/${sub.slug}`}
                        className={`block rounded-full border border-transparent bg-muted px-2.5 py-1.5 text-[13px] font-medium leading-4 text-slate-700 transition dark:text-slate-200 ${look.chip}`}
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
          <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-primary">How it works</p>
          <h2 className="text-center font-display text-2xl font-extrabold tracking-tight sm:text-3xl">From idea to live advertisement</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.1}>
              <div className="lift neon-border relative h-full rounded-2xl bg-card p-5 shadow-soft">
                <span className="absolute right-4 top-3 font-display text-5xl font-extrabold text-primary/10">{index + 1}</span>
                <span className="bg-aurora grid h-11 w-11 place-items-center rounded-xl text-white"><step.icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {showSpaces.length > 0 && (
        <section className="mx-auto mt-12 max-w-7xl px-3 sm:px-6">
          <Reveal>
            <div className="mb-4 flex items-end justify-between gap-3 px-1">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Advertise with us</p>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Ad spaces you can book</h2>
                <p className="mt-1 text-sm text-muted-foreground">Website slots, flex banners and billboards. Pick a spot, a size and the dates.</p>
              </div>
              <Link href="/advertise" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2">See all <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </Reveal>
          <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 py-3 sm:mx-0 sm:px-1">
            {showSpaces.map((place) => <div key={place.id} className="w-[72%] shrink-0 snap-start sm:w-[38%] lg:w-[24%]"><AdSpaceCard place={place} /></div>)}
          </div>
        </section>
      )}

      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="bg-aurora relative overflow-hidden rounded-3xl px-6 py-10 text-center text-white shadow-glow sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 animate-drift rounded-full bg-white/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -right-8 h-52 w-52 animate-drift rounded-full bg-white/15 blur-2xl [animation-delay:-6s]" />
            <h2 className="relative font-display text-2xl font-extrabold sm:text-4xl">Ready to be seen?</h2>
            <p className="relative mx-auto mt-2 max-w-lg text-sm text-white/85 sm:text-base">Create your advertisement, pick a flex, billboard or website slot, and go live after a quick review.</p>
            <Link href="/post" className="btn-shine relative mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:scale-105 active:scale-95">
              Create your ad <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
