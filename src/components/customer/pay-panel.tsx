"use client";

import { Dropdown } from "@/components/shared/dropdown";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Banknote, CheckCircle2, CreditCard, Landmark, Loader2, Lock, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api } from "@/lib/client";
import { AdLoader } from "@/components/shared/ad-loader";
import { MEDIA_LABEL, money } from "@/lib/pricing";
import type { PublicAd } from "@/types";

type Method = "card" | "upi" | "netbanking";
type Done = { invoiceNo: string; amount: number; slug: string; id: string };

const field = "w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";
const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Indian Bank", "Canara Bank", "Kotak Mahindra Bank"];

function Err({ text }: { text?: string }) {
  return text ? <span className="mt-1 block text-xs text-danger">{text}</span> : null;
}

export function PayPanel({ id }: { id: string }) {
  const router = useRouter();
  const [ad, setAd] = useState<PublicAd | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [method, setMethod] = useState<Method>("card");
  const [form, setForm] = useState({ payerName: "", cardNumber: "", expiry: "", cvv: "", upiId: "", bank: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  useEffect(() => {
    (async () => {
      const me = await api("/api/auth/me");
      if (!me.success) {
        router.push(`/login?next=${encodeURIComponent(`/pay/${id}`)}`);
        return;
      }
      const result = await api<PublicAd>(`/api/ads/${id}`);
      if (!result.success || !result.data) setState("missing");
      else {
        setAd(result.data);
        setState("ready");
      }
    })();
  }, [id, router]);

  const set = (patch: Partial<typeof form>) => setForm((current) => ({ ...current, ...patch }));
  const c = ad?.campaign;

  async function pay() {
    setBusy(true);
    setErrors({});
    const result = await api<Done>(`/api/ads/${id}/pay`, { method: "POST", body: JSON.stringify({ method, ...form }) });
    setBusy(false);
    if (!result.success || !result.data) {
      setErrors(result.errors || {});
      toast.error(result.message);
      return;
    }
    setDone(result.data);
  }

  if (state === "loading") return <AdLoader label="Preparing your invoice" />;
  if (state === "missing" || !ad || !c) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">We could not find that ad</h1>
        <p className="mt-2 text-muted-foreground">It may have been removed, or it belongs to another account.</p>
        <Link href="/account" className="mt-5 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Back to My Ads</Link>
      </div>
    );
  }

  if (done || (ad.status === "live" && c.paymentStatus === "paid")) {
    const info = done;
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15 text-emerald-600"><CheckCircle2 className="h-10 w-10" /></motion.div>
        <h1 className="mt-5 font-display text-3xl font-extrabold"><span className="text-gradient">{info ? "Payment successful" : "Already live"}</span></h1>
        <p className="mt-2 text-muted-foreground">{info ? "Your ad is now live" : "This ad is already paid and live"}{c.planName && c.planName !== "Standard" ? ` with the ${c.planName} promotion.` : "."}</p>
        {info && <p className="mt-4 text-sm">Invoice <span className="font-mono font-semibold">{info.invoiceNo}</span> · {money(info.amount)}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/ad/${info?.slug || ad.slug}`} className="btn-shine rounded-full bg-aurora px-5 py-2.5 text-sm font-semibold text-white shadow-glow">View my live ad</Link>
          <Link href="/account" className="rounded-full border px-5 py-2.5 text-sm font-semibold">My Ads</Link>
        </div>
      </div>
    );
  }

  if (ad.status !== "approved") {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">{ad.status === "pending" ? "Waiting for approval" : "Nothing to pay right now"}</h1>
        <p className="mt-2 text-muted-foreground">{ad.status === "pending" ? "Our team is reviewing your ad. You can pay as soon as it is approved, and we will email you." : `This ad is ${ad.status}.`}</p>
        <Link href="/account" className="mt-5 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Back to My Ads</Link>
      </div>
    );
  }

  const tabs: { key: Method; label: string; icon: typeof CreditCard }[] = [
    { key: "card", label: "Card", icon: CreditCard },
    { key: "upi", label: "UPI", icon: Smartphone },
    { key: "netbanking", label: "Net banking", icon: Landmark },
  ];

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
      <div className="neon-border rounded-3xl bg-card p-5 shadow-soft sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Step 2 of 2 · Approved</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl"><span className="text-gradient">Pay and publish</span></h1>
        <p className="mb-5 text-sm text-muted-foreground">Our team approved your ad. Pay to take it live{c.planName && c.planName !== "Standard" ? ` with the ${c.planName} promotion` : ""}.</p>
        <p className="mb-4 flex items-start gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> This is a test payment gateway. No real money is charged. Use card 4242 4242 4242 4242, any future expiry and any CVV. A card ending 0002 is declined, to test failures.</p>

        <div className="grid grid-cols-3 gap-2">
          {tabs.map((tab) => (
            <button key={tab.key} type="button" onClick={() => { setMethod(tab.key); setErrors({}); }} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${method === tab.key ? "border-primary bg-primary/5 text-primary" : "hover:border-primary/40"}`}>
              <tab.icon className="h-4 w-4" /> {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          <label className="block"><span className="mb-1.5 block text-sm font-medium">Name on payment</span><input className={field} value={form.payerName} onChange={(event) => set({ payerName: event.target.value })} autoComplete="name" /><Err text={errors.payerName} /></label>
          {method === "card" && (
            <>
              <label className="block"><span className="mb-1.5 block text-sm font-medium">Card number</span><input className={field} inputMode="numeric" placeholder="4242 4242 4242 4242" value={form.cardNumber} onChange={(event) => set({ cardNumber: event.target.value.replace(/[^\d ]/g, "").replace(/\s+/g, " ").slice(0, 23) })} autoComplete="off" /><Err text={errors.cardNumber} /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="mb-1.5 block text-sm font-medium">Expiry</span><input className={field} placeholder="MM/YY" value={form.expiry} onChange={(event) => { const digits = event.target.value.replace(/\D/g, "").slice(0, 4); set({ expiry: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits }); }} autoComplete="off" /><Err text={errors.expiry} /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-medium">CVV</span><input className={field} inputMode="numeric" type="password" placeholder="123" value={form.cvv} onChange={(event) => set({ cvv: event.target.value.replace(/\D/g, "").slice(0, 4) })} autoComplete="off" /><Err text={errors.cvv} /></label>
              </div>
            </>
          )}
          {method === "upi" && <label className="block"><span className="mb-1.5 block text-sm font-medium">UPI ID</span><input className={field} placeholder="name@bank" value={form.upiId} onChange={(event) => set({ upiId: event.target.value })} /><Err text={errors.upiId} /></label>}
          {method === "netbanking" && (
            <label className="block"><span className="mb-1.5 block text-sm font-medium">Choose your bank</span>
              <Dropdown tall aria-label="Bank" placeholder="Select a bank" value={form.bank} onChange={(event) => set({ bank: event.target.value })}><option value="">Select a bank</option>{BANKS.map((bank) => <option key={bank}>{bank}</option>)}</Dropdown>
              <Err text={errors.bank} />
            </label>
          )}
        </div>

        <button type="button" disabled={busy} onClick={pay} className="btn-shine mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-aurora px-6 py-3 font-semibold text-white shadow-glow disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {busy ? "Processing…" : `Pay ${money(c.total || 0)} and publish`}
        </button>
        <p className="mt-3 text-center text-xs text-muted-foreground">Card details are checked but never stored. Only the last 4 digits are kept on your invoice.</p>
      </div>

      <aside className="h-fit space-y-4 rounded-3xl border bg-card p-5 shadow-soft lg:sticky lg:top-24">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Order summary</p>
        <div className="overflow-hidden rounded-xl bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {ad.images?.[0] ? <img src={ad.images[0].url} alt="" className="h-36 w-full object-cover" /> : <div className="h-36" />}
        </div>
        <div>
          <p className="font-semibold leading-snug">{ad.title}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Banknote className="h-3.5 w-3.5" />{MEDIA_LABEL[c.mediaType]} · {c.durationLabel}</p>
          {(c.placeName || c.sizeLabel) && <p className="text-xs text-muted-foreground">{[c.siteName, c.placeName && c.placeName !== c.siteName ? c.placeName : "", c.sizeLabel].filter(Boolean).join(" · ")}</p>}
        </div>
        <ul className="divide-y text-sm">
          {(c.lines || []).map((line) => (
            <li key={line.key} className="flex justify-between gap-3 py-1.5"><span>{line.label}</span><span className={line.amount < 0 ? "text-emerald-600" : "font-medium"}>{line.amount < 0 ? "−" : ""}{money(Math.abs(line.amount))}</span></li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t pt-3"><span className="font-semibold">Total</span><span className="font-display text-2xl font-extrabold text-primary">{money(c.total || 0)}</span></div>
      </aside>
    </div>
  );
}
