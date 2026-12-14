"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, EyeOff, ExternalLink, Layers, MessageSquareQuote, Trash2, Star, UserCheck, Users, Wrench } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api } from "@/lib/client";
import { AREAS, AVAILABILITY, CHARGES, TRADES } from "@/lib/trades";
import { TRADE_ICONS } from "@/components/customer/trade-icons";
import { AddButton, AdminTable, ConfirmDialog, FilterSelect, FormModal, IconAction, PageHeader, Pager, PanelCard, SearchBox, SelectField, TextAreaField, TextField, TonePill } from "@/components/admin/ui";

type Row = Record<string, unknown> & { id: string };
type Page = { items: Row[]; total: number; page: number; pages: number };
type Summary = { ready: boolean; counts: Record<string, number>; total: number; live: number; pending: number; rated: number; average: number };

const memo = new Map<string, unknown>();
function useLoad<T>(url: string) {
  const [data, setData] = useState<T | null>(() => (memo.get(url) as T | undefined) ?? null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let cancelled = false;
    api<T>(url).then((result) => {
      if (cancelled) return;
      if (!result.success) toast.error(result.message);
      else {
        memo.set(url, result.data || null);
        setData(result.data ?? null);
      }
    });
    return () => { cancelled = true; };
  }, [url, version]);
  return { data, reload: () => setVersion((value) => value + 1) };
}
function useDebounced(value: string, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const empty = { trade: "", name: "", phone: "", email: "", area: "", title: "", description: "", experience: "", charges: "", price: "", availability: "", skills: "", languages: "", photo: "" };

export function ProsPanel() {
  const [q, setQ] = useState("");
  const text = useDebounced(q);
  const [trade, setTrade] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const summary = useLoad<Summary>("/api/admin/pros");
  const list = useLoad<Page>(`/api/admin/ads?category=local-pros&sub=${trade}&q=${encodeURIComponent(text)}&status=${status}&page=${page}&limit=${pageSize}`);
  const stats = summary.data;
  const items = list.data?.items || [];
  const set = (partial: Partial<typeof empty>) => setForm((current) => ({ ...current, ...partial }));

  async function save() {
    setBusy(true);
    const result = await api("/api/admin/pros", { method: "POST", body: JSON.stringify(form) });
    setBusy(false);
    if (!result.success) return toast.error(result.message);
    toast.success(result.message);
    setAdding(false);
    setForm(empty);
    summary.reload();
    list.reload();
  }

  async function run(action: string, id: string) {
    const result = await api("/api/admin/ads", { method: "POST", body: JSON.stringify({ action, ids: [id] }) });
    if (!result.success) toast.error(result.message);
    else toast.success(result.message);
    setRemoveId(null);
    summary.reload();
    list.reload();
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Local Pros"
        subtitle="Plumbers, electricians and other trades listed for free. Add a pro, approve listings and manage trades."
        actions={<AddButton onClick={() => setAdding(true)}>Add pro</AddButton>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total pros", value: stats?.total ?? "–", icon: Users, tone: "text-indigo-600 bg-indigo-500/10" },
          { label: "Live now", value: stats?.live ?? "–", icon: UserCheck, tone: "text-emerald-600 bg-emerald-500/10" },
          { label: "Waiting approval", value: stats?.pending ?? "–", icon: CheckCircle2, tone: "text-amber-600 bg-amber-500/10" },
          { label: "Average rating", value: stats?.rated ? `${stats.average} (${stats.rated})` : "–", icon: Star, tone: "text-pink-600 bg-pink-500/10" },
        ].map((card) => (
          <div key={card.label} className="flex items-center gap-3 rounded-2xl border border-harbor-200 bg-surface p-4 shadow-sm">
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${card.tone}`}><card.icon className="h-5 w-5" /></span>
            <div><p className="text-[12px] text-inkmute">{card.label}</p><p className="text-xl font-extrabold text-inkstone">{card.value}</p></div>
          </div>
        ))}
      </div>

      {stats && !stats.ready && <PanelCard><p className="text-sm text-inkmute">The Local Pros category is not set up yet. Run <code>npx tsx scripts/seed-pros.ts</code> once to create it with the 12 trades.</p></PanelCard>}

      <PanelCard title="Trades">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { setTrade(""); setPage(1); }} className={`rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${trade === "" ? "border-harbor-600 bg-harbor-100 text-brand" : "border-harbor-200 text-inkstone hover:border-harbor-300"}`}>All ({stats?.total ?? 0})</button>
          {TRADES.map((item) => {
            const Ico = TRADE_ICONS[item.icon] || Wrench;
            return (
              <button key={item.slug} type="button" onClick={() => { setTrade(item.slug); setPage(1); }} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${trade === item.slug ? "border-harbor-600 bg-harbor-100 text-brand" : "border-harbor-200 text-inkstone hover:border-harbor-300"}`}>
                <Ico className="h-3.5 w-3.5" strokeWidth={1.75} /> {item.name} <span className="text-inkmute">({stats?.counts[item.slug] || 0})</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
          <Link href="/admin/subcategories" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><Layers className="h-4 w-4" /> Edit trades and their fields</Link>
          <Link href="/admin/reviews" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline"><MessageSquareQuote className="h-4 w-4" /> Reviews and ratings</Link>
        </div>
      </PanelCard>

      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(value) => { setQ(value); setPage(1); }} placeholder="Search name, title or ad number" />
        <FilterSelect value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="all">All statuses</option>
          {["pending", "live", "rejected", "expired"].map((item) => <option key={item} value={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</option>)}
        </FilterSelect>
      </div>

      <AdminTable
        columns={[
          {
            key: "pro",
            label: "Pro",
            render: (ad) => {
              const photo = (ad.images as { url: string }[] | undefined)?.[0]?.url;
              return (
                <div className="flex min-w-[200px] items-center gap-3">
                  {photo ? <img src={photo} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-harbor-100 font-bold text-brand">{String(ad.contactName || "?").slice(0, 1)}</span>}
                  <div><p className="font-semibold text-inkstone">{String(ad.contactName || "—")}</p><p className="text-[12px] text-inkmute">#{String(ad.adNumber || "")}</p></div>
                </div>
              );
            },
          },
          { key: "trade", label: "Trade", render: (ad) => String((ad.subCategory as { name?: string } | null)?.name || "—") },
          { key: "phone", label: "Phone", render: (ad) => <span className="whitespace-nowrap text-[13px]">{String(ad.contactPhone || "—")}</span> },
          { key: "area", label: "Area", render: (ad) => String((ad.attributes as Record<string, unknown> | undefined)?.service_area || ad.city || "—") },
          { key: "rating", label: "Rating", render: (ad) => (Number(ad.ratingCount) ? <span className="whitespace-nowrap font-semibold">★ {Number(ad.ratingAvg).toFixed(1)} <span className="text-inkmute">({String(ad.ratingCount)})</span></span> : <span className="text-inkmute">None</span>) },
          { key: "status", label: "Status", render: (ad) => <TonePill tone={ad.status === "live" ? "good" : ad.status === "pending" ? "wait" : ad.status === "rejected" ? "bad" : "muted"}>{String(ad.status)}</TonePill> },
        ]}
        rows={items}
        rowKey={(ad) => ad.id}
        loading={!list.data}
        empty="No pros yet. Use Add pro to list the first one."
        actions={(ad) => (
          <>
            <IconAction icon={<ExternalLink />} label="View listing" tone="blue" href={`/ad/${String(ad.slug)}`} />
            {ad.status !== "live" && ad.status !== "deleted" && <IconAction icon={<CheckCircle2 />} label="Approve" tone="emerald" onClick={() => run("approve", ad.id)} />}
            {ad.status === "live" && <IconAction icon={<EyeOff />} label="Unpublish" tone="amber" onClick={() => run("expire", ad.id)} />}
            <IconAction icon={<Trash2 />} label="Delete" tone="rose" onClick={() => setRemoveId(ad.id)} />
          </>
        )}
      />
      <Pager page={list.data?.page || page} pages={list.data?.pages || 1} total={list.data?.total || 0} pageSize={pageSize} onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }} />

      <FormModal open={adding} title="Add a local pro" onClose={() => setAdding(false)} onSubmit={save} submitLabel="Add and publish" busy={busy} wide>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField label="Trade" required value={form.trade} onChange={(event) => set({ trade: event.target.value })}>
            <option value="">Choose a trade</option>
            {TRADES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </SelectField>
          <SelectField label="Area" required value={form.area} onChange={(event) => set({ area: event.target.value })}>
            <option value="">Choose an area</option>
            {AREAS.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
          </SelectField>
          <TextField label="Name" required value={form.name} onChange={(event) => set({ name: event.target.value })} />
          <TextField label="Phone" required value={form.phone} onChange={(event) => set({ phone: event.target.value })} />
          <TextField label="Email" hint="Optional. Your admin email is used if empty." value={form.email} onChange={(event) => set({ email: event.target.value })} />
          <TextField label="Experience (years)" type="number" value={form.experience} onChange={(event) => set({ experience: event.target.value })} />
          <SelectField label="Charges" value={form.charges} onChange={(event) => set({ charges: event.target.value })}>
            <option value="">Choose</option>
            {CHARGES.map((item) => <option key={item} value={item}>{item}</option>)}
          </SelectField>
          <TextField label="Price (₹)" type="number" hint="Leave empty for 'contact for price'." value={form.price} onChange={(event) => set({ price: event.target.value })} />
          <SelectField label="Availability" value={form.availability} onChange={(event) => set({ availability: event.target.value })}>
            <option value="">Choose</option>
            {AVAILABILITY.map((item) => <option key={item} value={item}>{item}</option>)}
          </SelectField>
          <TextField label="Skills" hint="Comma separated, for example Leak repair, Tap fitting" value={form.skills} onChange={(event) => set({ skills: event.target.value })} />
          <TextField label="Languages" value={form.languages} onChange={(event) => set({ languages: event.target.value })} />
          <TextField label="Photo link" hint="Optional web link to a photo" value={form.photo} onChange={(event) => set({ photo: event.target.value })} />
          <div className="sm:col-span-2"><TextField label="Listing title" hint="Optional. Made from the trade, area and name when empty." value={form.title} onChange={(event) => set({ title: event.target.value })} /></div>
          <div className="sm:col-span-2"><TextAreaField label="About the work" required value={form.description} onChange={(event) => set({ description: event.target.value })} /></div>
        </div>
      </FormModal>
      <ConfirmDialog open={Boolean(removeId)} title="Delete this pro" body="This removes the listing from the site." confirmLabel="Delete" onClose={() => setRemoveId(null)} onConfirm={() => removeId && run("delete", removeId)} />
    </div>
  );
}
