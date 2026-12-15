import { PAID_ADS } from "@/lib/features";

/** How each paid promotion level looks everywhere on the site, so buyers can tell them apart at a glance. */
export const TIERS: Record<number, { name: string; badge: string; ring: string }> = {
  3: { name: "Top Spotlight", badge: "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900", ring: "ring-2 ring-amber-400/80 shadow-[0_0_28px_-6px_rgba(251,191,36,0.7)]" },
  2: { name: "Promoted", badge: "bg-aurora text-white", ring: "ring-2 ring-primary/60 shadow-glow" },
  1: { name: "Featured", badge: "bg-sky-500 text-white", ring: "ring-2 ring-sky-400/60" },
};
/** Paid tiers are hidden while paid advertising is switched off (see lib/features). */
export const tierOf = (rank?: number) => (PAID_ADS ? TIERS[Math.min(3, Math.max(0, rank || 0))] : undefined);
