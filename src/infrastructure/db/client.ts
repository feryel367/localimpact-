import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { z } from "zod";

const { DATABASE_URL } = z
  .object({ DATABASE_URL: z.string().min(1, "DATABASE_URL is required") })
  .parse(process.env);

// Reused across hot reloads, otherwise each one would open a new connection pool.
const globalForDb = globalThis as unknown as { pool?: Pool };
const pool = globalForDb.pool ?? new Pool({ connectionString: DATABASE_URL, max: 5 });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool;
}

export const db = drizzle(pool);
export const closeDatabase = () => pool.end();
