"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Briefcase, Car, ChevronRight, Home, PawPrint, Wrench } from "lucide-react";

type Crumb = { label: string; href?: string };

/** Animated banner that opens every inner page: glowing orbs, grid, gradient title. */
export function PageHero({ eyebrow, title, subtitle, crumbs = [], children, action, compact = false }: { eyebrow?: string; title: string; subtitle?: string; crumbs?: Crumb[]; children?: React.ReactNode; action?: React.ReactNode; compact?: boolean }) {
  const reduce = useReducedMotion();
  const fade = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] as const } });
  return (
    <section className="relative isolate overflow-hidden border-b">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute -left-20 -top-24 h-64 w-64 animate-drift rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -right-10 top-0 h-56 w-56 animate-drift rounded-full bg-orange-400/20 blur-3xl [animation-delay:-6s]" />
        <div className="pointer-events-none absolute right-[6%] top-2 hidden h-16 w-64 lg:block">
          {[
            { Icon: Car, c: "right-48 top-[10%]", g: "from-blue-500 to-blue-700", d: "0s" },
            { Icon: Home, c: "right-36 top-[35%]", g: "from-emerald-400 to-emerald-600", d: "-2s" },
            { Icon: Briefcase, c: "right-24 top-[10%]", g: "from-rose-400 to-rose-600", d: "-4s" },
            { Icon: PawPrint, c: "right-12 top-[35%]", g: "from-orange-400 to-orange-600", d: "-6s" },
            { Icon: Wrench, c: "right-0 top-[10%]", g: "from-sky-400 to-sky-600", d: "-3s" },
          ].map(({ Icon, c, g, d }) => (
            <span key={c} style={{ animationDelay: d }} className={`absolute ${c} grid h-8 w-8 animate-float place-items-center rounded-2xl bg-gradient-to-br ${g} text-white opacity-90 shadow-lg`}><Icon className="h-4 w-4" strokeWidth={1.7} /></span>
          ))}
          
        </div>
      </div>
      <div className={`mx-auto px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 ${compact ? "py-2.5 sm:py-3" : "py-3 sm:py-4"}`}>
        {crumbs.length > 0 && (
          <motion.nav {...fade(0)} aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground sm:text-sm">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1">
                {index > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
                {crumb.href ? <Link href={crumb.href} className="transition hover:text-primary">{crumb.label}</Link> : <span className="text-foreground">{crumb.label}</span>}
              </span>
            ))}
          </motion.nav>
        )}
        {eyebrow && crumbs.length === 0 && <motion.p {...fade(0.05)} className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</motion.p>}
        <motion.h1 {...fade(0.1)} className="font-display text-2xl font-extrabold capitalize tracking-tight sm:text-3xl"><span className="text-primary">{title}</span></motion.h1>
        {(subtitle || action) && (
          <motion.div {...fade(0.18)} className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {subtitle && <p className="max-w-3xl text-sm text-muted-foreground">{subtitle}</p>}
            {action}
          </motion.div>
        )}
        {children && <motion.div {...fade(0.26)} className="mt-2">{children}</motion.div>}
      </div>
    </section>
  );
}
