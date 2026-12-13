import { fail, ok, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { bustCache } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/utils";
import { advertisingKinds, isAdvertisingKind } from "@/lib/services/advertising";
import { zodFieldErrors } from "@/lib/validators/auth";

type Ctx = { params: Promise<{ kind: string; id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const { kind, id } = await ctx.params;
  if (!isAdvertisingKind(kind)) return fail("Unknown master", 404);
  const config = advertisingKinds[kind];
  const parsed = config.schema.partial().safeParse(await readJson(req));
  if (!parsed.success) return fail("Check the form", 400, zodFieldErrors(parsed.error));
  const keys = Object.keys(parsed.data);
  const prepared = keys.every((key) => key === "isActive" || key === "order") ? parsed.data : (config.prepare as (data: unknown) => Record<string, unknown>)(parsed.data);
  const model = config.model as unknown as { findByIdAndUpdate: (id: string, update: object, options: object) => Promise<unknown> };
  const updated = await model.findByIdAndUpdate(id, prepared, { new: true });
  if (!updated) return fail("Not found", 404);
  await audit(guard.session.id, `ad_${kind}_updated`, id, {}, clientIp(req));
  bustCache();
  return ok("Saved", updated);
}

export async function DELETE(req: Request, ctx: Ctx) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const { kind, id } = await ctx.params;
  if (!isAdvertisingKind(kind)) return fail("Unknown master", 404);
  const config = advertisingKinds[kind];
  if (await config.inUse(id)) return fail("This record is used by ads or sizes. Deactivate it instead.", 409);
  const model = config.model as unknown as { findByIdAndDelete: (id: string) => Promise<unknown> };
  if (!(await model.findByIdAndDelete(id))) return fail("Not found", 404);
  await audit(guard.session.id, `ad_${kind}_deleted`, id, {}, clientIp(req));
  bustCache();
  return ok("Deleted");
}
