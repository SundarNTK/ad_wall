import { fail, ok, readJson } from "@/lib/http";
import { requireUser } from "@/lib/guards";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/utils";
import { payForAd } from "@/lib/services/advertising";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  if (!rateLimit(`pay:${clientIp(req)}`, 15, 60 * 60 * 1000).ok) return fail("Too many payment attempts. Try again shortly.", 429);
  const guard = await requireUser(req, "customer");
  if ("error" in guard) return guard.error;
  const { id } = await ctx.params;
  const result = await payForAd(guard.session, id, await readJson(req));
  if (result.status >= 400) return fail(result.message, result.status, result.errors);
  return ok(result.message, result.data);
}
