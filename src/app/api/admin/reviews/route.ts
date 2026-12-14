import { ok } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { adminReviews } from "@/lib/services/reviews";

export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const url = new URL(req.url);
  return ok("OK", await adminReviews({ q: url.searchParams.get("q") || "", page: Number(url.searchParams.get("page") || 1), limit: Number(url.searchParams.get("limit") || 10), status: url.searchParams.get("status") || "", rating: Number(url.searchParams.get("rating") || 0) }));
}
