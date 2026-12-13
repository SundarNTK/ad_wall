"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Megaphone, Sparkles } from "lucide-react";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9", "#f97316"];

/** Full-screen "signed in" celebration with a billboard-style welcome card, shown just before redirecting. */
export function WelcomeOverlay({ name, admin }: { name: string; admin: boolean }) {
  const reduce = useReducedMotion();
  const first = name.split(" ")[0];
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-slate-950/70 p-4 backdrop-blur-md" role="status" aria-live="polite">
      {!reduce && Array.from({ length: 28 }).map((_, index) => (
        <motion.span
          key={index}
          className="absolute top-0 h-2.5 w-1.5 rounded-sm"
          style={{ left: `${(index * 37) % 100}%`, background: COLORS[index % COLORS.length] }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: "105vh", opacity: [1, 1, 0.8], rotate: 360 + index * 25 }}
          transition={{ duration: 1.6 + (index % 5) * 0.25, delay: (index % 7) * 0.06, ease: "easeIn" }}
        />
      ))}
      <motion.div initial={{ opacity: 0, scale: 0.8, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="relative w-full max-w-md overflow-hidden rounded-3xl bg-card text-center shadow-[0_40px_100px_-20px_rgba(0,0,0,0.7)]">
        <div className="bg-aurora relative px-6 pb-12 pt-8 text-white">
          <div className="pointer-events-none absolute -left-8 -top-10 h-40 w-40 animate-drift rounded-full bg-white/25 blur-2xl" />
          <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] backdrop-blur"><Megaphone className="h-3.5 w-3.5" /> {admin ? "Admin desk" : "AdWall"}</span>
          <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="relative mt-4 font-display text-3xl font-extrabold">Welcome back{first ? `, ${first}` : ""}!</motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="relative mt-1 text-sm text-white/85">{admin ? "Your campaigns and approvals are ready." : "Your ads are waiting for you."}</motion.p>
        </div>
        <div className="relative px-6 pb-7">
          <div className="relative mx-auto -mt-9 h-[4.5rem] w-[4.5rem]">
            {[0, 1].map((ring) => <motion.span key={ring} className="absolute inset-0 rounded-full bg-emerald-400/40" initial={{ scale: 0.7, opacity: 0.9 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 1.2, delay: 0.3 + ring * 0.3, repeat: 1 }} />)}
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.15 }} className="absolute inset-0 grid place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/40 ring-4 ring-card">
              <svg viewBox="0 0 52 52" className="h-9 w-9" aria-hidden>
                <motion.path d="M14 27 l8 8 l16 -18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.45 }} />
              </svg>
            </motion.div>
          </div>
          <p className="mt-4 font-display text-lg font-extrabold">Signed in successfully</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground"><Sparkles className="h-3.5 w-3.5 text-primary" /> {admin ? "Opening your dashboard" : "Taking you in"}…</p>
          <div className="mx-auto mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-muted"><motion.div className="bg-aurora h-full" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.6, ease: "easeInOut" }} /></div>
        </div>
      </motion.div>
    </motion.div>
  );
}
