import { asc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";

const ROLE_RANK: Record<string, number> = {
  owner: 0,
  supervisor: 1,
  sales_admin: 2,
};

export async function listSalesAdmins() {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();
  return db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(eq(users.role, "sales_admin"))
    .orderBy(asc(users.name));
}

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
    const rows = await db.select().from(users);
    rows.sort(
      (a, b) =>
        (ROLE_RANK[a.role] ?? 9) - (ROLE_RANK[b.role] ?? 9) ||
        a.name.localeCompare(b.name, "id"),
    );
    return { source: "neon" as const, rows };
  } catch (err) {
    return {
      source: "unavailable" as const,
      rows: [],
      error: err instanceof Error ? err.message : "query failed",
    };
  }
}
