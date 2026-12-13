import mongoose from "mongoose";

const globalCache = globalThis as unknown as {
  mongooseConn?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
};

const cached = globalCache.mongooseConn ?? { conn: null, promise: null };
globalCache.mongooseConn = cached;

export async function dbConnect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      // Keep connections open and ready. Opening one to a remote database costs ~400 ms, which made parallel queries slow.
      minPoolSize: 6,
      maxPoolSize: 20,
      maxIdleTimeMS: 5 * 60 * 1000,
      serverSelectionTimeoutMS: 10_000,
      compressors: ["zlib"],
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
