import { fail, ok } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { inspectImage, storeImage } from "@/lib/upload";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/utils";

/** Image upload for admins (ad space photos). */
export async function POST(req: Request) {
  if (!rateLimit(`admin-upload:${clientIp(req)}`, 60, 60 * 60 * 1000).ok) return fail("Too many uploads. Try again later.", 429);
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Choose an image", 400);
  const buffer = Buffer.from(await file.arrayBuffer());
  const problem = inspectImage(file, buffer);
  if (problem) return fail(problem, 400);
  try {
    return ok("Uploaded", await storeImage(buffer, file.type, "townport/spaces", new URL(req.url).origin));
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Upload failed", 500);
  }
}
