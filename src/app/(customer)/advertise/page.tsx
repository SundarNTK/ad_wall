import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Calculator, Check, CreditCard, Layers, Rocket, ShieldCheck, Star } from "lucide-react";
import { PageHero } from "@/components/customer/page-hero";
import { Reveal } from "@/components/customer/reveal";
import { AdSpaceCard } from "@/components/customer/ad-space-card";
import { loadAdMasters } from "@/lib/services/advertising";
import { money, type AdMasters } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Advertise with AdWall", description: "Book website slots, flex banners and billboards. See every space, size, duration and promotion plan with prices." };

const FLOW = [
  { icon: Layers, title: "Create your ad", text: "Add your details and upload the advertisement artwork." },
  { icon: Calculator, title: "Choose and see the price", text: "Pick website, flex or billboard, the place, size and time. The cost updates as you choose." },
  { icon: ShieldCheck, title: "Admin approval", text: "Our team reviews your ad and approves it, or tells you what to fix." },
  { icon: CreditCard, title: "Pay securely", text: "After approval you pay once from My Ads. Nothing is charged before that." },
  { icon: Rocket, title: "Published", text: "Your ad goes live at once, with your promotion shown on top." },
];

function Heading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <Reveal>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
      {text && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{text}</p>}
    </Reveal>
  );
}

