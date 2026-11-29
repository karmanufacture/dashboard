import { asc } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function listTeamMembers() {
  if (!isDatabaseConfigured()) {
    return {
      source: "unavailable" as const,
      rows: [] as {
        id: string;
        name: string;
        email: string;
        role: string;
        title: string | null;
        backupOfUserId: string | null;
      }[],
      error: "DATABASE_URL belum di-set",
    };
  }

  try {
    const db = getDb();
    const rows = await db.select().from(users).orderBy(asc(users.name));
    return { source: "neon" as const, rows };
  } catch (err) {
    return {
      source: "unavailable" as const,
      rows: [],
      error: err instanceof Error ? err.message : "query failed",
    };
  }
}
