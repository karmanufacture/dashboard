"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { NAV_GROUPS, isNavActive } from "@/lib/nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[var(--surface)] text-[var(--ink)]">
      <div className="flex min-h-dvh">
        <aside
          className={[
            "fixed inset-y-0 left-0 z-40 flex w-[15.5rem] flex-col border-r border-[var(--line)] bg-white transition-transform duration-200 md:static md:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
        >
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-5">
            <Link href="/" className="group" onClick={() => setOpen(false)}>
              <p className="font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--ink)]">
                KARMA
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                Sales AI
              </p>
            </Link>
            <button
              type="button"
              className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--surface)] md:hidden"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            {NAV_GROUPS.map((group, gi) => (
              <div key={group.id} className={gi > 0 ? "mt-5" : undefined}>
                {group.label ? (
                  <p className="mb-1.5 px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--muted)]">
                    {group.label}
                  </p>
                ) : null}
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isNavActive(item, pathname);
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={[
                            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] transition-colors",
                            active
                              ? "bg-[var(--ink)] text-white"
                              : "text-[var(--ink-soft)] hover:bg-[var(--surface)]",
                          ].join(" ")}
                        >
                          <Icon className="size-4 shrink-0 opacity-80" />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="border-t border-[var(--line)] px-5 py-4">
            <p className="text-[11px] leading-relaxed text-[var(--muted)]">
              Bali · Asia/Makassar
            </p>
          </div>
        </aside>

        {open ? (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-black/20 md:hidden"
            aria-label="Tutup overlay"
            onClick={() => setOpen(false)}
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[var(--line)] bg-white/90 px-4 py-3 backdrop-blur md:px-8">
            <button
              type="button"
              className="rounded-md p-1.5 text-[var(--ink)] hover:bg-[var(--surface)] md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Buka menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-[var(--muted)]">
                Jewelry manufacturer · B2B casting
              </p>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
