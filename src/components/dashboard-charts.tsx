import type { ChartBar, DashboardCharts } from "@/lib/dashboard/queries";

const TONE: Record<NonNullable<ChartBar["tone"]>, string> = {
  ink: "bg-[var(--ink)]",
  accent: "bg-[var(--accent)]",
  warn: "bg-[var(--warn)]",
  danger: "bg-[var(--danger)]",
};

const STROKE: Record<NonNullable<ChartBar["tone"]>, string> = {
  ink: "#161513",
  accent: "#2f5d50",
  warn: "#8a4b12",
  danger: "#8f2d2d",
};

export function DashboardCharts({ charts }: { charts: DashboardCharts }) {
  return (
    <section className="mt-8 grid gap-3 lg:grid-cols-2">
      <DonutCard
        title="Jenis chat"
        hint="Bagian dari chat yang belum dibalas"
        slices={charts.byCategory}
      />
      <ChartCard
        title="Beban per sales"
        hint="Chat unreplied milik Ardha dan Tania"
        bars={charts.byAssignee}
      />
      <ChartCard
        title="Lama menunggu"
        hint="Target balasan pertama 8 menit"
        bars={charts.byWait}
      />
      <ColumnCard
        title="Chat masuk 7 hari"
        hint="Jumlah percakapan baru, WITA"
        bars={charts.last7Days}
      />
    </section>
  );
}

function DonutCard({
  title,
  hint,
  slices,
}: {
  title: string;
  hint: string;
  slices: ChartBar[];
}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="border border-[var(--line)] bg-white px-4 py-4">
      <h2 className="text-sm font-medium text-[var(--ink)]">{title}</h2>
      <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>
      <div className="mt-4 flex items-center gap-6">
        <svg viewBox="0 0 120 120" className="size-32 shrink-0" aria-hidden>
          <g transform="rotate(-90 60 60)">
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke="#e8e6e1"
              strokeWidth="14"
            />
            {total > 0
              ? slices.map((slice) => {
                  const len = (slice.value / total) * c;
                  const dash = `${len} ${c - len}`;
                  const el = (
                    <circle
                      key={slice.label}
                      cx="60"
                      cy="60"
                      r={r}
                      fill="none"
                      stroke={STROKE[slice.tone ?? "ink"]}
                      strokeWidth="14"
                      strokeDasharray={dash}
                      strokeDashoffset={-offset}
                    />
                  );
                  offset += len;
                  return el;
                })
              : null}
          </g>
          <text
            x="60"
            y="57"
            textAnchor="middle"
            fill="#161513"
            fontSize="20"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {total}
          </text>
          <text
            x="60"
            y="72"
            textAnchor="middle"
            fill="#7a776f"
            fontSize="8"
          >
            {total === 0 ? "kosong" : "chat"}
          </text>
        </svg>
        <ul className="min-w-0 flex-1 space-y-2">
          {slices.map((slice) => (
            <li key={slice.label} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-[var(--ink-soft)]">
                <span
                  className={`size-2 shrink-0 rounded-full ${TONE[slice.tone ?? "ink"]}`}
                />
                <span className="truncate">{slice.label}</span>
              </span>
              <span className="font-[family-name:var(--font-mono)] tabular-nums text-[var(--ink)]">
                {total === 0 ? "—" : slice.value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  hint,
  bars,
}: {
  title: string;
  hint: string;
  bars: ChartBar[];
}) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  const total = bars.reduce((sum, b) => sum + b.value, 0);

  return (
    <div className="border border-[var(--line)] bg-white px-4 py-4">
      <h2 className="text-sm font-medium text-[var(--ink)]">{title}</h2>
      <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>
      {bars.length === 0 || total === 0 ? (
        <p className="py-8 text-sm text-[var(--muted)]">belum ada data</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {bars.map((bar) => (
            <li key={bar.label}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="text-[var(--ink-soft)]">{bar.label}</span>
                <span className="font-[family-name:var(--font-mono)] tabular-nums text-[var(--ink)]">
                  {bar.value}
                </span>
              </div>
              <div className="h-1.5 bg-[var(--surface)]">
                <div
                  className={`h-full ${TONE[bar.tone ?? "ink"]}`}
                  style={{ width: `${(bar.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ColumnCard({
  title,
  hint,
  bars,
}: {
  title: string;
  hint: string;
  bars: ChartBar[];
}) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  const total = bars.reduce((sum, b) => sum + b.value, 0);

  return (
    <div className="border border-[var(--line)] bg-white px-4 py-4">
      <h2 className="text-sm font-medium text-[var(--ink)]">{title}</h2>
      <p className="mt-0.5 text-xs text-[var(--muted)]">{hint}</p>
      {total === 0 ? (
        <p className="py-8 text-sm text-[var(--muted)]">belum ada data</p>
      ) : (
        <div className="mt-4 flex items-end gap-2">
          {bars.map((bar) => (
            <div key={bar.label} className="min-w-0 flex-1">
              <p className="mb-1 text-center font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[var(--ink)]">
                {bar.value}
              </p>
              <div className="flex h-24 items-end bg-[var(--surface)]">
                <div
                  className="w-full bg-[var(--accent)]"
                  style={{
                    height: `${Math.max(bar.value === 0 ? 0 : 8, (bar.value / max) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-2 truncate text-center text-[10px] text-[var(--muted)]">
                {bar.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
