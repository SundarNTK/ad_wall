import { Footer, Header } from "@/components/customer/shell";
import { MobileNav } from "@/components/customer/mobile-nav";
import { NavProgress } from "@/components/customer/nav-progress";
import { ScrollTop } from "@/components/customer/scroll-top";
import { activeCategories, activeLocations, getSettings } from "@/lib/services/listings";

// Cached for a minute instead of rebuilt on every visit: this is what keeps pages fast.
export const revalidate = 60;

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  let siteName = "Town Port";
  let categories: { name: string; slug: string }[] = [];
  let locations: { slug: string; city: string }[] = [];
  try {
    const [settings, rows, places] = await Promise.all([getSettings(), activeCategories(), activeLocations()]);
    siteName = settings.siteName || siteName;
    if (["classinest", "adwall"].includes(siteName.toLowerCase())) siteName = "Town Port";
    categories = rows.map((row) => ({ name: row.name, slug: row.slug }));
    locations = places.map((place) => ({ slug: place.slug, city: place.city }));
  } catch {
    siteName = "Town Port";
  }
  return (
    <div className="site-bg min-h-screen">
      <NavProgress />
      <ScrollTop />
      <Header siteName={siteName} categories={categories} locations={locations} />
      <main className="pb-20 md:pb-0">{children}</main>
      <Footer siteName={siteName} />
      <MobileNav />
    </div>
  );
}
