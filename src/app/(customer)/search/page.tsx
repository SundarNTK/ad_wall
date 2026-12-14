import type { Metadata } from "next";
import { PromoBanner } from "@/components/customer/promo-banner";
import { PageHero } from "@/components/customer/page-hero";
import { ListingView } from "@/components/customer/listing-controls";
import { SaveSearch } from "@/components/customer/save-search";
import { dbConnect } from "@/lib/db";
import { activeLocations, searchAds } from "@/lib/services/listings";
import type { PublicAd } from "@/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Search", alternates: { canonical: "/search" } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const initial: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) initial[key] = Array.isArray(value) ? value[0] || "" : value || "";
  await dbConnect();
  const [result, locations] = await Promise.all([
    searchAds({ ...initial, attrs: Object.fromEntries(Object.entries(initial).filter(([key]) => key.startsWith("attr_")).map(([key, value]) => [key.slice(5), value])) }),
    activeLocations(),
  ]);
  return (
    <div>
      <PageHero eyebrow="Search" title={initial.q ? `Results for “${initial.q}”` : "All listings"} subtitle={`${result.total} ad${result.total === 1 ? "" : "s"} found.`} crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]} compact>
        <SaveSearch query={initial} />
      </PageHero>
    <div className="mx-auto px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 py-4 sm:py-5">
      <div className="mt-6">
        <ListingView basePath="/search" initial={initial} fields={[]} locations={locations.map((item) => ({ slug: item.slug, city: item.city, state: item.state }))} ads={result.items as PublicAd[]} total={result.total} page={result.page} pages={result.pages} />
        <PromoBanner variant="post" className="mt-10" />
      </div>
    </div>
    </div>
  );
}
