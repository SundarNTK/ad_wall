/**
 * Advert pricing. This file is shared by the browser (live quote while posting) and the server
 * (authoritative total when an ad is submitted), so both always agree. Every rate comes from the
 * masters an admin maintains; nothing here is hard-coded.
 */

export type Media = "site" | "flex" | "both" | "billboard";

export const MEDIA_LABEL: Record<Media, string> = {
  site: "Website only",
  flex: "Flex banner only",
  both: "Website + Flex",
  billboard: "Billboard",
};

export const MEDIA_HINT: Record<Media, string> = {
  site: "Your ad runs on Town Port in the slot you pick.",
  flex: "A printed flex banner is put up at the spot you pick.",
  both: "Online on Town Port and a printed flex at your chosen spot.",
  billboard: "A large billboard at a premium location.",
};

export type PlaceOpt = { id: string; name: string; slug: string; kind: "site" | "flex" | "billboard"; locationName: string; city: string; image: string; description: string; ratePerDay: number };
export type SizeOpt = { id: string; label: string; kind: "flex" | "billboard"; widthFt: number; heightFt: number; ratePerDay: number; printCost: number; place: string | null };
export type DurationOpt = { id: string; label: string; days: number; discountPercent: number };
export type PlanOpt = { id: string; name: string; slug: string; tagline: string; price: number; pricePerDay: number; rank: number; perks: string[] };

export type AdMasters = { places: PlaceOpt[]; sizes: SizeOpt[]; durations: DurationOpt[]; plans: PlanOpt[] };

export type QuoteInput = {
  mediaType: Media;
  sitePlaceId?: string;
  flexPlaceId?: string;
  flexSizeId?: string;
  durationId?: string;
  promotionId?: string;
};

export type QuoteLine = { key: string; label: string; detail?: string; amount: number };

export type QuoteSnapshot = {
  sitePlaceName: string;
  sitePlaceImage: string;
  flexPlaceName: string;
  flexPlaceImage: string;
  flexPlaceCity: string;
  flexPlaceLocation: string;
  sizeLabel: string;
  durationLabel: string;
  planName: string;
};

export type Quote =
  | { ok: true; days: number; lines: QuoteLine[]; total: number; promoRank: number; snapshot: QuoteSnapshot }
  | { ok: false; error: string };

export function money(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.round(value || 0));
}

export function usesSite(media: Media) {
  return media === "site" || media === "both";
}
export function usesFlex(media: Media) {
  return media === "flex" || media === "both" || media === "billboard";
}
/** The kind of physical place a media type needs. */
export function flexKind(media: Media): "flex" | "billboard" | null {
  return media === "billboard" ? "billboard" : media === "flex" || media === "both" ? "flex" : null;
}

export function computeQuote(input: QuoteInput, masters: AdMasters): Quote {
  const media = input.mediaType;
  if (!(media in MEDIA_LABEL)) return { ok: false, error: "Choose where your ad should run" };

  const duration = masters.durations.find((item) => item.id === input.durationId);
  if (!duration) return { ok: false, error: "Choose how long the ad should run" };
  const days = duration.days;

  const snapshot: QuoteSnapshot = { sitePlaceName: "", sitePlaceImage: "", flexPlaceName: "", flexPlaceImage: "", flexPlaceCity: "", flexPlaceLocation: "", sizeLabel: "", durationLabel: duration.label, planName: "" };
  const lines: QuoteLine[] = [];
  let rent = 0;

  if (usesSite(media)) {
    const place = masters.places.find((item) => item.id === input.sitePlaceId && item.kind === "site");
    if (!place) return { ok: false, error: "Choose a website slot" };
    const amount = place.ratePerDay * days;
    rent += amount;
    snapshot.sitePlaceName = place.name;
    snapshot.sitePlaceImage = place.image;
    lines.push({ key: "site", label: `Website · ${place.name}`, detail: `${money(place.ratePerDay)} × ${days} days`, amount });
  }

  const kind = flexKind(media);
  if (kind) {
    const place = masters.places.find((item) => item.id === input.flexPlaceId && item.kind === kind);
    if (!place) return { ok: false, error: kind === "billboard" ? "Choose a billboard location" : "Choose a flex location" };
    const size = masters.sizes.find((item) => item.id === input.flexSizeId && item.kind === kind && (!item.place || item.place === place.id));
    if (!size) return { ok: false, error: kind === "billboard" ? "Choose a billboard size" : "Choose a flex size" };
    const perDay = place.ratePerDay + size.ratePerDay;
    const amount = perDay * days;
    rent += amount;
    snapshot.flexPlaceName = place.name;
    snapshot.flexPlaceImage = place.image;
    snapshot.flexPlaceCity = place.city;
    snapshot.flexPlaceLocation = place.locationName;
    snapshot.sizeLabel = size.label;
    lines.push({ key: "space", label: `${kind === "billboard" ? "Billboard" : "Flex"} · ${place.name}`, detail: `${size.label} · ${money(perDay)} × ${days} days`, amount });
    if (size.printCost > 0) lines.push({ key: "print", label: "Print & installation", detail: size.label, amount: size.printCost });
  }

  if (duration.discountPercent > 0 && rent > 0) {
    lines.push({ key: "discount", label: `${duration.label} discount`, detail: `${duration.discountPercent}% off the rental`, amount: -Math.round((rent * duration.discountPercent) / 100) });
  }

  let promoRank = 0;
  const plan = input.promotionId ? masters.plans.find((item) => item.id === input.promotionId) : undefined;
  if (input.promotionId && !plan) return { ok: false, error: "That promotion plan is not available" };
  if (plan) {
    promoRank = plan.rank;
    snapshot.planName = plan.name;
    const cost = plan.price + plan.pricePerDay * days;
    if (cost > 0) {
      lines.push({ key: "promo", label: `${plan.name} promotion`, detail: plan.pricePerDay > 0 ? `${money(plan.price)} + ${money(plan.pricePerDay)} × ${days} days` : undefined, amount: cost });
    }
  }

  const total = Math.max(0, lines.reduce((sum, line) => sum + line.amount, 0));
  return { ok: true, days, lines: lines.map((line) => ({ ...line, amount: Math.round(line.amount) })), total: Math.round(total), promoRank, snapshot };
}
