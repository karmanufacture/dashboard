import Link from "next/link";
import { DashboardCharts } from "@/components/dashboard-charts";
import { PageHeader } from "@/components/page-header";
import {
  FIRST_REPLY_SLA_MINUTES,
  getDashboardData,
} from "@/lib/dashboard/queries";
import {
  categoryLabel,
  emptyData,
  formatMinutesWaiting,
  formatWitaTime,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const { stats, unrepliedRows } = data;

  const cards = [
    { label: "Belum dibalas", value: stats.unreplied, hint: "semua assignee" },
    { label: "Customer baru", value: stats.newCount, hint: "label AI + filter" },
    { label: "Existing", value: stats.existingCount, hint: "pernah order" },
    { label: "Complain", value: stats.complainCount, hint: "prioritas tinggi" },
    {
      label: "SLA at risk",
      value: stats.slaAtRisk,
      hint: `first reply ${FIRST_REPLY_SLA_MINUTES} mnt`,
    },
    {
      label: "Follow-up hari ini",
      value: stats.followUpsDueToday,
      hint: "jatuh tempo",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Ringkasan chat yang menunggu balasan — angka dari data tercatat, bukan estimasi."
      />

      {data.source === "unavailable" ? (
        <p className="mb-6 border border-dashed border-[var(--line-strong)] bg-white px-4 py-3 text-sm text-[var(--muted)]">
          Sumber data Neon belum siap
          {data.error ? ` — ${data.error}` : ""}. Angka menampilkan “belum ada
          data” sampai <code className="text-[var(--ink)]">DATABASE_URL</code>{" "}
          terhubung dan tabel terisi.
        </p>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((s) => (
          <div
            key={s.label}
            className="border border-[var(--line)] bg-white px-4 py-4"
          >
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
              {s.label}
            </p>
            <p className="mt-2 font-[family-name:var(--font-mono)] text-3xl tabular-nums text-[var(--ink)]">
              {emptyData(s.value)}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">{s.hint}</p>
          </div>
        ))}
      </section>

      <DashboardCharts charts={data.charts} />

      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium text-[var(--ink)]">
              Belum dibalas
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Urut dari yang paling lama menunggu
            </p>
          </div>
          <Link
            href="/conversations"
            className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Semua conversations
          </Link>
        </div>

        <div className="overflow-hidden border border-[var(--line)] bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--surface)] text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Assignee</th>
                <th className="px-4 py-3 font-medium">Menunggu</th>
                <th className="px-4 py-3 font-medium">Pesan terakhir</th>
              </tr>
            </thead>
            <tbody>
              {unrepliedRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-[var(--muted)]">
                    belum ada data
                  </td>
                </tr>
              ) : (
                unrepliedRows.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-[var(--line)] last:border-0"
                  >
                    <td className="px-4 py-3 align-top">
                      <p className="font-medium text-[var(--ink)]">
                        {c.customerName}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {c.customerPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <CategoryPill category={c.category} />
                    </td>
                    <td className="px-4 py-3 align-top text-[var(--ink-soft)]">
                      {c.assigneeName ?? "—"}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={[
                          "font-[family-name:var(--font-mono)] text-[13px] tabular-nums",
                          c.slaAtRisk
                            ? "text-[var(--danger)]"
                            : "text-[var(--ink)]",
                        ].join(" ")}
                      >
                        {formatMinutesWaiting(c.unrepliedMinutes)}
                      </span>
                      {c.waitingSince ? (
                        <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                          sejak {formatWitaTime(c.waitingSince.toISOString())}
                        </p>
                      ) : null}
                    </td>
                    <td className="max-w-[280px] px-4 py-3 align-top text-[var(--ink-soft)]">
                      <p className="line-clamp-2">
                        {c.lastMessage ?? "belum ada data"}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-6 text-xs text-[var(--muted)]">
        Sumber: {data.source === "neon" ? "Neon" : "belum ada data"} · Asia/Makassar
      </p>
    </div>
  );
}

function CategoryPill({ category }: { category: string }) {
  const styles =
    category === "complain"
      ? "bg-[var(--danger-soft)] text-[var(--danger)]"
      : category === "new"
        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
        : "bg-[var(--surface)] text-[var(--ink-soft)]";

  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${styles}`}
    >
      {categoryLabel(category)}
    </span>
  );
}
