import { PageHeader } from "@/components/page-header";
import { SettingsBack } from "@/components/settings-back";
import { emptyData } from "@/lib/format";

export const dynamic = "force-dynamic";

const META_ENV = [
  "PHONE_NUMBER_ID",
  "BUSINESS_ACCOUNT_ID",
  "ACCESS_TOKEN",
  "WEBHOOK_VERIFY_TOKEN",
  "APP_SECRET",
] as const;

function resolveProvider(): "mock" | "waha" | "meta" {
  const forced = process.env.WA_PROVIDER?.trim().toLowerCase();
  if (forced === "meta" || forced === "waha" || forced === "mock") return forced;
  const metaReady = META_ENV.every((k) => Boolean(process.env[k]));
  if (metaReady) return "meta";
  if (process.env.WAHA_API_URL) return "waha";
  return "mock";
}

export default function WhatsappSyncPage() {
  const provider = resolveProvider();
  const metaChecklist = META_ENV.map((key) => ({
    key,
    set: Boolean(process.env[key]),
  }));
  const wahaConfigured = Boolean(process.env.WAHA_API_URL);

  const notes =
    provider === "meta"
      ? ["Meta env lengkap — siap webhook Coexistence."]
      : provider === "waha"
        ? ["WAHA_API_URL terdeteksi — mode lab."]
        : [
            "Mode mock — belum ada provider chat live.",
            "Set WAHA_API_URL untuk lab, atau 5 env Meta untuk production.",
          ];

  return (
    <div>
      <SettingsBack />
      <PageHeader
        title="WhatsApp Sync"
        description="Status dari environment — bukan data palsu."
      />

      <div className="mb-8 border border-[var(--line)] bg-white px-5 py-5">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
          Provider aktif
        </p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">
          {provider}
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          WAHA: {wahaConfigured ? "configured" : "belum"} · Last event:{" "}
          {emptyData(null)}
        </p>
        <ul className="mt-4 space-y-1.5 text-sm text-[var(--ink-soft)]">
          {notes.map((n) => (
            <li key={n}>· {n}</li>
          ))}
        </ul>
      </div>

      <h2 className="mb-3 text-lg font-medium text-[var(--ink)]">
        Checklist Meta
      </h2>
      <ul className="border border-[var(--line)] bg-white">
        {metaChecklist.map((item) => (
          <li
            key={item.key}
            className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3 last:border-0"
          >
            <code className="font-[family-name:var(--font-mono)] text-[13px] text-[var(--ink)]">
              {item.key}
            </code>
            <span className="text-xs text-[var(--muted)]">
              {item.set ? "set" : "missing"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
