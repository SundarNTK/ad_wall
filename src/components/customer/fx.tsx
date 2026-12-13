"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";

/** Thin gradient bar showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.2 });
  return <motion.div aria-hidden style={{ scaleX }} className="scroll-bar bg-aurora absolute inset-x-0 bottom-0 h-[3px]" />;
}

/** Counts up to `value` once it scrolls into view. */
export function Counter({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const start = performance.now();
    const duration = 1400;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, reduce]);
  return <span ref={ref} className={className}>{shown.toLocaleString("en-IN")}{suffix}</span>;
}

/** Card wrapper whose glow follows the pointer. */
export function Spotlight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`spotlight ${className}`}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
        event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`);
      }}
    >
      {children}
    </div>
  );
}

/** Endless scrolling strip. Items can carry a highlighted value (for example a price). */
export function Ticker({ items }: { items: (string | { label: string; value?: string })[] }) {
  if (!items.length) return null;
  const rows = items.map((item) => (typeof item === "string" ? { label: item } : item));
  const row = [...rows, ...rows];
  return (
    <div className="ticker-mask overflow-hidden" aria-label="Latest ads">
      <div className="ticker-track flex gap-3">
        {row.map((item, index) => (
          <span key={`${item.label}-${index}`} aria-hidden={index >= rows.length} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="max-w-[16rem] truncate">{item.label}</span>
            {item.value && <span className="font-display font-extrabold text-primary">{item.value}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