export default async function AdvertisePage() {
  let masters: AdMasters | null = null;
  try {
    masters = await loadAdMasters();
  } catch {
    masters = null;
  }
  const places = masters?.places || [];
  const hasBillboards = places.some((place) => place.kind === "billboard");
  const sizeRows = (masters?.sizes || []).filter((size) => hasBillboards || size.kind !== "billboard");
  const groups = [
    { key: "billboard", title: "Billboards", text: "Premium large-format locations with the widest reach." },
    { key: "flex", title: "Flex banners", text: "Printed banners at busy junctions, signals and facades." },
    { key: "site", title: "Website slots", text: "Placements on AdWall itself, seen by everyone who browses." },
  ] as const;

  return (
    <div className="pb-6">
      <PageHero eyebrow="Advertise" title="Put your brand where people look" subtitle="Run your advertisement on AdWall, on flex banners around Puducherry and Tamil Nadu. Billboards are coming soon. Every price is clear before you commit.">
        <div className="flex flex-wrap gap-3">
          <Link href="/post" className="btn-shine inline-flex items-center gap-2 rounded-full bg-aurora px-6 py-3 text-sm font-bold text-white shadow-glow transition hover:scale-105 active:scale-95">Create your ad <ArrowUpRight className="h-4 w-4" /></Link>
          <a href="#plans" className="inline-flex items-center gap-2 rounded-full border bg-card px-6 py-3 text-sm font-semibold transition hover:bg-muted">See promotion plans</a>
        </div>
      </PageHero>

      <section className="mx-auto mt-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Heading eyebrow="How it works" title="Five steps from idea to live ad" />
        <ol className="relative mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          <span aria-hidden className="absolute left-0 right-0 top-[18px] hidden border-t border-dashed border-primary/30 lg:block" />
          {FLOW.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.06}>
              <li className="relative flex gap-3 lg:block">
                <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-sm font-extrabold text-primary ring-4 ring-background">{index + 1}</span>
                <div className="lg:mt-3">
                  <h3 className="font-display text-base font-bold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {groups.map((group) => {
        const list = places.filter((place) => place.kind === group.key);
        if (!list.length) return null;
        return (
          <section key={group.key} className="mx-auto mt-12 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
            <Heading eyebrow={`${list.length} available`} title={group.title} text={group.text} />
            <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {list.map((place) => <Reveal key={place.id}><AdSpaceCard place={place} /></Reveal>)}
            </div>
          </section>
        );
      })}

      {!hasBillboards && (
        <section className="mx-auto mt-12 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
          <Reveal>
            <div className="neon-border relative overflow-hidden rounded-3xl bg-card p-6 shadow-soft sm:p-8">
              <span className="rounded-full bg-rose-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">Coming soon</span>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Billboards</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Large-format billboard locations in Puducherry and across Tamil Nadu are on the way. For now you can book flex banners and website slots.</p>
            </div>
          </Reveal>
        </section>
      )}

      {sizeRows.length > 0 && (
        <section className="mx-auto mt-12 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
          <Heading eyebrow="Sizes" title={hasBillboards ? "Flex and billboard sizes" : "Flex sizes"} text="The size rate is added to the daily space rate. Printing is a one-time cost." />
          <Reveal>
            <div className="mt-5 overflow-x-auto rounded-2xl border bg-card shadow-soft">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="px-4 py-3">Size</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Extra per day</th><th className="px-4 py-3">Printing (once)</th></tr></thead>
                <tbody className="divide-y">
                  {sizeRows.map((size) => (
                    <tr key={size.id}>
                      <td className="px-4 py-3 font-semibold">{size.label}</td>
                      <td className="px-4 py-3 capitalize">{size.kind}</td>
                      <td className="px-4 py-3">{money(size.ratePerDay)}</td>
                      <td className="px-4 py-3">{size.printCost ? money(size.printCost) : "Included"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </section>
      )}

      {masters && masters.durations.length > 0 && (
        <section className="mx-auto mt-12 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
          <Heading eyebrow="Time" title="Book longer, pay less" text="Choose how long your ad runs. Longer bookings get a discount on the rent." />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {masters.durations.map((duration, index) => (
              <Reveal key={duration.id} delay={index * 0.05}>
                <div className="lift neon-border rounded-2xl bg-card p-4 text-center shadow-soft">
                  <p className="font-display text-xl font-extrabold">{duration.label}</p>
                  <p className="text-xs text-muted-foreground">{duration.days} days</p>
                  <p className={`mt-2 text-sm font-bold ${duration.discountPercent ? "text-emerald-600" : "text-muted-foreground"}`}>{duration.discountPercent ? `Save ${duration.discountPercent}%` : "Standard rate"}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {masters && masters.plans.length > 0 && (
        <section id="plans" className="mx-auto mt-12 scroll-mt-24 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
          <Heading eyebrow="Promotion" title="Be shown first" text="Add a plan to rank higher in listings and appear on the home page." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {masters.plans.map((plan, index) => {
              const top = plan.rank === Math.max(...masters!.plans.map((item) => item.rank));
              return (
                <Reveal key={plan.id} delay={index * 0.07}>
                  <div className={`lift relative h-full rounded-3xl border bg-card p-6 shadow-soft ${top ? "neon-border" : ""}`}>
                    {top && <span className="bg-aurora absolute -top-3 left-6 z-20 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">Most visible</span>}
                    <p className="flex items-center gap-1.5 font-display text-xl font-extrabold">{plan.rank > 0 && <Star className="h-4 w-4 fill-amber-400 text-amber-500" />}{plan.name}</p>
                    <p className="text-xs text-muted-foreground">{plan.tagline}</p>
                    <p className="mt-3 font-display text-2xl font-extrabold text-primary">{plan.price || plan.pricePerDay ? <>{plan.price ? money(plan.price) : ""}{plan.price && plan.pricePerDay ? " + " : ""}{plan.pricePerDay ? <>{money(plan.pricePerDay)}<span className="text-sm font-semibold text-muted-foreground"> / day</span></> : null}</> : "Free"}</p>
                    <ul className="mt-4 space-y-2 text-sm">
                      {plan.perks.map((perk) => <li key={perk} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{perk}</li>)}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      <section className="mx-auto mt-12 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Heading eyebrow="Placement" title="Where each plan shows your ad" text="Higher plans get more prominent places. Within a level, newer ads come first." />
        <div className="mt-5 space-y-3">
          {[
            { tier: "Top Spotlight", badge: "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900", where: "Home page hero carousel, the first thing every visitor sees", also: "Also in the Spotlight posters and first in every listing" },
            { tier: "Promoted", badge: "bg-aurora text-white", where: "In the Spotlight poster carousel on the home page", also: "Also above Featured and standard ads in listings" },
            { tier: "Featured", badge: "bg-sky-500 text-white", where: "Featured picks row on the home page", also: "Also above standard ads in listings, with a highlighted border" },
            { tier: "Standard", badge: "bg-muted text-foreground", where: "Normal listings in categories and search", also: "Shown after all promoted ads" },
          ].map((row, index) => (
            <Reveal key={row.tier} delay={index * 0.06}>
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft sm:gap-5">
                <span className={`w-36 shrink-0 rounded-full px-3 py-1.5 text-center text-xs font-bold uppercase tracking-wider ${row.badge}`}>{row.tier}</span>
                <div className="min-w-0 flex-1"><p className="font-semibold">{row.where}</p><p className="text-sm text-muted-foreground">{row.also}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-12 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Reveal>
          <div className="bg-aurora relative overflow-hidden rounded-3xl px-6 py-10 text-center text-white shadow-glow sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 animate-drift rounded-full bg-white/20 blur-2xl" />
            <h2 className="relative font-display text-2xl font-extrabold sm:text-4xl">Start your campaign today</h2>
            <p className="relative mx-auto mt-2 max-w-lg text-sm text-white/85 sm:text-base">Build your ad, see the exact price, and pay only after we approve it.</p>
            <Link href="/post" className="btn-shine relative mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:scale-105 active:scale-95">Create your ad <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
