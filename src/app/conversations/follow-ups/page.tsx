import { listOpenFollowUps } from "@/lib/conversations/queries";
import { formatWitaTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ConversationsFollowUpsPage() {
  const data = await listOpenFollowUps();

  return (
    <div>
      <p className="mb-4 text-sm text-[var(--muted)]">
        Follow-up terbuka. Yang jatuh tempo hari ini juga muncul di Dashboard /
        Morning Briefing.
      </p>

      {data.rows.length === 0 ? (
        <p className="border border-[var(--line)] bg-white px-4 py-8 text-sm text-[var(--muted)]">
          belum ada data
          {data.error ? ` — ${data.error}` : ""}
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border border-[var(--line)] bg-white">
          {data.rows.map((f) => (
            <li
              key={f.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div>
                <p className="font-medium text-[var(--ink)]">{f.title}</p>
                <p className="text-xs text-[var(--muted)]">
                  {f.assigneeName ?? "—"} · due{" "}
                  {formatWitaTime(f.dueAt.toISOString())}
                </p>
              </div>
              <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--warn)]">
                open
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
