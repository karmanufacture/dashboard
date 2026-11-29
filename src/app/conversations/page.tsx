import { listUnrepliedConversations } from "@/lib/conversations/queries";
import { categoryLabel, formatMinutesWaiting } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ConversationsInboxPage() {
  const data = await listUnrepliedConversations();

  return (
    <div>
      {data.source === "unavailable" ? (
        <p className="mb-4 text-sm text-[var(--muted)]">
          belum ada data
          {data.error ? ` — ${data.error}` : ""}
        </p>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        {(["new", "existing", "complain"] as const).map((c) => (
          <span
            key={c}
            className="border border-[var(--line)] bg-white px-2.5 py-1 text-[var(--muted)]"
          >
            {categoryLabel(c)}
          </span>
        ))}
      </div>

      {data.rows.length === 0 ? (
        <p className="border border-[var(--line)] bg-white px-4 py-8 text-sm text-[var(--muted)]">
          belum ada data
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border border-[var(--line)] bg-white">
          {data.rows.map((c) => (
            <li key={c.id} className="px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-[var(--ink)]">{c.customerName}</p>
                  <p className="mt-1 text-sm text-[var(--ink-soft)]">
                    {c.lastMessage ?? "belum ada data"}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {categoryLabel(c.category)} · {c.assigneeName ?? "—"}
                  </p>
                </div>
                <p className="font-[family-name:var(--font-mono)] text-sm tabular-nums text-[var(--ink)]">
                  {formatMinutesWaiting(c.unrepliedMinutes)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
