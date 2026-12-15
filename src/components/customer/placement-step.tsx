"use client";

import { Check, Clock, Globe2, LayoutPanelTop, MapPin, Megaphone, Sparkles, Star } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { MEDIA_HINT, MEDIA_LABEL, computeQuote, flexKind, money, usesFlex, usesSite, type AdMasters, type Media, type Quote, type QuoteInput } from "@/lib/pricing";

export type CampaignDraft = {
  mediaType: Media;
  sitePlaceId: string;
  flexPlaceId: string;
  flexSizeId: string;
  durationId: string;
  promotionId: string;
};

export const emptyCampaign: CampaignDraft = { mediaType: "site", sitePlaceId: "", flexPlaceId: "", flexSizeId: "", durationId: "", promotionId: "" };

export function quoteFor(campaign: CampaignDraft, masters: AdMasters | undefined): Quote | null {
  if (!masters) return null;
  const input: QuoteInput = {
    mediaType: campaign.mediaType,
    sitePlaceId: campaign.sitePlaceId || undefined,
    flexPlaceId: campaign.flexPlaceId || undefined,
    flexSizeId: campaign.flexSizeId || undefined,
    durationId: campaign.durationId || undefined,
    promotionId: campaign.promotionId || undefined,
  };
  return computeQuote(input, masters);
}

const MEDIA_ICON: Record<Media, typeof Globe2> = { site: Globe2, flex: LayoutPanelTop, both: Sparkles, billboard: Megaphone };

