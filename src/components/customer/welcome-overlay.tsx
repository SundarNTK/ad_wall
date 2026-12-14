"use client";

import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

/** Small corner toast shown just before redirecting after sign-in. */
export function WelcomeOverlay({ name, admin }: { name: string; admin: boolean }) {
  const first = name.split(" ")[0];
  // Rendered on <body>: inside the glass card a transform/backdrop filter would make "fixed" relative to the card, not the screen.
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4">
    <motion.div
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      role="status"
      aria-live="polite"
      className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl shadow-slate-900/20 dark:border-emerald-900 dark:bg-slate-900"
    >
      <div className="flex items-center gap-3 p-3.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><CheckCircle2 className="h-5 w-5" /></span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">Welcome back{first ? `, ${first}` : ""}!</p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{admin ? "Opening your dashboard…" : "Signed in successfully"}</p>
        </div>
      </div>
      <motion.div className="h-1 origin-left bg-emerald-500" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.5, ease: "linear" }} />
    </motion.div>
    </div>
    ,
    document.body,
  );
}
