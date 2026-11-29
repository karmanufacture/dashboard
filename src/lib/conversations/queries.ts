import { asc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { conversations, followUps, users } from "@/lib/db/schema";

function minutesSince(date: Date | null, now: Date): number {
  if (!date) return 0;
  return Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000));
}

export async function listUnrepliedConversations() {
  if (!isDatabaseConfigured()) {
    return { source: "unavailable" as const, rows: [], error: "DATABASE_URL belum di-set" };
  }

  try {
    const db = getDb();
    const now = new Date();
    const rows = await db
      .select({
        id: conversations.id,
        customerName: conversations.customerName,
        category: conversations.category,
        lastMessage: conversations.lastMessage,
        waitingSince: conversations.waitingSince,
        assigneeName: users.name,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.assigneeId, users.id))
      .where(eq(conversations.unreplied, true))
      .orderBy(asc(conversations.waitingSince));

    const mapped = rows
      .map((r) => ({
        ...r,
        unrepliedMinutes: minutesSince(r.waitingSince, now),
      }))
      .sort((a, b) => b.unrepliedMinutes - a.unrepliedMinutes);

    return { source: "neon" as const, rows: mapped };
  } catch (err) {
    return {
      source: "unavailable" as const,
      rows: [],
      error: err instanceof Error ? err.message : "query failed",
    };
  }
}

export async function listOpenFollowUps() {
  if (!isDatabaseConfigured()) {
    return { source: "unavailable" as const, rows: [], error: "DATABASE_URL belum di-set" };
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: followUps.id,
        title: followUps.title,
        dueAt: followUps.dueAt,
        assigneeName: users.name,
      })
      .from(followUps)
      .leftJoin(users, eq(followUps.assigneeId, users.id))
      .where(eq(followUps.done, false))
      .orderBy(asc(followUps.dueAt));

    return { source: "neon" as const, rows };
  } catch (err) {
    return {
      source: "unavailable" as const,
      rows: [],
      error: err instanceof Error ? err.message : "query failed",
    };
  }
}
