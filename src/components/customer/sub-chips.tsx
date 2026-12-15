"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

/** Sub-category picker: a few quick chips, a search box, and one panel listing every type. */
export function SubChips({ base, subs }: { base: string; subs: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const matches = useMemo(() => (term ? subs.filter((sub) => sub.name.toLowerCase().includes(term)) : subs), [subs, term]);
  const quick = subs.slice(0, 6);
  const showPanel = open || term.length > 0;
  const chip = "whitespace-nowrap rounded-full border bg-card/90 px-3 py-1 text-[13px] font-medium transition hover:border-primary/50 hover:bg-primary/5 hover:text-primary";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex w-full items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 shadow-sm focus-within:ring-2 focus-within:ring-primary/30 sm:w-72">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter" && matches[0]) router.push(`${base}/${matches[0].slug}`); if (event.key === "Escape") { setQ(""); setOpen(false); } }}
            placeholder={`Search ${subs.length} types`}
            aria-label="Search sub-categories"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          {q && <button type="button" aria-label="Clear" onClick={() => setQ("")}><X className="h-4 w-4 text-muted-foreground" /></button>}
        </label>
        <div className="no-scrollbar hidden min-w-0 flex-1 items-center gap-1.5 overflow-x-auto lg:flex">
          {quick.map((sub) => <Link key={sub.slug} href={`${base}/${sub.slug}`} className={chip}>{sub.name}</Link>)}
        </div>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={showPanel} className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-[13px] font-bold text-primary-foreground sm:ml-0">
          All types <ChevronDown className={`h-3.5 w-3.5 transition ${showPanel ? "rotate-180" : ""}`} />
        </button>
      </div>
      {showPanel && (
        <div className="max-h-64 overflow-y-auto rounded-2xl border bg-card p-2 shadow-soft">
          {matches.length === 0 ? (
            <p className="px-3 py-4 text-center text-sm text-muted-foreground">No type matches &ldquo;{q}&rdquo;.</p>
          ) : (
            <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {matches.map((sub) => (
                <Link key={sub.slug} href={`${base}/${sub.slug}`} className="rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-primary/10 hover:text-primary">{sub.name}</Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
