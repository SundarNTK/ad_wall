import { fail, ok, readJson } from "@/lib/http";
import { requireUser } from "@/lib/guards";
import { getSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/utils";
import { listReviews, saveReview } from "@/lib/services/reviews";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const page = Number(new URL(req.url).searchParams.get("page") || 1);
  const session = await getSession("customer").catch(() => null);
  return ok("OK", await listReviews(id, page, session?.id));
}

export async function POST(req: Request, ctx: Ctx) {
  if (!rateLimit(`review:${clientIp(req)}`, 20, 60 * 60 * 1000).ok) return fail("Too many reviews. Try again later.", 429);
  const guard = await requireUser(req, "customer");
  if ("error" in guard) return guard.error;
  const { id } = await ctx.params;
  const result = await saveReview(guard.session, id, await readJson(req));
  if (result.status >= 400) return fail(result.message, result.status, result.errors);
  return ok(result.message, result.data, result.status);
}
