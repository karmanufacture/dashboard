import Link from "next/link";
import { listUnrepliedConversations } from "@/lib/conversations/queries";
import { listSalesAdmins } from "@/lib/team/queries";
import { categoryLabel, formatMinutesWaiting } from "@/lib/format";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  { id: "", label: "Semua" },
  { id: "new", label: "Baru" },
  { id: "existing", label: "Existing" },
  { id: "complain", label: "Complain" },
] as const;

export default async function ConversationsInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; assignee?: string }>;
}) {
  const params = await searchParams;
  const category = params.category ?? "";
  const assignee = params.assignee ?? "";
  const [data, sales] = await Promise.all([
    listUnrepliedConversations({
      category: category || undefined,
      assigneeId: assignee || undefined,
    }),
    listSalesAdmins(),
  ]);

  function href(next: { category?: string; assignee?: string }) {
    const query = new URLSearchParams();
    const cat = next.category ?? category;
    const who = next.assignee ?? assignee;
    if (cat) query.set("category", cat);
    if (who) query.set("assignee", who);
    const text = query.toString();
    return text ? `/conversations?${text}` : "/conversations";
  }

  return (
    <div>
      {data.source === "unavailable" ? (
        <p className="mb-4 text-sm text-[var(--muted)]">belum ada data</p>
      ) : null}

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        {CATEGORIES.map((item) => {
          const active = category === item.id;
          return (
            <Link
              key={item.id || "all"}
              href={href({ category: item.id })}
              className={[
                "border px-2.5 py-1",
                active
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[var(--line)] bg-white text-[var(--muted)]",
              ].join(" ")}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <Link
          href={href({ assignee: "" })}
          className={[
            "border px-2.5 py-1",
            assignee === ""
              ? "border-[var(--ink)] bg-[var(--ink)] text-white"
              : "border-[var(--line)] bg-white text-[var(--muted)]",
          ].join(" ")}
        >
          Semua sales
        </Link>
        {sales.map((person) => (
          <Link
            key={person.id}
            href={href({ assignee: person.id })}
            className={[
              "border px-2.5 py-1",
              assignee === person.id
                ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                : "border-[var(--line)] bg-white text-[var(--muted)]",
            ].join(" ")}
          >
            {person.name}
          </Link>
        ))}
      </div>

      {data.rows.length === 0 ? (
        <p className="border border-[var(--line)] bg-white px-4 py-8 text-sm text-[var(--muted)]">
          belum ada data
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border border-[var(--line)] bg-white">
          {data.rows.map((c) => (
            <li key={c.id}>
              <Link href={`/conversations/${c.id}`} className="block px-4 py-4 hover:bg-[var(--surface)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-[var(--ink)]">{c.customerName}</p>
                    <p className="mt-1 text-sm text-[var(--ink-soft)]">
                      {c.lastMessage ?? "belum ada data"}
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      {categoryLabel(c.category)}
                      {c.hasOrdered ? " · pernah order" : " · belum order"} ·{" "}
                      {c.assigneeName ?? "belum di-assign"}
                    </p>
                  </div>
                  <p className="font-[family-name:var(--font-mono)] text-sm tabular-nums text-[var(--ink)]">
                    {formatMinutesWaiting(c.unrepliedMinutes)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
