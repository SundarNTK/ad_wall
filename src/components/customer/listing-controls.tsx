"use client";

import { Dropdown } from "@/components/shared/dropdown";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { AdGrid } from "@/components/customer/ad-card";
import type { FieldDef, PublicAd } from "@/types";

type LocationOption = { slug: string; city: string; state: string };

export function ListingView({
  basePath,
  initial,
  fields,
  locations,
  ads,
  total,
  page,
  pages,
}: {
  basePath: string;
  initial: Record<string, string>;
  fields: FieldDef[];
  locations: LocationOption[];
  ads: PublicAd[];
  total: number;
  page: number;
  pages: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");

  function go(next: Record<string, string>, resetPage = true) {
    const params = new URLSearchParams(initial);
    Object.entries(next).forEach(([key, value]) => (value ? params.set(key, value) : params.delete(key)));
    if (resetPage) params.delete("page");
    router.push(`${basePath}?${params.toString()}`);
  }

  const form = (
    <form className="space-y-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const next: Record<string, string> = {};
      data.forEach((value, key) => { next[key] = String(value); });
      if (!data.get("seller")) next.seller = "";
      go(next);
      setOpen(false);
    }}>
      <label className="block text-sm font-medium">Minimum price<input name="minPrice" defaultValue={initial.minPrice || ""} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" /></label>
      <label className="block text-sm font-medium">Maximum price<input name="maxPrice" defaultValue={initial.maxPrice || ""} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" /></label>
      <label className="block text-sm font-medium">Location
        <Dropdown tall name="loc" defaultValue={initial.loc || ""} aria-label="Location" className="mt-1">
          <option value="">Anywhere</option>
          {locations.map((location) => <option key={location.slug} value={location.slug}>{location.city}, {location.state}</option>)}
        </Dropdown>
      </label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="seller" value="private" defaultChecked={initial.seller === "private"} /> Private sellers only</label>
      <label className="block text-sm font-medium">Posted within
        <Dropdown tall name="posted" defaultValue={initial.posted || ""} aria-label="Posted within" className="mt-1">
          <option value="">Any time</option>
          <option value="1">24 hours</option>
          <option value="7">7 days</option>
          <option value="30">30 days</option>
        </Dropdown>
      </label>
      {fields.filter((field) => field.filterable).map((field) => field.type === "number" ? (
        <div key={field.key} className="grid grid-cols-2 gap-2">
          <label className="text-sm font-medium">{field.label} min<input name={`attr_${field.key}_min`} defaultValue={initial[`attr_${field.key}_min`] || ""} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" /></label>
          <label className="text-sm font-medium">max<input name={`attr_${field.key}_max`} defaultValue={initial[`attr_${field.key}_max`] || ""} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" /></label>
        </div>
      ) : field.type === "select" ? (
        <label key={field.key} className="block text-sm font-medium">{field.label}
          <Dropdown tall name={`attr_${field.key}`} defaultValue={initial[`attr_${field.key}`] || ""} aria-label={field.label} className="mt-1">
            <option value="">Any</option>
            {(field.options || []).map((option) => <option key={option}>{option}</option>)}
          </Dropdown>
        </label>
      ) : (
        <label key={field.key} className="block text-sm font-medium">{field.label}
          <input name={`attr_${field.key}`} defaultValue={initial[`attr_${field.key}`] || ""} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" />
        </label>
      ))}
      <button className="btn-shine bg-aurora w-full rounded-full py-2.5 text-sm font-semibold text-white shadow-glow transition active:scale-95">Apply filters</button>
    </form>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="neon-border sticky top-28 hidden rounded-2xl bg-card p-4 shadow-soft lg:block"><h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider"><SlidersHorizontal className="h-4 w-4 text-primary" /> Filters</h2>{form}</aside>
      <div>
        <div className="glass mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-2.5 pl-4">
          <p className="text-sm font-semibold"><span className="text-gradient font-display text-lg font-extrabold">{total}</span> <span className="text-muted-foreground">result{total === 1 ? "" : "s"}</span></p>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center gap-2 rounded-full bg-aurora px-3.5 py-2 text-sm font-semibold text-white shadow-glow transition active:scale-95 lg:hidden" onClick={() => setOpen(true)}><SlidersHorizontal className="h-4 w-4" /> Filters</button>
            <Dropdown site aria-label="Sort by" className="w-48" buttonClassName="!min-h-0 !rounded-full !py-2" value={initial.sort || "newest"} onChange={(event) => go({ sort: event.target.value })}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </Dropdown>
            <div className="rounded-full border p-1 text-sm">
              <button className={`rounded-full px-3 py-1 transition ${view === "grid" ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary"}`} onClick={() => setView("grid")}><LayoutGrid className="mr-1 inline h-3.5 w-3.5" /> Grid</button>
              <button className={`rounded-full px-3 py-1 transition ${view === "list" ? "bg-primary text-primary-foreground shadow-sm" : "hover:text-primary"}`} onClick={() => setView("list")}><List className="mr-1 inline h-3.5 w-3.5" /> List</button>
            </div>
          </div>
        </div>
        <AdGrid ads={ads} view={view} />
        <nav className="mt-6 flex flex-wrap items-center gap-2" aria-label="Pagination">
          {Array.from({ length: Math.min(pages, 8) }).map((_, index) => {
            const number = index + 1;
            const params = new URLSearchParams({ ...initial, page: String(number) });
            return <a key={number} href={`${basePath}?${params.toString()}`} className={`min-w-9 rounded-full px-3 py-1.5 text-center text-sm font-semibold transition hover:-translate-y-0.5 ${number === page ? "bg-aurora text-white shadow-glow" : "border bg-card hover:border-primary/50 hover:text-primary"}`}>{number}</a>;
          })}
          {page < pages && <a className="rounded-full border px-3 py-1 text-sm" href={`${basePath}?${new URLSearchParams({ ...initial, page: String(page + 1) }).toString()}`}>Next</a>}
        </nav>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-card p-5 pb-8" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Filters</h2><button onClick={() => setOpen(false)}>Close</button></div>
            {form}
          </div>
        </div>
      )}
    </div>
  );
}
