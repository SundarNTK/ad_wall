import { ok } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { dbConnect } from "@/lib/db";
import { Payment } from "@/models/Advertising";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  await dbConnect();
  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const size = [10, 25, 50, 100].includes(Number(url.searchParams.get("limit"))) ? Number(url.searchParams.get("limit")) : 10;
  const q = (url.searchParams.get("q") || "").trim();
  const filter: Record<string, unknown> = q ? { $or: [{ invoiceNo: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }, { adTitle: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }] } : {};
  const [total, rows, sums] = await Promise.all([
    Payment.countDocuments(filter),
    Payment.find(filter).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).populate("user", "name email").lean(),
    Payment.aggregate([{ $match: { status: "paid" } }, { $group: { _id: null, revenue: { $sum: "$amount" }, count: { $sum: 1 } } }]),
  ]);
  return ok("OK", {
    items: rows.map((row) => ({
      id: String(row._id),
      invoiceNo: row.invoiceNo,
      amount: row.amount,
      method: row.method,
      status: row.status,
      reference: row.reference,
      last4: row.last4,
      adTitle: row.adTitle,
      adId: String(row.ad),
      customer: row.user as unknown as { name?: string; email?: string } | null,
      paidAt: row.paidAt || row.createdAt,
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / size)),
    revenue: sums[0]?.revenue || 0,
    paidCount: sums[0]?.count || 0,
  });
}
