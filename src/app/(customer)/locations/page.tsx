import type { Metadata } from "next";
import { dbConnect } from "@/lib/db";
import { Location } from "@/models/Catalog";
import { PageHero } from "@/components/customer/page-hero";
import { Reveal } from "@/components/customer/reveal";
import { MapPin } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Locations", alternates: { canonical: "/locations" } };

export default async function LocationsPage() {
  let groups: Record<string, { city: string; slug: string }[]> = {};
  try {
    await dbConnect();
    const rows = await Location.find({ isActive: true }).sort({ state: 1, city: 1 }).lean();
    groups = rows.reduce<Record<string, { city: string; slug: string }[]>>((all, row) => {
      all[row.state] = all[row.state] || [];
      all[row.state].push({ city: row.city, slug: row.slug });
      return all;
    }, {});
  } catch {
    groups = {};
  }
  return (
    <div>
      <PageHero eyebrow="Explore" title="Locations" subtitle="Pick your city to see ads posted close to you." crumbs={[{ label: "Home", href: "/" }, { label: "Locations" }]} />
      <div className="mx-auto grid max-w-5xl gap-5 px-4 py-10 md:grid-cols-2">
        {Object.entries(groups).map(([state, cities], index) => (
          <Reveal key={state} delay={(index % 2) * 0.08}>
            <section className="lift h-full rounded-2xl border bg-card p-5 shadow-soft">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold"><span className="bg-aurora grid h-8 w-8 place-items-center rounded-lg text-white"><MapPin className="h-4 w-4" /></span>{state}</h2>
              <div className="mt-3 flex flex-wrap gap-2">{cities.map((city) => <a key={city.slug} href={`/search?loc=${city.slug}`} className="rounded-full border bg-background px-3 py-1.5 text-sm font-medium transition hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 hover:text-primary">{city.city}</a>)}</div>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
