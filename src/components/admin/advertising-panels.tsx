"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, ImagePlus, Loader2, Star } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api } from "@/lib/client";
import { money } from "@/lib/pricing";
import {
  AddButton,
  AdminTable,
  CheckRow,
  ConfirmDialog,
  DeleteIconButton,
  EditIconButton,
  FilterSelect,
  FormModal,
  PageHeader,
  Pager,
  PanelCard,
  SearchBox,
  SelectField,
  StatusSwitch,
  TextAreaField,
  TextField,
  TonePill,
} from "@/components/admin/ui";

type Row = Record<string, unknown> & { _id: string };
type Kind = "places" | "sizes" | "durations" | "plans";
type Page<T> = { items: T[]; total: number; page: number; pages: number };

/** Remembers the last answer for every address so going back to a screen, paging and filtering feel instant while fresh data loads. */
const memo = new Map<string, unknown>();

function useLoad<T>(url: string) {
  const [data, setData] = useState<T | null>(() => (memo.get(url) as T | undefined) ?? null);
  const [loading, setLoading] = useState(() => !memo.has(url));
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let cancelled = false;
    if (memo.has(url)) setData(memo.get(url) as T);
    else setLoading(true);
    api<T>(url).then((result) => {
      if (cancelled) return;
      if (!result.success) toast.error(result.message);
      else memo.set(url, result.data || null);
      setData(result.data ?? (memo.get(url) as T | undefined) ?? null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [url, version]);
  return { data, loading, reload: () => setVersion((value) => value + 1) };
}

function useDebounced(value: string, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function failToast(result: { message: string; errors?: Record<string, string> }) {
  const extra = result.errors ? Object.values(result.errors).filter(Boolean).join(" ") : "";
  toast.error(extra || result.message);
}

type Form = Record<string, string | boolean>;

const CONFIG: Record<Kind, { title: string; noun: string; subtitle: string; blank: Form }> = {
  places: {
    title: "Ad Spaces",
    noun: "ad space",
    subtitle: "Website slots, flex spots and billboards customers can book. Website slots sit on a page of the site; flex and billboard spots are physical locations with a street and city. Each has a photo and a daily rate.",
    blank: { name: "", kind: "flex", locationName: "", city: "", image: "", description: "", ratePerDay: "0", order: "0", isActive: true },
  },
  sizes: {
    title: "Flex & Billboard Sizes",
    noun: "size",
    subtitle: "Printed sizes customers can choose. Daily rate is added to the space rate; print cost is charged once.",
    blank: { label: "", kind: "flex", widthFt: "0", heightFt: "0", ratePerDay: "0", printCost: "0", place: "", order: "0", isActive: true },
  },
  durations: {
    title: "Ad Durations",
    noun: "duration",
    subtitle: "How long an ad can run, with an optional discount for longer bookings.",
    blank: { label: "", days: "7", discountPercent: "0", order: "0", isActive: true },
  },
  plans: {
    title: "Promotion Plans",
    noun: "plan",
    subtitle: "Featured and promoted placements. Higher rank shows higher on the site. Cost is a flat fee plus a daily rate.",
    blank: { name: "", tagline: "", price: "0", pricePerDay: "0", rank: "0", perks: "", order: "0", isActive: true },
  },
};

function formFrom(kind: Kind, item: Row): Form {
  const blank = CONFIG[kind].blank;
  const out: Form = {};
  for (const key of Object.keys(blank)) {
    const value = item[key];
    if (key === "perks") out[key] = Array.isArray(value) ? (value as string[]).join("\n") : "";
    else if (key === "place") out[key] = value ? String((value as { _id?: string })._id || value) : "";
    else if (typeof blank[key] === "boolean") out[key] = value !== false;
    else out[key] = value === undefined || value === null ? "" : String(value);
  }
  return out;
}

function bodyFrom(kind: Kind, form: Form) {
  const body: Record<string, unknown> = { ...form };
  if (kind === "plans") body.perks = String(form.perks || "").split(/\r?\n|,/).map((line) => line.trim()).filter(Boolean);
  if (kind === "sizes") body.place = form.place || null;
  if (kind === "places" && form.kind === "site") body.city = "";
  return body;
}

function ImageField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    const result = await api<{ url: string }>("/api/admin/upload", { method: "POST", body });
    setBusy(false);
    if (!result.success || !result.data) toast.error(result.message);
    else onChange(result.data.url);
  }
  return (
    <div className="sm:col-span-2 space-y-2">
      <p className="text-[13px] font-semibold text-inkstone">Photo</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative h-24 w-40 overflow-hidden rounded-lg border border-harbor-200 bg-harbor-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-inkmute"><ImagePlus className="h-6 w-6" /></div>}
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-harbor-200 bg-surface px-3 py-2 text-[13px] font-semibold text-brand hover:bg-harbor-50">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Uploading" : "Upload photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = ""; }} />
        </label>
      </div>
      <TextField label="Or paste an image link" value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://" />
    </div>
  );
}

export function AdvertisingMaster({ kind }: { kind: Kind }) {
  const config = CONFIG[kind];
  const [q, setQ] = useState("");
  const query = useDebounced(q);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editor, setEditor] = useState<{ id?: string; form: Form } | null>(null);
  const [removeId, setRemoveId] = useState("");
  const [places, setPlaces] = useState<Row[]>([]);
  const { data, loading, reload } = useLoad<Page<Row>>(`/api/admin/advertising/${kind}?q=${encodeURIComponent(query)}&page=${page}&status=${status}&limit=${pageSize}`);
  const items = data?.items || [];

  useEffect(() => {
    if (kind !== "sizes") return;
    api<Page<Row>>("/api/admin/advertising/places?limit=100").then((result) => setPlaces(result.data?.items || []));
  }, [kind]);

  const form = editor?.form;
  const setForm = (patch: Form) => setEditor((current) => (current ? { ...current, form: { ...current.form, ...patch } } : current));
  const text = (key: string, label: string, props: { type?: string; hint?: string; required?: boolean } = {}) => (
    <TextField label={label} type={props.type} hint={props.hint} required={props.required} value={String(form?.[key] ?? "")} onChange={(event) => setForm({ [key]: event.target.value })} />
  );

  async function save() {
    if (!editor) return;
    const body = JSON.stringify(bodyFrom(kind, editor.form));
    const result = editor.id
      ? await api(`/api/admin/advertising/${kind}/${editor.id}`, { method: "PATCH", body })
      : await api(`/api/admin/advertising/${kind}`, { method: "POST", body });
    if (!result.success) failToast(result);
    else {
      toast.success(result.message);
      setEditor(null);
      reload();
    }
  }

  async function toggle(item: Row) {
    const result = await api(`/api/admin/advertising/${kind}/${item._id}`, { method: "PATCH", body: JSON.stringify({ isActive: item.isActive === false }) });
    if (!result.success) toast.error(result.message);
    else reload();
  }

  async function remove(id: string) {
    const result = await api(`/api/admin/advertising/${kind}/${id}`, { method: "DELETE" });
    if (!result.success) toast.error(result.message);
    else {
      toast.success(result.message);
      setRemoveId("");
      reload();
    }
  }

  const kindTone = (value: unknown) => <TonePill tone={value === "billboard" ? "bad" : value === "flex" ? "wait" : "good"}>{value === "site" ? "Website" : value === "flex" ? "Flex" : "Billboard"}</TonePill>;
  const columns = {
    places: [
      { key: "name", label: "Space", render: (item: Row) => (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {item.image ? <img src={String(item.image)} alt="" className="h-10 w-14 rounded-md object-cover" /> : <div className="h-10 w-14 rounded-md bg-harbor-100" />}
          <div className="min-w-0"><p className="truncate font-semibold text-ink">{String(item.name)}</p><p className="truncate text-[12px] text-inkmute">{item.kind === "site" ? `On the website${item.locationName ? ` · ${item.locationName}` : ""}` : `${item.locationName || ""}${item.city ? `, ${item.city}` : ""}`}</p></div>
        </div>
      ) },
      { key: "kind", label: "Type", render: (item: Row) => kindTone(item.kind) },
      { key: "rate", label: "Rate / day", render: (item: Row) => money(Number(item.ratePerDay || 0)) },
    ],
    sizes: [
      { key: "label", label: "Size", render: (item: Row) => <span className="font-semibold text-ink">{String(item.label)}</span> },
      { key: "kind", label: "Type", render: (item: Row) => kindTone(item.kind) },
      { key: "rate", label: "Rate / day", render: (item: Row) => money(Number(item.ratePerDay || 0)) },
      { key: "print", label: "Print cost", render: (item: Row) => money(Number(item.printCost || 0)) },
      { key: "place", label: "Only at", render: (item: Row) => String((item.place as { name?: string } | null)?.name || "Any space") },
    ],
    durations: [
      { key: "label", label: "Duration", render: (item: Row) => <span className="font-semibold text-ink">{String(item.label)}</span> },
      { key: "days", label: "Days", render: (item: Row) => String(item.days) },
      { key: "discount", label: "Discount", render: (item: Row) => `${Number(item.discountPercent || 0)}%` },
    ],
    plans: [
      { key: "name", label: "Plan", render: (item: Row) => <div><p className="font-semibold text-ink">{String(item.name)}</p><p className="text-[12px] text-inkmute">{String(item.tagline || "")}</p></div> },
      { key: "rank", label: "Rank", render: (item: Row) => String(item.rank) },
      { key: "price", label: "Flat fee", render: (item: Row) => money(Number(item.price || 0)) },
      { key: "perDay", label: "Per day", render: (item: Row) => money(Number(item.pricePerDay || 0)) },
    ],
  }[kind];

  return (
    <div className="space-y-3">
      <PageHeader title={config.title} subtitle={config.subtitle} actions={<AddButton onClick={() => setEditor({ form: { ...config.blank } })}>Add {config.noun}</AddButton>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(value) => { setQ(value); setPage(1); }} placeholder={`Search ${config.title.toLowerCase()}`} />
        <FilterSelect value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </FilterSelect>
      </div>
      <AdminTable
        columns={[...columns, { key: "status", label: "Status", render: (item: Row) => <StatusSwitch on={item.isActive !== false} onChange={() => toggle(item)} /> }]}
        rows={items}
        rowKey={(item) => item._id}
        loading={loading && !data}
        actions={(item) => (
          <>
            <EditIconButton onClick={() => setEditor({ id: item._id, form: formFrom(kind, item) })} />
            <DeleteIconButton onClick={() => setRemoveId(item._id)} />
          </>
        )}
      />
      <Pager page={data?.page || page} pages={data?.pages || 1} total={data?.total || 0} pageSize={pageSize} onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }} />
      <FormModal open={Boolean(editor)} title={editor?.id ? `Edit ${config.noun}` : `Add ${config.noun}`} onClose={() => setEditor(null)} onSubmit={save} submitLabel="Save" wide={kind === "places"}>
        {form && (
          <div className="grid gap-4 sm:grid-cols-2">
            {kind === "places" && (
              <>
                {text("name", "Space name", { required: true })}
                <SelectField label="Type" value={String(form.kind)} onChange={(event) => setForm({ kind: event.target.value })}>
                  <option value="site">Website slot</option>
                  <option value="flex">Flex spot</option>
                  <option value="billboard">Billboard</option>
                </SelectField>
                {form.kind === "site"
                  ? <div className="sm:col-span-2">{text("locationName", "Where it appears on the website", { hint: "For example: Top of every category page. Website slots have no street location or city." })}</div>
                  : <>
                      {text("locationName", "Location name", { required: true, hint: "Street, junction or landmark where the board stands." })}
                      {text("city", "City", { required: true })}
                    </>}
                {text("ratePerDay", "Rate per day (₹)", { type: "number", required: true })}
                {text("order", "Order", { type: "number" })}
                <ImageField value={String(form.image || "")} onChange={(url) => setForm({ image: url })} />
                <div className="sm:col-span-2"><TextAreaField label="Description" value={String(form.description || "")} onChange={(event) => setForm({ description: event.target.value })} /></div>
                <CheckRow label="Active" checked={form.isActive !== false} onChange={(checked) => setForm({ isActive: checked })} />
              </>
            )}
            {kind === "sizes" && (
              <>
                {text("label", "Label", { required: true, hint: "For example 10 x 20 ft." })}
                <SelectField label="Type" value={String(form.kind)} onChange={(event) => setForm({ kind: event.target.value })}>
                  <option value="flex">Flex</option>
                  <option value="billboard">Billboard</option>
                </SelectField>
                {text("widthFt", "Width (ft)", { type: "number" })}
                {text("heightFt", "Height (ft)", { type: "number" })}
                {text("ratePerDay", "Extra rate per day (₹)", { type: "number" })}
                {text("printCost", "Print cost, charged once (₹)", { type: "number" })}
                <SelectField label="Only available at" value={String(form.place || "")} onChange={(event) => setForm({ place: event.target.value })}>
                  <option value="">Any space</option>
                  {places.filter((place) => place.kind !== "site").map((place) => <option key={place._id} value={place._id}>{String(place.name)}</option>)}
                </SelectField>
                {text("order", "Order", { type: "number" })}
                <CheckRow label="Active" checked={form.isActive !== false} onChange={(checked) => setForm({ isActive: checked })} />
              </>
            )}
            {kind === "durations" && (
              <>
                {text("label", "Label", { required: true, hint: "For example 1 month." })}
                {text("days", "Days", { type: "number", required: true })}
                {text("discountPercent", "Discount on rent (%)", { type: "number" })}
                {text("order", "Order", { type: "number" })}
                <CheckRow label="Active" checked={form.isActive !== false} onChange={(checked) => setForm({ isActive: checked })} />
              </>
            )}
            {kind === "plans" && (
              <>
                {text("name", "Plan name", { required: true })}
                {text("tagline", "Tagline")}
                {text("price", "Flat fee (₹)", { type: "number" })}
                {text("pricePerDay", "Fee per day (₹)", { type: "number" })}
                <SelectField label="Rank" value={String(form.rank)} onChange={(event) => setForm({ rank: event.target.value })}>
                  <option value="0">0 - Standard (no boost)</option>
                  <option value="1">1 - Featured</option>
                  <option value="2">2 - Promoted</option>
                  <option value="3">3 - Top spotlight (home billboard)</option>
                </SelectField>
                {text("order", "Order", { type: "number" })}
                <div className="sm:col-span-2"><TextAreaField label="Perks" hint="One per line." value={String(form.perks || "")} onChange={(event) => setForm({ perks: event.target.value })} /></div>
                <CheckRow label="Active" checked={form.isActive !== false} onChange={(checked) => setForm({ isActive: checked })} />
              </>
            )}
          </div>
        )}
      </FormModal>
      <ConfirmDialog open={Boolean(removeId)} title={`Delete ${config.noun}?`} body="This cannot be undone. Records already used by an ad cannot be deleted; switch them off instead." confirmLabel="Delete" onClose={() => setRemoveId("")} onConfirm={() => remove(removeId)} />
    </div>
  );
}