function Heading({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-aurora text-xs font-bold text-white">{n}</span>
      <div>
        <p className="font-display text-base font-bold leading-tight">{title}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

function PlaceCard({ name, image, line, rate, selected, onClick }: { name: string; image: string; line: string; rate: number; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`group relative overflow-hidden rounded-2xl border text-left transition ${selected ? "border-primary ring-2 ring-primary/40 shadow-glow" : "hover:border-primary/40"}`}>
      <div className="relative h-28 overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image && <img src={image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span className="absolute bottom-2 left-3 right-3 truncate text-sm font-semibold text-white">{name}</span>
        {selected && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3.5 w-3.5" /></span>}
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
        <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{line}</span></span>
        <span className="shrink-0 font-semibold text-primary">{money(rate)}/day</span>
      </div>
    </button>
  );
}

export function PlacementStep({ masters, value, onChange, quote }: { masters: AdMasters; value: CampaignDraft; onChange: (patch: Partial<CampaignDraft>) => void; quote: Quote | null }) {
  const media = value.mediaType;
  const kind = flexKind(media);
  const sitePlaces = masters.places.filter((place) => place.kind === "site");
  const physical = masters.places.filter((place) => place.kind === kind);
  const sizes = masters.sizes.filter((size) => size.kind === kind && (!size.place || size.place === value.flexPlaceId));

  return (
    <div className="space-y-7">
      <section>
        <Heading n={1} title="Where should your ad run?" hint="Pick one. Your cost is worked out from the options you choose." />
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(MEDIA_LABEL) as Media[]).filter((item) => item !== "billboard" || masters.places.some((place) => place.kind === "billboard")).map((item) => {
            const Icon = MEDIA_ICON[item];
            const on = media === item;
            return (
              <button key={item} type="button" onClick={() => onChange({ mediaType: item, sitePlaceId: usesSite(item) ? value.sitePlaceId : "", flexPlaceId: flexKind(item) === flexKind(media) ? value.flexPlaceId : "", flexSizeId: flexKind(item) === flexKind(media) ? value.flexSizeId : "" })} className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${on ? "border-primary bg-primary/5 shadow-soft" : "hover:border-primary/40"}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? "bg-primary text-primary-foreground" : "bg-muted text-primary"}`}><Icon className="h-5 w-5" /></span>
                <span>
                  <span className="block font-semibold">{MEDIA_LABEL[item]}</span>
                  <span className="block text-xs text-muted-foreground">{MEDIA_HINT[item]}</span>
                </span>
              </button>
            );
          })}
          {!masters.places.some((place) => place.kind === "billboard") && (
            <div className="flex items-start gap-3 rounded-2xl border border-dashed p-4 opacity-70">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground"><Megaphone className="h-5 w-5" /></span>
              <span><span className="block font-semibold">Billboard <span className="ml-1 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Coming soon</span></span><span className="block text-xs text-muted-foreground">Large billboards at premium locations.</span></span>
            </div>
          )}
        </div>
      </section>

      {usesSite(media) && (
        <section>
          <Heading n={2} title="Choose your website slot" hint="Where on Town Port your ad appears." />
          <div className="grid gap-3 sm:grid-cols-3">
            {sitePlaces.map((place) => <PlaceCard key={place.id} name={place.name} image={place.image} line={place.locationName} rate={place.ratePerDay} selected={value.sitePlaceId === place.id} onClick={() => onChange({ sitePlaceId: place.id })} />)}
          </div>
          {sitePlaces.length === 0 && <p className="text-sm text-muted-foreground">No website slots are available right now.</p>}
        </section>
      )}

      {usesFlex(media) && (
        <section>
          <Heading n={usesSite(media) ? 3 : 2} title={media === "billboard" ? "Choose a billboard location" : "Choose a flex location"} hint="Photos show the real spot." />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {physical.map((place) => <PlaceCard key={place.id} name={place.name} image={place.image} line={`${place.locationName}${place.city ? `, ${place.city}` : ""}`} rate={place.ratePerDay} selected={value.flexPlaceId === place.id} onClick={() => onChange({ flexPlaceId: place.id, flexSizeId: sizes.some((size) => size.id === value.flexSizeId && (!size.place || size.place === place.id)) ? value.flexSizeId : "" })} />)}
          </div>
          {physical.length === 0 && <p className="text-sm text-muted-foreground">No locations are available for this option yet.</p>}
          {value.flexPlaceId && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-medium">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button key={size.id} type="button" onClick={() => onChange({ flexSizeId: size.id })} className={`rounded-xl border px-3 py-2 text-left text-sm transition ${value.flexSizeId === size.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>
                    <span className="block font-semibold">{size.label}</span>
                    <span className={`block text-xs ${value.flexSizeId === size.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>+{money(size.ratePerDay)}/day{size.printCost ? ` · print ${money(size.printCost)}` : ""}</span>
                  </button>
                ))}
                {sizes.length === 0 && <p className="text-sm text-muted-foreground">No sizes are set up for this location yet.</p>}
              </div>
            </div>
          )}
        </section>
      )}

      <section>
        <Heading n={usesSite(media) && usesFlex(media) ? 4 : 3} title="How long should it run?" hint="Longer bookings get a discount." />
        <div className="flex flex-wrap gap-2">
          {masters.durations.map((duration) => (
            <button key={duration.id} type="button" onClick={() => onChange({ durationId: duration.id })} className={`rounded-xl border px-4 py-2 text-left text-sm transition ${value.durationId === duration.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40"}`}>
              <span className="flex items-center gap-1.5 font-semibold"><Clock className="h-3.5 w-3.5" />{duration.label}</span>
              <span className={`block text-xs ${value.durationId === duration.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{duration.discountPercent ? `Save ${duration.discountPercent}%` : `${duration.days} days`}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <Heading n={usesSite(media) && usesFlex(media) ? 5 : 4} title="Get noticed with a promotion" hint="Higher plans appear higher on the site." />
        <div className="grid gap-3 sm:grid-cols-2">
          {masters.plans.map((plan) => {
            const on = value.promotionId === plan.id || (!value.promotionId && plan.rank === 0 && masters.plans.every((item) => item.rank >= plan.rank));
            return (
              <button key={plan.id} type="button" onClick={() => onChange({ promotionId: plan.id })} className={`relative rounded-2xl border p-4 text-left transition ${on ? "border-primary bg-primary/5 ring-2 ring-primary/30 shadow-glow" : "hover:border-primary/40"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-display font-bold">{plan.rank > 0 && <Star className="h-4 w-4 fill-amber-400 text-amber-500" />}{plan.name}</span>
                  <span className="text-sm font-semibold text-primary">{plan.price || plan.pricePerDay ? `${plan.price ? money(plan.price) : ""}${plan.price && plan.pricePerDay ? " + " : ""}${plan.pricePerDay ? `${money(plan.pricePerDay)}/day` : ""}` : "Free"}</span>
                </div>
                {plan.tagline && <p className="mt-0.5 text-xs text-muted-foreground">{plan.tagline}</p>}
                <ul className="mt-2 space-y-1 text-xs">
                  {plan.perks.map((perk) => <li key={perk} className="flex gap-1.5"><Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />{perk}</li>)}
                </ul>
              </button>
            );
          })}
        </div>
      </section>

      <QuoteCard quote={quote} />
    </div>
  );
}

export function QuoteCard({ quote, compact = false }: { quote: Quote | null; compact?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-muted/40 ${compact ? "p-3" : "p-4"}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your cost</p>
      <AnimatePresence mode="wait" initial={false}>
        {!quote ? (
          <p key="none" className="mt-2 text-sm text-muted-foreground">Loading prices…</p>
        ) : !quote.ok ? (
          <motion.p key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-sm text-muted-foreground">{quote.error}</motion.p>
        ) : (
          <motion.div key="quote" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ul className="mt-2 divide-y text-sm">
              {quote.lines.map((line) => (
                <li key={line.key} className="flex items-start justify-between gap-3 py-1.5">
                  <span>{line.label}{line.detail && <span className="block text-xs text-muted-foreground">{line.detail}</span>}</span>
                  <span className={`shrink-0 font-medium ${line.amount < 0 ? "text-emerald-600" : ""}`}>{line.amount < 0 ? "−" : ""}{money(Math.abs(line.amount))}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t pt-2">
              <span className="font-semibold">Total{quote.total === 0 ? "" : " to pay after approval"}</span>
              <span className="font-display text-xl font-extrabold text-primary">{quote.total === 0 ? "Free" : money(quote.total)}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
