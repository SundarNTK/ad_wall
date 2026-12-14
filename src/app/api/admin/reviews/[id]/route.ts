import { fail, ok, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { clientIp } from "@/lib/utils";
import { deleteReview, setReviewStatus } from "@/lib/services/reviews";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const { id } = await ctx.params;
  const body = (await readJson(req)) as { status?: string };
  if (body.status !== "visible" && body.status !== "hidden") return fail("Choose visible or hidden", 400);
  const result = await setReviewStatus(guard.session.id, id, body.status, clientIp(req));
  return result.status >= 400 ? fail(result.message, result.status) : ok(result.message);
}

export async function DELETE(req: Request, ctx: Ctx) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const { id } = await ctx.params;
  const result = await deleteReview(guard.session.id, id, clientIp(req));
  return result.status >= 400 ? fail(result.message, result.status) : ok(result.message);
}
