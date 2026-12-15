"use client";

import type { ComponentType } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BarChart3, Eye, Flame, Heart, Lock, Megaphone, ShieldCheck, Sparkles, Star, Tag, TrendingUp, Wallet, Zap } from "lucide-react";

type Icon = ComponentType<{ className?: string }>;
type Theme = { faces: { Icon: Icon; grad: string }[]; ring: { Icon: Icon; grad: string; label: string }[]; glow: string; title: ReactNode; sub: string };
import type { ReactNode } from "react";

const CUSTOMER: Theme = {
  glow: "bg-fuchsia-400/40",
  faces: [
    { Icon: Megaphone, grad: "from-amber-300 to-orange-500" },
    { Icon: Star, grad: "from-fuchsia-400 to-purple-600" },
    { Icon: Tag, grad: "from-sky-400 to-indigo-600" },
    { Icon: Eye, grad: "from-emerald-300 to-teal-600" },
    { Icon: Heart, grad: "from-rose-400 to-pink-600" },
    { Icon: TrendingUp, grad: "from-yellow-300 to-amber-500" },
  ],
  ring: [
    { Icon: Flame, grad: "from-orange-400 to-rose-500", label: "40% OFF" },
    { Icon: Sparkles, grad: "from-violet-400 to-fuchsia-500", label: "Spotlight" },
    { Icon: Tag, grad: "from-sky-400 to-blue-600", label: "New offer" },
    { Icon: Star, grad: "from-amber-300 to-orange-500", label: "Featured" },
    { Icon: Zap, grad: "from-emerald-400 to-teal-600", label: "Live now" },
    { Icon: Heart, grad: "from-pink-400 to-rose-600", label: "Loved" },
  ],
  title: <>You are a few minutes away from going live on <span className="text-slate-900">Town Port</span>.</>,
  sub: "Flex banners, website slots and promotions. Pay only after approval.",
};

const ADMIN: Theme = {
  glow: "bg-emerald-400/35",
  faces: [
    { Icon: ShieldCheck, grad: "from-emerald-300 to-teal-600" },
    { Icon: BarChart3, grad: "from-cyan-300 to-sky-600" },
    { Icon: Wallet, grad: "from-lime-300 to-emerald-600" },
    { Icon: Lock, grad: "from-slate-400 to-slate-700" },
    { Icon: Eye, grad: "from-teal-300 to-cyan-600" },
    { Icon: Megaphone, grad: "from-amber-300 to-orange-500" },
  ],
  ring: [
    { Icon: ShieldCheck, grad: "from-emerald-400 to-teal-600", label: "Approved" },
    { Icon: Wallet, grad: "from-cyan-400 to-sky-600", label: "Paid" },
    { Icon: BarChart3, grad: "from-teal-300 to-emerald-600", label: "Reports" },
    { Icon: Megaphone, grad: "from-amber-300 to-orange-500", label: "Campaigns" },
    { Icon: Lock, grad: "from-slate-400 to-slate-700", label: "Secure" },
    { Icon: Star, grad: "from-lime-300 to-green-600", label: "Promoted" },
  ],
  title: <>Run every campaign, approval and payment from one desk.</>,
  sub: "Staff sign-in only. Customers use the public login.",
};

const CUBE = 120;
const POSES = ["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"];

/** Pure CSS-3D illustration: a spinning ad cube inside a ring of orbiting offer cards. */
export function AuthArt({ admin }: { admin: boolean }) {
  const reduce = useReducedMotion();
  const theme = admin ? ADMIN : CUSTOMER;
  return (
    <div className="relative flex h-full flex-col items-center justify-center px-8 py-10 text-center">
      <div className="relative grid h-[21rem] w-full max-w-sm scale-[1.35] place-items-center" style={{ perspective: 900 }}>
        <div aria-hidden className={`absolute h-52 w-52 rounded-full blur-3xl ${theme.glow}`} />
        {/* floor shadow */}
        <motion.div aria-hidden className="absolute bottom-6 h-6 w-44 rounded-[50%] bg-slate-950/40 blur-md" animate={reduce ? undefined : { scaleX: [1, 0.8, 1], opacity: [0.5, 0.3, 0.5] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />

        <div className="absolute inset-0 grid place-items-center" style={{ transformStyle: "preserve-3d", transform: "rotateX(-14deg)" }}>
          {/* orbit ring of ad cards */}
          <motion.div className="absolute" style={{ transformStyle: "preserve-3d", width: 0, height: 0 }} animate={reduce ? undefined : { rotateY: [0, -360] }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }}>
            {theme.ring.map(({ Icon, grad, label }, index) => (
              <div key={label} className="absolute -left-[3.2rem] -top-[1.7rem] w-[6.4rem]" style={{ transform: `rotateY(${index * 60}deg) translateZ(158px)` }}>
                <div className={`flex items-center gap-1.5 rounded-xl bg-gradient-to-br ${grad} px-2.5 py-2 text-white shadow-[0_14px_24px_-8px_rgba(0,0,0,0.55)] ring-1 ring-white/40`}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate text-[11px] font-extrabold leading-none">{label}</span>
                </div>
              </div>
            ))}
          </motion.div>

          {/* spinning cube */}
          <motion.div className="absolute" style={{ transformStyle: "preserve-3d", width: CUBE, height: CUBE }} animate={reduce ? { rotateX: -20, rotateY: 30 } : { rotateX: [-22, 22, -22], rotateY: [0, 360] }} transition={reduce ? undefined : { rotateX: { duration: 9, repeat: Infinity, ease: "easeInOut" }, rotateY: { duration: 14, repeat: Infinity, ease: "linear" } }}>
            {theme.faces.map(({ Icon, grad }, index) => (
              <div key={index} className={`absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br ${grad} text-white ring-2 ring-white/50 shadow-[inset_0_0_30px_rgba(255,255,255,0.35)]`} style={{ transform: `${POSES[index]} translateZ(${CUBE / 2}px)`, backfaceVisibility: "hidden" }}>
                <Icon className="h-14 w-14 drop-shadow-lg" />
              </div>
            ))}
          </motion.div>
        </div>

        {/* floating sparks */}
        {[
          { c: "left-4 top-6", d: 0 }, { c: "right-6 top-2", d: 0.8 }, { c: "right-2 bottom-16", d: 1.5 }, { c: "left-2 bottom-20", d: 2.1 },
        ].map((spark) => (
          <motion.span key={spark.c} aria-hidden className={`absolute ${spark.c} text-amber-300`} animate={reduce ? undefined : { scale: [0.6, 1.2, 0.6], rotate: [0, 30, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2.8, repeat: Infinity, delay: spark.d }}>
            <Sparkles className="h-5 w-5 fill-amber-300" />
          </motion.span>
        ))}
      </div>

      <p className="mt-10 max-w-xs text-base font-semibold leading-snug text-white">{theme.title}</p>
      <p className="mt-2 max-w-xs text-xs text-white/70">{theme.sub}</p>
    </div>
  );
}
