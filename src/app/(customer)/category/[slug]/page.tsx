import type { Metadata } from "next";
import Link from "next/link";
import { PromoBanner } from "@/components/customer/promo-banner";
import { PageHero } from "@/components/customer/page-hero";
import { CategoryRail } from "@/components/customer/category-rail";
import { ListingView } from "@/components/customer/listing-controls";
import { dbConnect } from "@/lib/db";
import { Category, SubCategory } from "@/models/Catalog";
import { cached } from "@/lib/cache";
import { activeLocations, activeSubs, searchAds } from "@/lib/services/listings";
import type { PublicAd } from "@/types";

export const dynamic = "force-dynamic";

function readParams(input: Record<string, string | string[] | undefined>) {
  const output: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) output[key] = Array.isArray(value) ? value[0] || "" : value || "";
  return output;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replace(/-/g, " "), alternates: { canonical: `/category/${slug}` } };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const initial = readParams(await searchParams);
  await dbConnect();
  const category = await cached(`cat-active:${slug}`, 60_000, () => Category.findOne({ slug, isActive: true }).lean());
  if (!category) return <p className="p-10 text-center">Category not found.</p>;
  const [result, locations, subs] = await Promise.all([
    searchAds({ ...initial, category: slug, attrs: Object.fromEntries(Object.entries(initial).filter(([key]) => key.startsWith("attr_")).map(([key, value]) => [key.slice(5), value])) }),
    activeLocations(),
    activeSubs(String(category._id)),
  ]);
  return (
    <div>
      <PageHero eyebrow="Category" title={category.name} subtitle={`${result.total} live ad${result.total === 1 ? "" : "s"} in ${category.name}. Pick a sub-category to narrow it down.`} crumbs={[{ label: "Home", href: "/" }, { label: category.name }]}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">{subs.map((sub) => <Link key={sub.slug} className="shrink-0 rounded-full border bg-card/80 px-3.5 py-1.5 text-sm font-medium backdrop-blur transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary hover:shadow-soft" href={`/category/${slug}/${sub.slug}`}>{sub.name}</Link>)}</div>
      </PageHero>
      <div className="mx-auto max-w-[1640px] px-4 sm:px-8 lg:px-14 py-8">
      <CategoryRail ads={result.items as PublicAd[]} categoryName={category.name} />
      <ListingView basePath={`/category/${slug}`} initial={initial} fields={[]} locations={locations.map((item) => ({ slug: item.slug, city: item.city, state: item.state }))} ads={result.items as PublicAd[]} total={result.total} page={result.page} pages={result.pages} />
      <PromoBanner variant="feature" className="mt-10" />
      </div>
    </div>
  );
}

