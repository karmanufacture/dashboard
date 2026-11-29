import { PageHeader } from "@/components/page-header";
import { SettingsBack } from "@/components/settings-back";
import {
  BUSINESS_HOURS,
  FIRST_REPLY_SLA_MINUTES,
  HOLIDAYS,
  SLA_TIERS,
} from "@/data/config";

export default function BusinessHoursPage() {
  return (
    <div>
      <SettingsBack />
      <PageHeader
        title="Business Hours"
        description="Asia/Makassar (WITA). Timer SLA berhenti di luar jam kerja kecuali urgent."
      />

      <div className="overflow-hidden border border-[var(--line)] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--surface)] text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Hari</th>
              <th className="px-4 py-3 font-medium">Buka</th>
              <th className="px-4 py-3 font-medium">Tutup</th>
              <th className="px-4 py-3 font-medium">Catatan</th>
            </tr>
          </thead>
          <tbody>
            {BUSINESS_HOURS.map((d) => (
              <tr key={d.day} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-medium text-[var(--ink)]">{d.label}</td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                  {d.open ?? "—"}
                </td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                  {d.close ?? "—"}
                </td>
                <td className="px-4 py-3 text-[var(--muted)]">
                  {"note" in d ? d.note : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-3 mt-10 text-lg font-medium text-[var(--ink)]">Hari libur</h2>
      <ul className="border border-[var(--line)] bg-white">
        {HOLIDAYS.map((h) => (
          <li
            key={h.date}
            className="flex justify-between border-b border-[var(--line)] px-4 py-3 text-sm last:border-0"
          >
            <span>{h.name}</span>
            <span className="font-[family-name:var(--font-mono)] text-[var(--muted)]">
              {h.date}
            </span>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 mt-10 text-lg font-medium text-[var(--ink)]">
        SLA eskalasi
      </h2>
      <p className="mb-3 text-sm text-[var(--muted)]">
        Target balasan pertama: {FIRST_REPLY_SLA_MINUTES} menit (jam kerja).
      </p>
      <div className="overflow-hidden border border-[var(--line)] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--surface)] text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Prioritas</th>
              <th className="px-4 py-3 font-medium">L2</th>
              <th className="px-4 py-3 font-medium">L3</th>
              <th className="px-4 py-3 font-medium">L4</th>
            </tr>
          </thead>
          <tbody>
            {SLA_TIERS.map((s) => (
              <tr key={s.priority} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 capitalize">{s.priority}</td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                  {s.l2Minutes} m
                </td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                  {s.l3Minutes} m
                </td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] tabular-nums">
                  {s.l4Minutes} m
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
