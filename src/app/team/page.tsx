import { PageHeader } from "@/components/page-header";
import { SettingsBack } from "@/components/settings-back";
import { levelLabel, roleLabel } from "@/lib/format";
import { listTeamMembers } from "@/lib/team/queries";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const data = await listTeamMembers();
  const byId = new Map(data.rows.map((m) => [m.id, m]));

  return (
    <div>
      <SettingsBack />
      <PageHeader
        title="Team"
        description="Anggota dari Neon. Seed tim via npm run db:seed setelah DATABASE_URL siap."
      />

      {data.rows.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          belum ada data
          {data.error ? ` — ${data.error}` : ""}
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border border-[var(--line)] bg-white">
          {data.rows.map((m) => (
            <li key={m.id} className="px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-[var(--ink)]">{m.name}</p>
                  <p className="mt-0.5 text-sm text-[var(--ink-soft)]">
                    {m.title?.replace(/\s*\(L[^)]*\)\s*$/, "") || "—"}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">{m.email}</p>
                  {m.backupOfUserId ? (
                    <p className="mt-1 text-xs text-[var(--accent)]">
                      Backup untuk{" "}
                      {byId.get(m.backupOfUserId)?.name ?? m.backupOfUserId}
                    </p>
                  ) : null}
                </div>
                <div className="text-right">
                  <span className="inline-block rounded bg-[var(--accent-soft)] px-2 py-1 text-[11px] font-medium tracking-[0.08em] text-[var(--accent)]">
                    {levelLabel(m.role)}
                  </span>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                    {roleLabel(m.role)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
