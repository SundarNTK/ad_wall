/** Creates any missing database indexes. Safe to run any time:  npx tsx scripts/sync-indexes.ts */
import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const { dbConnect } = await import("../src/lib/db");
  await dbConnect();
  const mongoose = (await import("mongoose")).default;
  await import("../src/models/User");
  await import("../src/models/Catalog");
  await import("../src/models/Ad");
  await import("../src/models/Engagement");
  await import("../src/models/Advertising");
  await import("../src/models/Review");
  for (const name of mongoose.modelNames()) {
    const model = mongoose.model(name);
    await model.createIndexes();
    console.log(`indexes ready: ${name}`);
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
