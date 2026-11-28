import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { ensureSchema, seedIfEmpty } from "./seed-data";

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

const globalForDb = globalThis as unknown as {
  __eightbeatPool?: Pool;
  __eightbeatDb?: NodePgDatabase<typeof schema>;
  __eightbeatInitPromise?: Promise<void>;
};

function getPool(): Pool {
  if (!globalForDb.__eightbeatPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL is not set. Add DATABASE_URL=postgresql://... to your .env file."
      );
    }
    const useSsl =
      process.env.DATABASE_SSL === "true" ||
      connectionString.includes("sslmode=require");

    globalForDb.__eightbeatPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    });
    globalForDb.__eightbeatDb = drizzle(globalForDb.__eightbeatPool, { schema });
  }
  return globalForDb.__eightbeatPool;
}

export async function getDb(): Promise<NodePgDatabase<typeof schema>> {
  const pool = getPool();
  const db = globalForDb.__eightbeatDb!;

  if (!globalForDb.__eightbeatInitPromise) {
    globalForDb.__eightbeatInitPromise = (async () => {
      await ensureSchema(pool);
      await seedIfEmpty(db);
    })().catch((err) => {
      // Allow retry if Postgres was still starting up
      globalForDb.__eightbeatInitPromise = undefined;
      throw err;
    });
  }

  await globalForDb.__eightbeatInitPromise;
  return db;
}

export async function closePool(): Promise<void> {
  if (globalForDb.__eightbeatPool) {
    await globalForDb.__eightbeatPool.end();
    globalForDb.__eightbeatPool = undefined;
    globalForDb.__eightbeatDb = undefined;
    globalForDb.__eightbeatInitPromise = undefined;
  }
}
