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

export type ChartBar = {
  label: string;
  value: number;
  tone?: "ink" | "accent" | "warn" | "danger";
};

export type DashboardCharts = {
  byCategory: ChartBar[];
  byAssignee: ChartBar[];
  byWait: ChartBar[];
  last7Days: ChartBar[];
};

export type DashboardData = {
  source: "neon" | "unavailable";
  stats: DashboardStats;
  unrepliedRows: DashboardConversation[];
  charts: DashboardCharts;
  error?: string;
};

function emptyCharts(): DashboardCharts {
  return {
    byCategory: [
      { label: "Customer baru", value: 0, tone: "accent" },
      { label: "Existing", value: 0, tone: "ink" },
      { label: "Complain", value: 0, tone: "danger" },
    ],
    byAssignee: [],
    byWait: [
      { label: "< 8 mnt", value: 0, tone: "accent" },
      { label: "8–30 mnt", value: 0, tone: "ink" },
      { label: "30–60 mnt", value: 0, tone: "warn" },
      { label: "> 60 mnt", value: 0, tone: "danger" },
    ],
    last7Days: [],
  };
}

function witaDayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function last7DayKeys(now: Date) {
  const today = witaDayKey(now);
  const anchor = new Date(`${today}T12:00:00+08:00`);
  const keys: { key: string; label: string }[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(anchor.getTime() - i * 24 * 60 * 60 * 1000);
    const key = witaDayKey(d);
    const label = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Makassar",
      weekday: "short",
      day: "numeric",
    }).format(d);
    keys.push({ key, label });
  }
  return keys;
}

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
      charts: emptyCharts(),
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

    const sales = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.role, "sales_admin"))
      .orderBy(asc(users.name));

    const byAssignee: ChartBar[] = sales.map((s) => ({
      label: s.name,
      value: unrepliedRows.filter((r) => r.assigneeName === s.name).length,
      tone: "ink",
    }));
    const unassigned = unrepliedRows.filter((r) => !r.assigneeName).length;
    if (unassigned > 0 || byAssignee.length === 0) {
      byAssignee.push({
        label: "Belum di-assign",
        value: unassigned,
        tone: "warn",
      });
    }

    const byWait: ChartBar[] = [
      {
        label: "< 8 mnt",
        value: unrepliedRows.filter((r) => r.unrepliedMinutes < 8).length,
        tone: "accent",
      },
      {
        label: "8–30 mnt",
        value: unrepliedRows.filter(
          (r) => r.unrepliedMinutes >= 8 && r.unrepliedMinutes < 30,
        ).length,
        tone: "ink",
      },
      {
        label: "30–60 mnt",
        value: unrepliedRows.filter(
          (r) => r.unrepliedMinutes >= 30 && r.unrepliedMinutes < 60,
        ).length,
        tone: "warn",
      },
      {
        label: "> 60 mnt",
        value: unrepliedRows.filter((r) => r.unrepliedMinutes >= 60).length,
        tone: "danger",
      },
    ];

    const dayKeys = last7DayKeys(now);
    const windowStart = new Date(`${dayKeys[0].key}T00:00:00+08:00`);
    const createdRows = await db
      .select({ createdAt: conversations.createdAt })
      .from(conversations)
      .where(gte(conversations.createdAt, windowStart));
    const counts = new Map<string, number>();
    for (const row of createdRows) {
      const key = witaDayKey(row.createdAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const last7Days: ChartBar[] = dayKeys.map((d) => ({
      label: d.label,
      value: counts.get(d.key) ?? 0,
      tone: "accent",
    }));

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
      charts: {
        byCategory: [
          { label: "Customer baru", value: byCat.new, tone: "accent" },
          { label: "Existing", value: byCat.existing, tone: "ink" },
          { label: "Complain", value: byCat.complain, tone: "danger" },
        ],
        byAssignee,
        byWait,
        last7Days,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "query failed";
    return {
      source: "unavailable",
      stats: emptyStats(),
      unrepliedRows: [],
      charts: emptyCharts(),
      error: message,
    };
  }
}
