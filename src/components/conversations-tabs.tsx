"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/conversations", label: "Inbox", exact: true },
  { href: "/conversations/follow-ups", label: "Follow-ups", exact: false },
] as const;

export function ConversationsTabs() {
  const pathname = usePathname();

  return (
    <div
      className="mb-6 flex gap-1 border-b border-[var(--line)]"
      role="tablist"
      aria-label="Conversations"
    >
      {TABS.map((tab) => {
        const active = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={active}
            className={[
              "-mb-px border-b-2 px-3 py-2 text-sm transition-colors",
              active
                ? "border-[var(--ink)] font-medium text-[var(--ink)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--ink-soft)]",
            ].join(" ")}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
