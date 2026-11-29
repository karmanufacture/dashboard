import Link from "next/link";
import { Building2, Moon, Wifi } from "lucide-react";
import { PageHeader } from "@/components/page-header";

const SETTINGS = [
  {
    href: "/whatsapp-sync",
    title: "WhatsApp Sync",
    body: "Provider mock / WAHA / Meta dan checklist kredensial.",
    icon: Wifi,
  },
  {
    href: "/business-hours",
    title: "Jam bisnis",
    body: "Jam kerja WITA, hari libur, dan tabel SLA eskalasi.",
    icon: Moon,
  },
  {
    href: "/team",
    title: "Team",
    body: "Owner, supervisor, sales admin dan backup.",
    icon: Building2,
  },
] as const;

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        title="Settings"
        description="Konfigurasi admin — bukan kerjaan harian sales."
      />

      <ul className="grid gap-3 md:grid-cols-3">
        {SETTINGS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className="block h-full border border-[var(--line)] bg-white px-4 py-5 transition-colors hover:border-[var(--ink)]"
              >
                <Icon className="size-5 text-[var(--ink-soft)]" />
                <p className="mt-3 font-medium text-[var(--ink)]">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  {item.body}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
