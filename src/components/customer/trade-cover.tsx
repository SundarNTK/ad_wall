"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Wrench } from "lucide-react";
import { TRADES } from "@/lib/trades";
import { TRADE_ICONS } from "@/components/customer/trade-icons";

const W = "rgba(255,255,255,";
/** One quiet, fine pattern per trade (pure CSS, no motion), drawn over the trade's colour. */
const PATTERNS: Record<string, { image: string; size?: string }> = {
  plumber: { image: `repeating-radial-gradient(circle at 0% 120%, transparent 0 14px, ${W}.22) 14px 15px)` },
  electrician: { image: `linear-gradient(${W}.18) 1px, transparent 1px), linear-gradient(90deg, ${W}.18) 1px, transparent 1px)`, size: "22px 22px" },
  carpenter: { image: `repeating-linear-gradient(98deg, ${W}.16) 0 1px, transparent 1px 7px)` },
  painter: { image: `repeating-linear-gradient(-35deg, ${W}.16) 0 2px, transparent 2px 12px)` },
  mason: { image: `linear-gradient(${W}.2) 1px, transparent 1px), linear-gradient(90deg, ${W}.2) 1px, transparent 1px)`, size: "40px 14px" },
  "ac-appliance-repair": { image: `radial-gradient(${W}.35) 1.5px, transparent 2px)`, size: "16px 16px" },
  mechanic: { image: `repeating-radial-gradient(circle at 100% 0%, transparent 0 12px, ${W}.18) 12px 13px)` },
  driver: { image: `repeating-linear-gradient(90deg, ${W}.35) 0 18px, transparent 18px 38px)`, size: "100% 2px" },
  welder: { image: `repeating-conic-gradient(from 0deg at 85% 100%, ${W}.14) 0 6deg, transparent 6deg 14deg)` },
  gardener: { image: `radial-gradient(ellipse at 50% 100%, ${W}.2) 0 30%, transparent 31%)`, size: "26px 14px" },
  "cook-catering": { image: `radial-gradient(${W}.28) 2px, transparent 2.5px)`, size: "20px 20px" },
  "home-cleaner": { image: `radial-gradient(${W}.3) 1px, transparent 1.5px), radial-gradient(${W}.2) 1px, transparent 1.5px)`, size: "24px 24px, 36px 36px" },
};

/** Calm, premium banner for a Local Pros card: trade colour, slow light, a fine pattern and a floating icon. */
export function TradeCover({ slug }: { slug: string }) {
  const still = useReducedMotion();
  const trade = TRADES.find((item) => item.slug === slug);
  const Ico = (trade && TRADE_ICONS[trade.icon]) || Wrench;
  const pattern = PATTERNS[slug];
  return (
    <div className="absolute inset-0">
      {pattern && <div className="absolute inset-0 opacity-70" style={{ backgroundImage: pattern.image, backgroundSize: pattern.size }} />}
      <motion.span className="absolute -left-6 -top-10 h-32 w-32 rounded-full bg-white/30 blur-2xl" animate={still ? undefined : { x: [0, 40, 0], y: [0, 14, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
      <motion.span className="absolute -bottom-12 right-6 h-28 w-28 rounded-full bg-black/25 blur-2xl" animate={still ? undefined : { x: [0, -30, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} />
      <motion.span className="absolute -right-3 top-1 text-white/25" animate={still ? undefined : { y: [0, -6, 0], rotate: [10, 14, 10] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
        <Ico strokeWidth={1} className="h-24 w-24" />
      </motion.span>
      <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/20 to-transparent" />
    </div>
  );
}
