import { ok } from "@/lib/http";
import { listPros } from "@/lib/services/pros";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const number = (key: string) => {
    const raw = url.searchParams.get(key);
    const value = raw === null || raw === "" ? NaN : Number(raw);
    return Number.isFinite(value) ? value : undefined;
  };
  return ok("OK", await listPros({ trade: url.searchParams.get("trade") || undefined, q: url.searchParams.get("q") || undefined, lat: number("lat"), lng: number("lng") }));
}
