"use client";

import { Dropdown } from "@/components/shared/dropdown";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "@/components/shared/feedback";
import { CalendarClock, CalendarDays, ChevronLeft, ChevronRight, Eye, Facebook, Flag, Hash, Heart, Mail, MapPin, MessageCircle, Phone, RefreshCw, Share2 } from "lucide-react";
import { api, priceLabel, when } from "@/lib/client";
import { PromoBanner } from "@/components/customer/promo-banner";
import { MEDIA_LABEL } from "@/lib/pricing";
import { tierOf } from "@/lib/tiers";
import { AdCard } from "@/components/customer/ad-card";
import { ReviewsPanel } from "@/components/customer/reviews-panel";
import { Stars } from "@/components/customer/stars";
import type { PublicAd } from "@/types";

const MapView = dynamic(() => import("@/components/shared/map-view").then((mod) => mod.MapView), { ssr: false, loading: () => <div className="h-72 animate-pulse rounded-2xl bg-muted" /> });

export function AdExperience({ ad, similar, saved, neighbors }: { ad: PublicAd; similar: PublicAd[]; saved: boolean; neighbors?: { next: { slug: string; title: string } | null; prev: { slug: string; title: string } | null } }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [favorite, setFavorite] = useState(saved);
  const [reportOpen, setReportOpen] = useState(false);
  const [types, setTypes] = useState<{ key: string; label: string }[]>([]);
  const images = ad.images?.length ? ad.images : [];
  // Older ads have no pin of their own, so fall back to the centre of their city.
  const ownPin = typeof ad.lat === "number" && typeof ad.lng === "number";
  const mapLat = ownPin ? ad.lat : ad.location?.lat;
  const mapLng = ownPin ? ad.lng : ad.location?.lng;

  useEffect(() => {
    api("/api/view/" + ad.slug, { method: "POST" });
    api<{ reportTypes: { key: string; label: string }[] }>("/api/meta").then((result) => setTypes(result.data?.reportTypes || []));
  }, [ad.slug]);

  async function sendReport(formData: FormData) {
    const result = await api(`/api/ads/${ad.id}/report`, {
      method: "POST",
      body: JSON.stringify({ type: formData.get("type"), email: formData.get("email"), comment: formData.get("comment"), url: window.location.href, website: formData.get("website") }),
    });
    if (!result.success) toast.error(result.message);
    else {
      toast.success(result.message);
      setReportOpen(false);
    }
  }

  async function toggleFavorite() {
    const result = await api<{ saved: boolean }>(`/api/ads/${ad.id}/favorite`, { method: "POST" });
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    setFavorite(Boolean(result.data?.saved));
    toast.quiet(result.message);
  }

  async function share(kind: "copy" | "whatsapp" | "facebook") {
    const url = window.location.href;
    if (kind === "copy") {
      await navigator.clipboard.writeText(url);
      toast.quiet("Link copied");
    } else if (kind === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(ad.title + " " + url)}`, "_blank");
    else window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank");
  }

  return (
    <div className="mx-auto grid max-w-[1640px] gap-8 px-4 sm:px-8 lg:px-14 py-8 pb-24 md:pb-8 lg:grid-cols-[1fr_340px]">
      <div>
        <p className="text-sm text-muted-foreground"><Link href="/">Home</Link> / <Link href={`/category/${ad.category?.slug}`}>{ad.category?.name}</Link> / {ad.subCategory?.name}</p>
        {(neighbors?.prev || neighbors?.next) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {neighbors.prev ? (
              <Link href={`/ad/${neighbors.prev.slug}`} className="inline-flex max-w-[46%] items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-semibold">
                <ChevronLeft className="h-4 w-4 shrink-0" /> <span className="truncate">Previous in {ad.category?.name}</span>
              </Link>
            ) : <span />}
            {neighbors.next ? (
              <Link href={`/ad/${neighbors.next.slug}`} className="inline-flex max-w-[46%] items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
                <span className="truncate">Next in {ad.category?.name}</span> <ChevronRight className="h-4 w-4 shrink-0" />
              </Link>
            ) : <span />}
          </div>
        )}
        <div className={`neon-border mt-4 overflow-hidden rounded-2xl bg-muted shadow-soft ${ad.category?.slug === "local-pros" ? "mx-auto max-w-sm" : ""}`}>
          {images[index] ? <img src={images[index].url} alt="" className="max-h-[520px] w-full cursor-zoom-in object-cover transition duration-500 hover:scale-[1.03]" onClick={() => setLightbox(true)} /> : <div className="grid h-72 place-items-center">No photo</div>}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((image, imageIndex) => (
            <button key={image.url} onClick={() => setIndex(imageIndex)} className={`h-16 w-20 overflow-hidden rounded-xl border ${imageIndex === index ? "ring-2 ring-primary" : ""}`}>
              <img src={image.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            {tierOf(ad.promoRank) && <span className={`mb-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${tierOf(ad.promoRank)?.badge}`}>{tierOf(ad.promoRank)?.name}</span>}
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{ad.title}</h1>
            <p className="text-gradient mt-2 inline-block font-display text-3xl font-extrabold">{priceLabel(ad.price, ad.priceType)}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={toggleFavorite} className="rounded-full border p-2" aria-label="Save favorite"><Heart className={favorite ? "fill-rose-500 text-rose-500" : ""} /></button>
            <button onClick={() => share("copy")} className="rounded-full border p-2" aria-label="Share"><Share2 /></button>
            <button onClick={() => setReportOpen(true)} className="rounded-full border p-2" aria-label="Report this ad"><Flag /></button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <button className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition hover:border-emerald-500 hover:text-emerald-600" onClick={() => share("whatsapp")}><MessageCircle className="h-4 w-4 text-emerald-500" /> WhatsApp</button>
          <button className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition hover:border-blue-500 hover:text-blue-600" onClick={() => share("facebook")}><Facebook className="h-4 w-4 text-blue-600" /> Facebook</button>
        </div>
        <dl className="mt-6 grid gap-2.5 text-sm sm:grid-cols-2">
          {([
            [MapPin, "Location", ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city],
            [CalendarDays, "Posted", when(ad.createdAt)],
            [RefreshCw, "Updated", when(ad.updatedAt)],
            [CalendarClock, "Expires", when(ad.expiresAt)],
            [Hash, "Ad", `#${ad.adNumber}`],
            [Eye, "Views", String(ad.views || 0)],
          ] as const).map(([Icon, label, value]) => (
            <div key={label} className="flex items-center gap-2.5 rounded-xl border bg-card px-3 py-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
              <span className="min-w-0"><span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span><span className="block truncate font-medium">{value}</span></span>
            </div>
          ))}
        </dl>
        {ad.attributes && Object.keys(ad.attributes).length > 0 && (
          <table className="mt-6 w-full overflow-hidden rounded-2xl border text-sm">
            <tbody>
              {Object.entries(ad.attributes).map(([key, value]) => (
                <tr key={key} className="border-t"><th className="bg-muted px-4 py-2 text-left font-medium capitalize">{key}</th><td className="px-4 py-2">{String(value)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="mt-6 whitespace-pre-wrap leading-7">{ad.description}</p>
        {ad.category?.slug === "local-pros" && <ReviewsPanel adId={ad.id} ownerId={ad.userId} slug={ad.slug} />}
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          Avoid scams: meet in public, inspect items first, and never send wire transfers or gift cards to someone you have not met.
        </div>
        {similar.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-xl font-semibold">Similar ads</h2>
            <div className="grid gap-4 sm:grid-cols-2">{similar.map((item) => <AdCard key={item.id} ad={item} />)}</div>
          </div>
        )}
      </div>
      <aside className="h-fit space-y-4 lg:sticky lg:top-28">
        {ad.campaign && (ad.campaign.placeName || ad.campaign.sizeLabel) && (
          <div className="neon-border overflow-hidden rounded-2xl bg-card shadow-soft">
            <div className="relative h-36 bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {ad.campaign.placeImage && <img src={ad.campaign.placeImage} alt={ad.campaign.placeName} className="h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <p className="absolute bottom-2 left-4 right-4 text-xs font-bold uppercase tracking-wider text-white/90">Where this ad runs</p>
            </div>
            <div className="space-y-1 p-4 text-sm">
              <p className="font-display text-base font-bold">{ad.campaign.placeName}</p>
              {(ad.campaign.placeLocation || ad.campaign.placeCity) && <p className="text-muted-foreground">{[ad.campaign.placeLocation, ad.campaign.placeCity].filter(Boolean).join(", ")}</p>}
              <p className="text-muted-foreground">{[MEDIA_LABEL[ad.campaign.mediaType], ad.campaign.sizeLabel, ad.campaign.durationLabel].filter(Boolean).join(" · ")}</p>
              {ad.campaign.planName && ad.campaign.planName !== "Standard" && <p className="pt-1 font-semibold text-primary">{ad.campaign.planName} promotion</p>}
            </div>
          </div>
        )}
        <div className="neon-border rounded-2xl bg-card p-5 shadow-soft">
        <h2 className="text-lg font-semibold">Contact details</h2>
        <p className="mt-1 text-sm text-muted-foreground">{ad.contactName}{ad.isPrivateSeller ? " · Private seller" : ""}</p>
        <ul className="mt-4 space-y-3 text-sm">
          {ad.contactEmail && (
            <li><a href={`mailto:${ad.contactEmail}?subject=${encodeURIComponent("Enquiry: " + ad.title)}`} className="flex items-center gap-3 rounded-xl border px-3 py-2.5 font-medium hover:bg-muted"><Mail className="h-4 w-4 shrink-0 text-primary" /><span className="break-all">{ad.contactEmail}</span></a></li>
          )}
          {ad.showPhone && ad.contactPhone && (
            <li><a href={`tel:${ad.contactPhone}`} className="flex items-center gap-3 rounded-xl border px-3 py-2.5 font-medium hover:bg-muted"><Phone className="h-4 w-4 shrink-0 text-primary" />{ad.contactPhone}</a></li>
          )}
          <li className="flex items-center gap-3 rounded-xl border px-3 py-2.5"><MapPin className="h-4 w-4 shrink-0 text-primary" />{ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city}</li>
        </ul>
        </div>
        {typeof mapLat === "number" && typeof mapLng === "number" && (
          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <h2 className="mb-3 text-lg font-semibold">Location on map</h2>
            <MapView lat={mapLat} lng={mapLng} zoom={ownPin ? 16 : 12} className="h-64" />
            {!ownPin && <p className="mt-2 text-xs text-muted-foreground">Approximate area: {ad.location?.city}</p>}
          </div>
        )}
        <PromoBanner variant="post" stacked />
      </aside>
      {(ad.contactEmail || (ad.showPhone && ad.contactPhone)) && (
        <div className="glass pb-safe fixed inset-x-0 bottom-[3.9rem] z-30 flex gap-2 border-t px-3 pt-2 md:hidden">
          {ad.showPhone && ad.contactPhone && <a href={`tel:${ad.contactPhone}`} className="btn-shine bg-aurora inline-flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold text-white shadow-glow active:scale-95"><Phone className="h-4 w-4" /> Call</a>}
          {ad.contactEmail && <a href={`mailto:${ad.contactEmail}?subject=${encodeURIComponent("Enquiry: " + ad.title)}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border bg-card py-2.5 text-sm font-bold active:scale-95"><Mail className="h-4 w-4 text-primary" /> Email</a>}
        </div>
      )}
      {lightbox && images[index] && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-6" onClick={() => setLightbox(false)}>
          <img src={images[index].url} alt="" className="max-h-[90vh] max-w-5xl rounded-2xl object-contain" />
        </motion.div>
      )}
      {reportOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setReportOpen(false)}>
          <form action={sendReport} className="w-full max-w-md space-y-3 rounded-2xl bg-card p-5" onClick={(event) => event.stopPropagation()}>
            <h2 className="text-lg font-semibold">Report this ad</h2>
            <input name="website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px]" aria-hidden />
            <Dropdown tall name="type" required defaultValue={types[0]?.key} aria-label="Report type">
              {types.map((type) => <option key={type.key} value={type.key}>{type.label}</option>)}
            </Dropdown>
            <input name="email" type="email" required placeholder="Your email" className="w-full rounded-xl border bg-background px-3 py-2" />
            <textarea name="comment" placeholder="What should we know?" className="min-h-24 w-full rounded-xl border bg-background px-3 py-2" />
            <button className="w-full rounded-full bg-primary py-2 text-sm font-semibold text-primary-foreground">Submit report</button>
          </form>
        </div>
      )}
    </div>
  );
}
