/**
 * Seed Neon with Spec v2 team (+ optional demo conversations).
 * Usage: DATABASE_URL=... npx tsx scripts/seed.ts
 */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "../src/lib/db/schema";

const TEAM = [
  {
    key: "feri",
    name: "Feri Antara",
    email: "feri@karmajewelry.com",
    role: "owner" as const,
    title: "Company Owner & Super Administrator",
  },
  {
    key: "angita",
    name: "Angita Ratna",
    email: "angita@karmajewelry.com",
    role: "supervisor" as const,
    title: "Sales Operations Supervisor (L3)",
  },
  {
    key: "ardha",
    name: "Ardha Wangsa",
    email: "ardha@karmajewelry.com",
    role: "sales_admin" as const,
    title: "Senior Sales Administrator (L1/L2)",
    backupOf: "tania",
  },
  {
    key: "tania",
    name: "Tania Tamara",
    email: "tania@karmajewelry.com",
    role: "sales_admin" as const,
    title: "Sales Administrator (L1/L2)",
    backupOf: "ardha",
  },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }

  const db = drizzle(neon(url), { schema });
  const idByKey = new Map<string, string>();

  for (const member of TEAM) {
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, member.email))
      .limit(1);

    if (existing[0]) {
      idByKey.set(member.key, existing[0].id);
      console.log("skip user", member.email);
      continue;
    }

    const [row] = await db
      .insert(schema.users)
      .values({
        name: member.name,
        email: member.email,
        role: member.role,
        title: member.title,
      })
      .returning();
    idByKey.set(member.key, row.id);
    console.log("inserted user", member.email);
  }

  // second pass: backup links
  for (const member of TEAM) {
    if (!member.backupOf) continue;
    const id = idByKey.get(member.key);
    const backupId = idByKey.get(member.backupOf);
    if (!id || !backupId) continue;
    await db
      .update(schema.users)
      .set({ backupOfUserId: backupId })
      .where(eq(schema.users.id, id));
  }

  console.log("seed complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
