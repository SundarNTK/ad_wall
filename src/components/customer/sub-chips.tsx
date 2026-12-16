"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { lookOf } from "@/components/customer/category-looks";
import { subIcon } from "@/components/customer/sub-icons";

type Sub = { slug: string; name: string; count?: number };

/** Tiles shown before "See all", next to the "All" tile. */
const QUICK = 9;

/** Type filter: an icon tile per type (the ones with ads first), searchable when opened. */
export function SubChips({ base, subs, active = "", total }: { base: string; subs: Sub[]; active?: string; total?: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const look = lookOf(base.split("/")[2] || "");
  const term = q.trim().toLowerCase();
  const ranked = useMemo(() => [...subs].sort((a, b) => (b.count || 0) - (a.count || 0)), [subs]);
  const current = ranked.find((sub) => sub.slug === active);
  const ordered = current ? [current, ...ranked.filter((sub) => sub.slug !== active)] : ranked;
  const matches = term ? ordered.filter((sub) => sub.name.toLowerCase().includes(term)) : ordered;
  const shown = open ? matches : ordered.slice(0, QUICK);

  function close() { setOpen(false); setQ(""); }

  const tile = (on: boolean) => `group relative flex min-w-0 items-center gap-2.5 overflow-hidden rounded-2xl border p-2 pr-3 transition duration-300 ${on ? "border-primary bg-primary text-primary-foreground shadow-glow" : `bg-background hover:-translate-y-0.5 hover:shadow-soft ${look.ring}`}`;

  const card = (key: string, href: string, name: string, count: number | undefined, on: boolean, Icon: typeof Search) => (
    <Link key={key} href={href} aria-current={on ? "page" : undefined} className={tile(on)}>
      {!on && <span className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${look.wash} to-transparent opacity-0 transition group-hover:opacity-100`} />}
      <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition group-hover:scale-110 group-hover:-rotate-6 ${on ? "bg-white/20" : count ? `bg-gradient-to-br ${look.icon_bg} text-white shadow-md` : `bg-muted ${look.text}`}`}>
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
      </span>
      <span className="relative min-w-0 leading-tight">
        <span className="block truncate text-[13px] font-bold">{name}</span>
        <span className={`block truncate text-[11px] font-medium ${on ? "text-primary-foreground/80" : count ? look.text : "text-muted-foreground"}`}>{count ? `${count} ad${count === 1 ? "" : "s"}` : "No ads yet"}</span>
      </span>
    </Link>
  );

  return (
    <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
      <div className={`flex flex-wrap items-center gap-3 bg-gradient-to-r ${look.wash} to-transparent px-3 py-2.5 sm:px-4`}>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${look.icon_bg} text-white shadow-md`}><look.icon className="h-5 w-5" strokeWidth={1.8} /></span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="font-display text-sm font-extrabold sm:text-base">What are you looking for?</p>
          <p className="text-xs text-muted-foreground">{subs.length} types to choose from</p>
        </div>
        {open && (
          <label className="order-last flex w-full items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 focus-within:ring-2 focus-within:ring-primary/30 sm:order-none sm:w-72">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={q}
              onChange={(event) => setQ(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter" && term && matches[0]) router.push(`${base}/${matches[0].slug}`); if (event.key === "Escape") close(); }}
              placeholder="Search a type"
              aria-label="Search types"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            {q && <button type="button" aria-label="Clear" onClick={() => setQ("")}><X className="h-4 w-4 text-muted-foreground" /></button>}
          </label>
        )}
        {subs.length > QUICK && (
          <button type="button" onClick={() => (open ? close() : setOpen(true))} aria-expanded={open} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[13px] font-bold text-primary-foreground transition active:scale-95">
            {open ? "Show less" : `See all ${subs.length}`} <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
      <motion.div layout="size" transition={{ duration: 0.25 }} className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto p-3 sm:grid-cols-3 lg:grid-cols-5">
        {!term && (
          <Link href={base} aria-current={!active ? "page" : undefined} className={tile(!active)}>
            <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl ${!active ? "bg-white/20" : `bg-muted ${look.text}`}`}><ArrowRight className="h-[18px] w-[18px]" /></span>
            <span className="relative min-w-0 leading-tight">
              <span className="block truncate text-[13px] font-bold">Show all</span>
              <span className={`block text-[11px] font-medium ${!active ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{total || 0} ad{total === 1 ? "" : "s"}</span>
            </span>
          </Link>
        )}
        <AnimatePresence initial={false}>
          {shown.map((sub) => (
            <motion.div key={sub.slug} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="grid min-w-0">
              {card(sub.slug, `${base}/${sub.slug}`, sub.name, sub.count, sub.slug === active, subIcon(sub.name, look.icon))}
            </motion.div>
          ))}
        </AnimatePresence>
        {shown.length === 0 && <p className="col-span-full py-4 text-center text-sm text-muted-foreground">No type matches &ldquo;{q}&rdquo;.</p>}
      </motion.div>
    </div>
  );
}
