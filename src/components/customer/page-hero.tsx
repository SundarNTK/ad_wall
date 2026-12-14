"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";

type Crumb = { label: string; href?: string };

/** Animated banner that opens every inner page: glowing orbs, grid, gradient title. */
export function PageHero({ eyebrow, title, subtitle, crumbs = [], children, compact = false }: { eyebrow?: string; title: string; subtitle?: string; crumbs?: Crumb[]; children?: React.ReactNode; compact?: boolean }) {
  const reduce = useReducedMotion();
  const fade = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.55, ease: [0.2, 0.8, 0.2, 1] as const } });
  return (
    <section className="relative isolate overflow-hidden border-b">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute -left-20 -top-24 h-64 w-64 animate-drift rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -right-10 top-0 h-56 w-56 animate-drift rounded-full bg-pink-400/25 blur-3xl [animation-delay:-6s]" />
      </div>
      <div className={`mx-auto px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 ${compact ? "py-3 sm:py-4" : "py-5 sm:py-7"}`}>
        {crumbs.length > 0 && (
          <motion.nav {...fade(0)} aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground sm:text-sm">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1">
                {index > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
                {crumb.href ? <Link href={crumb.href} className="transition hover:text-primary">{crumb.label}</Link> : <span className="text-foreground">{crumb.label}</span>}
              </span>
            ))}
          </motion.nav>
        )}
        {eyebrow && <motion.p {...fade(0.05)} className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</motion.p>}
        <motion.h1 {...fade(0.1)} className="font-display text-3xl font-extrabold capitalize tracking-tight sm:text-4xl"><span className="text-gradient">{title}</span></motion.h1>
        {subtitle && <motion.p {...fade(0.18)} className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">{subtitle}</motion.p>}
        {children && <motion.div {...fade(0.26)} className="mt-2">{children}</motion.div>}
      </div>
    </section>
  );
}
