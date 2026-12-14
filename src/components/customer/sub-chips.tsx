"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

/** Sub-category chips: all wrap in view, two rows shown first, one tap shows the rest. */
export function SubChips({ base, subs }: { base: string; subs: { slug: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-start gap-2">
      <div className={`flex min-w-0 flex-1 flex-wrap gap-1.5 overflow-hidden ${open ? "" : "max-h-[4.1rem]"}`}>
        {subs.map((sub) => (
          <Link key={sub.slug} href={`${base}/${sub.slug}`} className="whitespace-nowrap rounded-full border bg-card/90 px-3 py-1 text-[13px] font-medium transition hover:border-primary/50 hover:bg-primary/5 hover:text-primary">
            {sub.name}
          </Link>
        ))}
      </div>
      {subs.length > 8 && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-1 text-[13px] font-bold text-primary-foreground">
          {open ? "Less" : `All ${subs.length}`} <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  );
}
