"use client";

import { PAID_ADS } from "@/lib/features";
import Link from "next/link";
import { ArrowUpRight, Megaphone, Rocket, Sparkles } from "lucide-react";
import { Reveal } from "@/components/customer/reveal";

const copy = {
  post: { icon: Rocket, eyebrow: "Advertise with Town Port", title: "Reach local buyers today", text: "Choose a flex banner or website slot, see the price, and go live after approval.", cta: "Create your ad", href: "/post" },
  feature: { icon: Megaphone, eyebrow: "Stand out", title: "Want more eyes on your ad?", text: "Get a Promoted badge, a top spot in listings and a place on the home billboard.", cta: "Ask about promotion", href: "/contact" },
} as const;

/** House-ad banner placed between content to promote posting / promotion. */
export function PromoBanner({ variant = "post", className = "", stacked = false }: { variant?: keyof typeof copy; className?: string; stacked?: boolean }) {
  if (!PAID_ADS) return null;
  const item = copy[variant];
  const Icon = item.icon;
  return (
    <Reveal className={className}>
      <div className="bg-aurora relative overflow-hidden rounded-3xl px-5 py-6 text-white shadow-glow sm:px-9 sm:py-8">
        <div className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 animate-drift rounded-full bg-white/20 blur-2xl" />
        {!stacked && <Sparkles className="pointer-events-none absolute right-24 top-5 hidden h-5 w-5 animate-float text-white/70 sm:block" />}
        <Icon className={`pointer-events-none absolute -bottom-4 right-4 h-24 w-24 -rotate-12 text-white/15 ${stacked ? "" : "hidden sm:block sm:right-8 sm:h-28 sm:w-28"}`} />
        <div className={`relative flex flex-col items-start justify-between gap-4 ${stacked ? "" : "sm:flex-row sm:items-center"}`}>
          <div className={stacked ? "" : "max-w-xl"}>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">{item.eyebrow}</p>
            <h3 className="mt-1 font-display text-xl font-extrabold sm:text-2xl">{item.title}</h3>
            <p className="mt-1 text-sm text-white/85">{item.text}</p>
          </div>
          <Link href={item.href} className="btn-shine inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-lg transition hover:scale-105 active:scale-95">
            {item.cta} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}
