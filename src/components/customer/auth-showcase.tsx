"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, MapPin, Megaphone, Sparkles, Star } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";

const pic = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=70`;

const POSTERS = [
  { img: pic("1588623598822-9ff0cd048b8a"), tag: "Top Spotlight", tagClass: "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900", title: "Heritage Café Grand Opening", place: "Rue Dumas, Pondy", pos: "left-[4%] top-0 w-[44%] -rotate-6", delay: 0 },
  { img: pic("1594761047831-e95256994bcc"), tag: "Promoted", tagClass: "bg-aurora text-white", title: "Festival Bazaar Mega Sale", place: "Nehru Street", pos: "right-[2%] top-[10%] w-[42%] rotate-3", delay: 0.8 },
  { img: pic("1532633130319-f16ab0a3a9c4"), tag: "Featured", tagClass: "bg-sky-500 text-white", title: "Auto Care Weekend Offer", place: "MG Road Signal", pos: "left-[28%] top-[54%] w-[42%] rotate-2", delay: 1.6 },
];

const STRIP = ["Flex banners", "Website slots", "Top Spotlight", "Billboards coming soon", "Pay after approval", "Go live in minutes"];

/** Animated advertisement-themed side panel for the sign-in screens. */
export function AuthShowcase({ admin }: { admin: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className={`relative hidden overflow-hidden text-white lg:flex ${admin ? "bg-gradient-to-br from-harbor-950 via-harbor-800 to-harbor-600" : "bg-slate-950"}`}>
      <div className="grid-bg absolute inset-0 opacity-25 invert" />
      <div className="absolute -left-20 top-0 h-72 w-72 animate-drift rounded-full bg-orange-400/25 blur-3xl" />
      <div className="absolute bottom-10 right-0 h-80 w-80 animate-drift rounded-full bg-pink-500/30 blur-3xl [animation-delay:-7s]" />
      <div className="absolute left-1/3 top-1/3 h-64 w-64 animate-drift rounded-full bg-indigo-400/30 blur-3xl [animation-delay:-3s]" />

      <div className="relative flex h-full w-full flex-col justify-between p-10 xl:p-12">
        <Link href={admin ? "/admin/login" : "/"} className="inline-flex w-fit" aria-label="AdWall">
          <BrandLogo glass priority className="h-11" />
        </Link>

        <div className="relative my-6 min-h-[26rem] flex-1">
          {POSTERS.map((poster) => (
            <motion.div
              key={poster.title}
              initial={reduce ? false : { opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.2 + poster.delay * 0.3, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className={`absolute ${poster.pos}`}
            >
              <motion.div animate={reduce ? undefined : { y: [0, -12, 0] }} transition={{ duration: 6 + poster.delay, repeat: Infinity, ease: "easeInOut", delay: poster.delay }} className="overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.7)]">
                <div className="relative aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={poster.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow ${poster.tagClass}`}><Sparkles className="h-3 w-3" /> {poster.tag}</span>
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p className="line-clamp-1 font-display text-sm font-extrabold">{poster.title}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/75"><MapPin className="h-3 w-3" /> {poster.place}<Eye className="ml-2 h-3 w-3" /> live</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
          <motion.span animate={reduce ? undefined : { rotate: [0, 12, 0], scale: [1, 1.1, 1] }} transition={{ duration: 5, repeat: Infinity }} className="absolute right-[4%] -top-1 grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-amber-300 backdrop-blur"><Star className="h-6 w-6 fill-amber-300" /></motion.span>
          <motion.span animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, delay: 1 }} className="absolute bottom-[4%] right-[8%] grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-pink-300 backdrop-blur"><Megaphone className="h-6 w-6" /></motion.span>
        </div>

        <div>
          <motion.h2 initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="max-w-md font-display text-3xl font-extrabold leading-tight xl:text-4xl">
            {admin ? "Run every campaign from one desk." : "Your ad, in front of the whole city."}
          </motion.h2>
          <p className="mt-3 max-w-md text-sm text-slate-200 xl:text-base">
            {admin ? "Approve ads, set spaces and prices, and track every payment." : "Pick a flex banner or website slot, see the price, and go live after approval."}
          </p>
          <div className="ticker-mask mt-6 overflow-hidden rounded-full border border-white/15 bg-white/5 py-2 backdrop-blur">
            <div className="ticker-track flex gap-8 whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-white/80">
              {[...STRIP, ...STRIP].map((item, index) => <span key={index} className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-amber-300" />{item}</span>)}
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-400">{admin ? "Staff sign-in. Customers use the public login." : "Same password works on both portals when your role allows it."}</p>
        </div>
      </div>
    </div>
  );
}
