/** Runs once when the server starts: opens the database connections early so the first page does not pay for them. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { dbConnect } = await import("@/lib/db");
    await dbConnect();
  } catch {
    // a failed warm-up is fine; the first request will connect and report any real problem
  }
}
