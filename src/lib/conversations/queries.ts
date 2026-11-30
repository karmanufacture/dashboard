import { and, asc, eq, type SQL } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { conversations, followUps, messages, users } from "@/lib/db/schema";

const CATEGORIES = ["new", "existing", "complain"] as const;

export type ConversationFilters = {
  category?: string;
  assigneeId?: string;
};

function minutesSince(date: Date | null, now: Date): number {
  if (!date) return 0;
  return Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000));
}

export async function listUnrepliedConversations(filters: ConversationFilters = {}) {
  if (!isDatabaseConfigured()) {
    return { source: "unavailable" as const, rows: [], error: "DATABASE_URL belum di-set" };
  }

  try {
    const db = getDb();
    const now = new Date();
    const where: SQL[] = [eq(conversations.unreplied, true)];
    if (filters.category && CATEGORIES.includes(filters.category as (typeof CATEGORIES)[number])) {
      where.push(
        eq(
          conversations.category,
          filters.category as (typeof CATEGORIES)[number],
        ),
      );
    }
    if (
      filters.assigneeId &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        filters.assigneeId,
      )
    ) {
      where.push(eq(conversations.assigneeId, filters.assigneeId));
    }

    const rows = await db
      .select({
        id: conversations.id,
        customerName: conversations.customerName,
        category: conversations.category,
        subType: conversations.subType,
        hasOrdered: conversations.hasOrdered,
        lastMessage: conversations.lastMessage,
        waitingSince: conversations.waitingSince,
        assigneeId: conversations.assigneeId,
        assigneeName: users.name,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.assigneeId, users.id))
      .where(and(...where))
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

export async function getConversation(id: string) {
  if (!isDatabaseConfigured()) {
    return { source: "unavailable" as const, conversation: null, messages: [], error: "DATABASE_URL belum di-set" };
  }

  try {
    const db = getDb();
    const [conversation] = await db
      .select({
        id: conversations.id,
        customerName: conversations.customerName,
        customerPhone: conversations.customerPhone,
        category: conversations.category,
        subType: conversations.subType,
        priority: conversations.priority,
        hasOrdered: conversations.hasOrdered,
        lastMessage: conversations.lastMessage,
        unreplied: conversations.unreplied,
        assigneeId: conversations.assigneeId,
        assigneeName: users.name,
        waitingSince: conversations.waitingSince,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.assigneeId, users.id))
      .where(eq(conversations.id, id))
      .limit(1);

    if (!conversation) {
      return { source: "neon" as const, conversation: null, messages: [] };
    }

    const thread = await db
      .select({
        id: messages.id,
        direction: messages.direction,
        body: messages.body,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    return { source: "neon" as const, conversation, messages: thread };
  } catch (err) {
    return {
      source: "unavailable" as const,
      conversation: null,
      messages: [],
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
