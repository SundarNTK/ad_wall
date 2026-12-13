import { fail, ok, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { bustCache } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/utils";
import { advertisingKinds, isAdvertisingKind, listAdvertising } from "@/lib/services/advertising";
import { zodFieldErrors } from "@/lib/validators/auth";

type Ctx = { params: Promise<{ kind: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const { kind } = await ctx.params;
  if (!isAdvertisingKind(kind)) return fail("Unknown master", 404);
  const url = new URL(req.url);
  return ok("OK", await listAdvertising(kind, url.searchParams.get("q") || "", Number(url.searchParams.get("page") || 1), url.searchParams.get("status") || "", Number(url.searchParams.get("limit") || 10)));
}

export async function POST(req: Request, ctx: Ctx) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const { kind } = await ctx.params;
  if (!isAdvertisingKind(kind)) return fail("Unknown master", 404);
  const config = advertisingKinds[kind];
  const parsed = config.schema.safeParse(await readJson(req));
  if (!parsed.success) return fail("Check the form", 400, zodFieldErrors(parsed.error));
  const model = config.model as unknown as { create: (doc: object) => Promise<{ _id: unknown }> };
  try {
    const created = await model.create((config.prepare as (data: unknown) => Record<string, unknown>)(parsed.data));
    await audit(guard.session.id, `ad_${kind}_created`, String(created._id), {}, clientIp(req));
    bustCache();
    return ok("Saved", created, 201);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return fail("A record with that name already exists", 409);
    throw error;
  }
}
