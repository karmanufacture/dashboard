"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { conversations } from "@/lib/db/schema";

const CATEGORIES = ["new", "existing", "complain"] as const;
const PRIORITIES = ["normal", "high", "urgent"] as const;

export async function updateConversation(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const category = String(formData.get("category") ?? "");
  const priority = String(formData.get("priority") ?? "normal");
  const subType = String(formData.get("subType") ?? "").trim();
  const assigneeRaw = String(formData.get("assigneeId") ?? "");
  const hasOrdered = formData.get("hasOrdered") === "on";

  if (!id || !CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return;
  }

  const db = getDb();
  await db
    .update(conversations)
    .set({
      category: category as (typeof CATEGORIES)[number],
      priority: PRIORITIES.includes(priority as (typeof PRIORITIES)[number])
        ? (priority as (typeof PRIORITIES)[number])
        : "normal",
      subType: subType || null,
      assigneeId: assigneeRaw || null,
      hasOrdered,
      updatedAt: new Date(),
    })
    .where(eq(conversations.id, id));

  revalidatePath("/conversations");
  revalidatePath(`/conversations/${id}`);
  revalidatePath("/");
}
