import { PageHeader } from "@/components/page-header";

export function StubPage({
  title,
  description,
  later,
}: {
  title: string;
  description: string;
  later: string;
}) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="max-w-xl border border-dashed border-[var(--line-strong)] bg-white px-5 py-6">
        <p className="text-sm font-medium text-[var(--ink)]">Belum dibangun</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{later}</p>
      </div>
    </div>
  );
}
