import { PromoBanner } from "@/components/customer/promo-banner";
import { PageHero } from "@/components/customer/page-hero";
import { SubChips } from "@/components/customer/sub-chips";
import { CategoryRail } from "@/components/customer/category-rail";
import { ListingView } from "@/components/customer/listing-controls";
import { dbConnect } from "@/lib/db";
import { Category, SubCategory } from "@/models/Catalog";
import { cached } from "@/lib/cache";
import { activeLocations, activeSubs, searchAds, subCounts } from "@/lib/services/listings";
import type { FieldDef, PublicAd } from "@/types";

export async function SubcategoryListing({ categorySlug, subSlug, initial }: { categorySlug: string; subSlug: string; initial: Record<string, string> }) {
  await dbConnect();
  const category = await cached(`cat-slug:${categorySlug}`, 60_000, () => Category.findOne({ slug: categorySlug }).lean());
  const sub = category ? await cached(`sub-slug:${category._id}:${subSlug}`, 60_000, () => SubCategory.findOne({ category: category._id, slug: subSlug }).lean()) : null;
  const [result, locations] = await Promise.all([
    searchAds({
      ...initial,
      category: categorySlug,
      sub: subSlug,
      attrs: Object.fromEntries(Object.entries(initial).filter(([key]) => key.startsWith("attr_")).map(([key, value]) => [key.slice(5), value])),
    }),
    activeLocations(),
  ]);
  const [subs, counts] = category ? await Promise.all([activeSubs(String(category._id)), subCounts(String(category._id))]) : [[], {} as Record<string, number>];
  return (
    <div>
      <PageHero eyebrow={category?.name || "Listings"} title={sub?.name || "Listings"} subtitle={`${result.total} live ad${result.total === 1 ? "" : "s"} right now.`} crumbs={[{ label: "Home", href: "/" }, { label: category?.name || "Category", href: `/category/${categorySlug}` }, { label: sub?.name || "Listings" }]} compact>
        <SubChips base={`/category/${categorySlug}`} active={subSlug} total={Object.values(counts).reduce((sum, value) => sum + value, 0)} subs={subs.map((item) => ({ slug: item.slug, name: item.name, count: counts[String(item._id)] || 0 }))} />
      </PageHero>
    <div className="mx-auto px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 py-4 sm:py-5">
      <div>
        <CategoryRail ads={result.items as PublicAd[]} categoryName={sub?.name || category?.name || "this category"} />
        <ListingView
          basePath={`/category/${categorySlug}/${subSlug}`}
          initial={initial}
          fields={(sub?.fields || []) as FieldDef[]}
          locations={locations.map((item) => ({ slug: item.slug, city: item.city, state: item.state }))}
          ads={result.items as PublicAd[]}
          total={result.total}
          page={result.page}
          pages={result.pages}
        />
        <PromoBanner variant="post" className="mt-10" />
      </div>
    </div>
    </div>
  );
}
