import { and, asc, eq, gte, lt, sql } from "drizzle-orm";
import { FIRST_REPLY_SLA_MINUTES } from "@/data/config";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { conversations, followUps, users } from "@/lib/db/schema";

export { FIRST_REPLY_SLA_MINUTES };

export type DashboardConversation = {
  id: string;
  customerName: string;
  customerPhone: string;
  category: string;
  priority: string;
  lastMessage: string | null;
  waitingSince: Date | null;
  unrepliedMinutes: number;
  assigneeName: string | null;
  slaAtRisk: boolean;
};

export type DashboardStats = {
  unreplied: number | null;
  newCount: number | null;
  existingCount: number | null;
  complainCount: number | null;
  slaAtRisk: number | null;
  followUpsDueToday: number | null;
};

export type DashboardData = {
  source: "neon" | "unavailable";
  stats: DashboardStats;
  unrepliedRows: DashboardConversation[];
  error?: string;
};

function minutesSince(date: Date | null, now: Date): number {
  if (!date) return 0;
  return Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000));
}

function isSlaAtRisk(priority: string, unrepliedMinutes: number): boolean {
  if (priority === "urgent") return unrepliedMinutes >= 5;
  if (priority === "high") return unrepliedMinutes >= FIRST_REPLY_SLA_MINUTES;
  return unrepliedMinutes >= FIRST_REPLY_SLA_MINUTES * 2;
}

function emptyStats(): DashboardStats {
  return {
    unreplied: null,
    newCount: null,
    existingCount: null,
    complainCount: null,
    slaAtRisk: null,
    followUpsDueToday: null,
  };
}

/** Makassar calendar day bounds as Date (UTC instants). */
function todayBoundsWita(now = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const day = fmt.format(now); // YYYY-MM-DD
  const start = new Date(`${day}T00:00:00+08:00`);
  const end = new Date(`${day}T24:00:00+08:00`);
  return { start, end };
}

export async function getDashboardData(): Promise<DashboardData> {
  if (!isDatabaseConfigured()) {
    return {
      source: "unavailable",
      stats: emptyStats(),
      unrepliedRows: [],
      error: "DATABASE_URL belum di-set",
    };
  }

  try {
    const db = getDb();
    const now = new Date();
    const { start, end } = todayBoundsWita(now);

    const unreplied = await db
      .select({
        id: conversations.id,
        customerName: conversations.customerName,
        customerPhone: conversations.customerPhone,
        category: conversations.category,
        priority: conversations.priority,
        lastMessage: conversations.lastMessage,
        waitingSince: conversations.waitingSince,
        assigneeName: users.name,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.assigneeId, users.id))
      .where(eq(conversations.unreplied, true))
      .orderBy(asc(conversations.waitingSince));

    const categoryRows = await db
      .select({
        category: conversations.category,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(conversations)
      .where(eq(conversations.unreplied, true))
      .groupBy(conversations.category);

    const byCat = { new: 0, existing: 0, complain: 0 };
    for (const row of categoryRows) {
      if (row.category in byCat) {
        byCat[row.category as keyof typeof byCat] = Number(row.count);
      }
    }

    const unrepliedRows: DashboardConversation[] = unreplied.map((row) => {
      const unrepliedMinutes = minutesSince(row.waitingSince, now);
      return {
        id: row.id,
        customerName: row.customerName,
        customerPhone: row.customerPhone,
        category: row.category,
        priority: row.priority,
        lastMessage: row.lastMessage,
        waitingSince: row.waitingSince,
        unrepliedMinutes,
        assigneeName: row.assigneeName,
        slaAtRisk: isSlaAtRisk(row.priority, unrepliedMinutes),
      };
    });

    // oldest waiting first already by waitingSince asc; nulls last-ish — re-sort by minutes desc for UX
    unrepliedRows.sort((a, b) => b.unrepliedMinutes - a.unrepliedMinutes);

    const [followUpRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(followUps)
      .where(
        and(
          eq(followUps.done, false),
          gte(followUps.dueAt, start),
          lt(followUps.dueAt, end),
        ),
      );

    return {
      source: "neon",
      stats: {
        unreplied: unrepliedRows.length,
        newCount: byCat.new,
        existingCount: byCat.existing,
        complainCount: byCat.complain,
        slaAtRisk: unrepliedRows.filter((r) => r.slaAtRisk).length,
        followUpsDueToday: Number(followUpRow?.count ?? 0),
      },
      unrepliedRows,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "query failed";
    return {
      source: "unavailable",
      stats: emptyStats(),
      unrepliedRows: [],
      error: message,
    };
  }
}
