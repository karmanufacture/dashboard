import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SettingsBack() {
  return (
    <p className="mb-4">
      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
      >
        <ArrowLeft className="size-3.5" />
        Settings
      </Link>
    </p>
  );
}
