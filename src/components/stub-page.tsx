import { PageHeader } from "@/components/page-header";

export function StubPage({
  title,
  description,
  nextSlice,
}: {
  title: string;
  description: string;
  nextSlice: string;
}) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="max-w-xl border border-dashed border-[var(--line-strong)] bg-white px-5 py-6">
        <p className="text-sm font-medium text-[var(--ink)]">Belum dibangun</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
          Halaman ini ada di navigasi agar struktur Spec v2 lengkap. Detail
          fungsional menyusul di <span className="text-[var(--ink)]">{nextSlice}</span>.
        </p>
      </div>
    </div>
  );
}
