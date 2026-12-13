"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Megaphone } from "lucide-react";

const LINES = ["Lighting up the billboard", "Rolling out the banners", "Polishing the spotlight", "Counting the views", "Almost on air"];

/** Advertisement-themed loader: a glowing billboard with a sweeping light and a pulsing megaphone. */
export function AdLoader({ label, compact = false, className = "" }: { label?: string; compact?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const [line, setLine] = useState(0);
  useEffect(() => {
    if (label || reduce) return;
    const timer = setInterval(() => setLine((value) => (value + 1) % LINES.length), 1600);
    return () => clearInterval(timer);
  }, [label, reduce]);
  const size = compact ? "h-20 w-36" : "h-28 w-52";
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-4 text-center ${compact ? "py-8" : "min-h-[55vh] py-16"} ${className}`}>
      <div className="relative">
        <motion.div aria-hidden className="absolute -inset-5 rounded-[2rem] bg-gradient-to-r from-indigo-500/30 via-pink-500/30 to-amber-400/30 blur-2xl" animate={reduce ? undefined : { opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }} transition={{ duration: 2.4, repeat: Infinity }} />
        {/* billboard poles */}
        <span aria-hidden className="absolute -bottom-4 left-[22%] h-5 w-1.5 rounded-b bg-slate-400/70" />
        <span aria-hidden className="absolute -bottom-4 right-[22%] h-5 w-1.5 rounded-b bg-slate-400/70" />
        <div className={`relative ${size} overflow-hidden rounded-2xl border-2 border-white/40 bg-gradient-to-br from-indigo-600 via-fuchsia-600 to-orange-500 shadow-[0_18px_40px_-14px_rgba(79,70,229,0.7)]`}>
          {/* sweeping light */}
          <motion.span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/35 blur-sm" animate={reduce ? undefined : { x: ["0%", "420%"] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} />
          {/* poster lines being "printed" */}
          <div className="absolute inset-x-4 top-4 space-y-2">
            {[0.9, 0.6, 0.75].map((width, index) => (
              <motion.span key={index} className="block h-2 rounded-full bg-white/80" style={{ width: `${width * 100}%`, transformOrigin: "left" }} animate={reduce ? undefined : { scaleX: [0.15, 1, 1, 0.15] }} transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.25, times: [0, 0.4, 0.8, 1], ease: "easeInOut" }} />
            ))}
          </div>
          <div className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white text-fuchsia-600 shadow-lg">
            <motion.span animate={reduce ? undefined : { rotate: [-12, 8, -12], scale: [1, 1.12, 1] }} transition={{ duration: 1.2, repeat: Infinity }}><Megaphone className="h-5 w-5" /></motion.span>
            {!reduce && [0, 1].map((ring) => <motion.span key={ring} aria-hidden className="absolute inset-0 rounded-full border-2 border-white/70" initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: 2.1, opacity: 0 }} transition={{ duration: 1.5, repeat: Infinity, delay: ring * 0.55, ease: "easeOut" }} />)}
          </div>
        </div>
      </div>
      <div className="mt-2 h-5">
        <AnimatePresence mode="wait">
          <motion.p key={label || line} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {label || LINES[line]}
            <span className="inline-flex w-5 justify-start" aria-hidden>
              {[0, 1, 2].map((dot) => <motion.span key={dot} animate={reduce ? undefined : { opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: dot * 0.2 }}>.</motion.span>)}
            </span>
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
