import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getPGlitePool } from "@/lib/db-setup";

const createPrismaClient = (): PrismaClient => {
  const connectionString = process.env.DATABASE_URL;
  let adapter;
  if (connectionString) {
    const pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
      keepAlive: true,
      // A hung query must fail (and surface error.tsx) instead of leaving the page on its skeleton.
      statement_timeout: Number(process.env.PG_STMT_MS ?? 45_000),
      query_timeout: Number(process.env.PG_STMT_MS ?? 45_000) + 5_000,
      idle_in_transaction_session_timeout: 60_000,
    });
    pool.on("error", (err) => {
      console.warn("Postgres pool client warning:", err.message);
    });
    adapter = new PrismaPg(pool as any);
  } else {
    adapter = new PrismaPg(getPGlitePool() as any);
  }

  return new PrismaClient({
    adapter,
    transactionOptions: { maxWait: 10_000, timeout: 60_000 },
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getPrismaClient(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }
  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const instance = getPrismaClient();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export type { Prisma } from "@/generated/prisma/client";
