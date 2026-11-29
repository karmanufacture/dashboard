import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["owner", "supervisor", "sales_admin"]);
export const categoryEnum = pgEnum("conversation_category", [
  "new",
  "existing",
  "complain",
]);
export const priorityEnum = pgEnum("priority", ["normal", "high", "urgent"]);
export const waProviderEnum = pgEnum("wa_provider", ["mock", "waha", "meta"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: roleEnum("role").notNull(),
  title: text("title"),
  backupOfUserId: uuid("backup_of_user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  assigneeId: uuid("assignee_id").references(() => users.id),
  category: categoryEnum("category").notNull().default("new"),
  subType: text("sub_type"),
  priority: priorityEnum("priority").notNull().default("normal"),
  hasOrdered: boolean("has_ordered").notNull().default(false),
  lastMessage: text("last_message"),
  lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
  waitingSince: timestamp("waiting_since", { withTimezone: true }),
  unreplied: boolean("unreplied").notNull().default(true),
  provider: waProviderEnum("provider").notNull().default("mock"),
  externalThreadId: text("external_thread_id"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id),
  direction: text("direction").notNull(), // in | out
  body: text("body"),
  externalId: text("external_id"),
  mediaUrl: text("media_url"),
  raw: jsonb("raw").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const followUps = pgTable("follow_ups", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").references(() => conversations.id),
  assigneeId: uuid("assignee_id").references(() => users.id),
  title: text("title").notNull(),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const notificationLogs = pgTable("notification_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  slot: text("slot").notNull(), // morning | midday | evening
  recipientUserId: uuid("recipient_user_id").references(() => users.id),
  channel: text("channel").notNull().default("email"),
  payload: jsonb("payload").$type<Record<string, unknown>>(),
  sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
});

export const appSettings = pgTable("app_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const llmCallLogs = pgTable("llm_call_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  purpose: text("purpose").notNull(),
  modelUsed: text("model_used"),
  attempts: integer("attempts").notNull().default(1),
  ok: boolean("ok").notNull(),
  detail: jsonb("detail").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