type PaymentRow = { id: string; invoiceNo: string; adTitle: string; amount: number; method: string; status: string; paidAt: string; payerName: string; last4: string; customer?: { name?: string; email?: string } | null };

export function PaymentsPanel() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const query = useDebounced(q);
  const { data, loading } = useLoad<Page<PaymentRow> & { revenue: number; paidCount: number }>(`/api/admin/payments?q=${encodeURIComponent(query)}&page=${page}`);
  const items = data?.items || [];
  return (
    <div className="space-y-3">
      <PageHeader title="Payments" subtitle="Every advertising payment taken after an ad is approved." />
      <div className="grid gap-3 sm:grid-cols-2">
        <PanelCard title="Revenue"><p className="text-3xl font-bold text-brand">{money(data?.revenue || 0)}</p></PanelCard>
        <PanelCard title="Paid invoices"><p className="text-3xl font-bold text-brand">{data?.paidCount ?? 0}</p></PanelCard>
      </div>
      <SearchBox value={q} onChange={(value) => { setQ(value); setPage(1); }} placeholder="Search invoice or ad" />
      <AdminTable
        columns={[
          { key: "inv", label: "Invoice", render: (item: PaymentRow) => <span className="font-mono text-[12.5px] font-semibold">{item.invoiceNo}</span> },
          { key: "ad", label: "Advertisement", render: (item: PaymentRow) => <span className="line-clamp-1">{item.adTitle}</span> },
          { key: "who", label: "Advertiser", render: (item: PaymentRow) => item.customer?.name || "—" },
          { key: "amount", label: "Amount", render: (item: PaymentRow) => <span className="font-semibold">{money(item.amount)}</span> },
          { key: "method", label: "Method", render: (item: PaymentRow) => `${item.method.toUpperCase()}${item.last4 ? ` •••• ${item.last4}` : ""}` },
          { key: "status", label: "Status", render: (item: PaymentRow) => <TonePill tone={item.status === "paid" ? "good" : "bad"}>{item.status === "paid" ? "Paid" : "Failed"}</TonePill> },
          { key: "date", label: "Date", render: (item: PaymentRow) => new Date(item.paidAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
        ]}
        rows={items}
        rowKey={(item) => item.id}
        loading={loading && !data}
        empty="No payments yet."
      />
      <Pager page={data?.page || page} pages={data?.pages || 1} total={data?.total || 0} pageSize={10} onPage={setPage} onPageSize={() => undefined} />
    </div>
  );
}


type ReviewRow = { id: string; rating: number; comment: string; reviewer: string; status: "visible" | "hidden"; createdAt: string; adId: string; adTitle: string; adSlug: string; person: string; photo: string };
type ReviewStats = { total: number; visible: number; hidden: number; average: number; five: number; low: number };

function AdminStars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} stars`}>
      {[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-3.5 w-3.5 ${value >= star ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}
    </span>
  );
}

/** Ratings and messages customers left about service people. Hide abusive ones, or remove them. */
export function ReviewsPanel() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");
  const [removeId, setRemoveId] = useState("");
  const query = useDebounced(q);
  const { data, loading, reload } = useLoad<Page<ReviewRow> & { stats: ReviewStats }>(`/api/admin/reviews?q=${encodeURIComponent(query)}&page=${page}&limit=${pageSize}&status=${status}&rating=${rating}`);
  const stats = data?.stats;

  async function toggle(item: ReviewRow) {
    const result = await api(`/api/admin/reviews/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: item.status === "visible" ? "hidden" : "visible" }) });
    if (!result.success) toast.error(result.message);
    else { toast.success(result.message); reload(); }
  }
  async function remove() {
    const result = await api(`/api/admin/reviews/${removeId}`, { method: "DELETE" });
    if (!result.success) toast.error(result.message);
    else { toast.success(result.message); setRemoveId(""); reload(); }
  }

  return (
    <div className="space-y-3">
      <PageHeader title="Reviews & Ratings" subtitle="What customers say about service people. Hide or delete reviews that break the rules." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <PanelCard title="Average rating"><p className="mt-1 flex items-center gap-2 text-3xl font-bold text-brand">{stats?.total ? stats.average.toFixed(1) : "–"} <Star className="h-6 w-6 fill-amber-400 text-amber-400" /></p></PanelCard>
        <PanelCard title="Total reviews"><p className="mt-1 text-3xl font-bold text-brand">{stats?.total ?? 0}</p></PanelCard>
        <PanelCard title="5-star reviews"><p className="mt-1 text-3xl font-bold text-emerald-600">{stats?.five ?? 0}</p></PanelCard>
        <PanelCard title="Low (1-2 stars) / hidden"><p className="mt-1 text-3xl font-bold text-rose-600">{stats?.low ?? 0} <span className="text-lg text-inkmute">/ {stats?.hidden ?? 0}</span></p></PanelCard>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(value) => { setQ(value); setPage(1); }} placeholder="Search person, reviewer or message" />
        <FilterSelect value={rating} onChange={(event) => { setRating(event.target.value); setPage(1); }}>
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((star) => <option key={star} value={star}>{star} star{star > 1 ? "s" : ""}</option>)}
        </FilterSelect>
        <FilterSelect value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </FilterSelect>
      </div>
      <AdminTable
        columns={[
          { key: "person", label: "Service person", render: (item: ReviewRow) => (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {item.photo ? <img src={item.photo} alt="" className="h-10 w-10 rounded-full object-cover" /> : <div className="h-10 w-10 rounded-full bg-harbor-100" />}
              <div className="min-w-0"><p className="truncate font-semibold text-ink">{item.person || "—"}</p><p className="line-clamp-1 text-[12px] text-inkmute">{item.adTitle}</p></div>
            </div>
          ) },
          { key: "rating", label: "Rating", render: (item: ReviewRow) => <div><AdminStars value={item.rating} /><p className="text-[11px] font-semibold text-inkmute">{item.rating}.0 / 5</p></div> },
          { key: "msg", label: "Message", render: (item: ReviewRow) => <p className="line-clamp-2 max-w-md text-[13px]">{item.comment || <span className="text-inkmute">No message</span>}</p> },
          { key: "by", label: "Reviewed by", render: (item: ReviewRow) => item.reviewer },
          { key: "date", label: "Date", render: (item: ReviewRow) => new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
          { key: "status", label: "Visible", render: (item: ReviewRow) => <StatusSwitch on={item.status === "visible"} onChange={() => toggle(item)} /> },
        ]}
        rows={data?.items || []}
        rowKey={(item) => item.id}
        loading={loading && !data}
        empty="No reviews yet."
        actions={(item) => (
          <>
            <a href={`/ad/${item.adSlug}#reviews`} target="_blank" rel="noreferrer" aria-label="View listing" title="View listing" className="flex h-8 w-8 items-center justify-center text-sky-600 transition-transform hover:scale-110">{item.status === "visible" ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px]" />}</a>
            <DeleteIconButton onClick={() => setRemoveId(item.id)} />
          </>
        )}
      />
      <Pager page={data?.page || page} pages={data?.pages || 1} total={data?.total || 0} pageSize={pageSize} onPage={setPage} onPageSize={(size) => { setPageSize(size); setPage(1); }} />
      <ConfirmDialog open={Boolean(removeId)} title="Delete this review?" body="It is removed for good and the person's rating is recalculated." onClose={() => setRemoveId("")} onConfirm={remove} />
    </div>
  );
}
