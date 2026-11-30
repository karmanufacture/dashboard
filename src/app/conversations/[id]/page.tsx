import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { updateConversation } from "@/app/conversations/actions";
import { getConversation } from "@/lib/conversations/queries";
import { listSalesAdmins } from "@/lib/team/queries";
import { categoryLabel, formatWitaTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const SUBTYPES = [
  { id: "tanya_tanya", label: "Tanya-tanya" },
  { id: "mau_pesan", label: "Mau pesan" },
  { id: "pembayaran", label: "Pembayaran" },
  { id: "invoice", label: "Invoice" },
  { id: "after_sales", label: "After sales" },
  { id: "repeat_order", label: "Repeat order" },
  { id: "maintenance", label: "Maintenance" },
  { id: "complain", label: "Complain" },
] as const;

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [data, sales] = await Promise.all([
    getConversation(id),
    listSalesAdmins(),
  ]);

  if (data.source === "neon" && !data.conversation) notFound();
  const conversation = data.conversation;
  if (!conversation) {
    return (
      <p className="text-sm text-[var(--muted)]">
        belum ada data{data.error ? ` — ${data.error}` : ""}
      </p>
    );
  }

  return (
    <div>
      <p className="mb-4">
        <Link
          href="/conversations"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="size-3.5" />
          Conversations
        </Link>
      </p>

      <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--ink)]">
        {conversation.customerName}
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {conversation.customerPhone} · {categoryLabel(conversation.category)} ·{" "}
        {conversation.hasOrdered ? "pernah order" : "belum order"} ·{" "}
        {conversation.assigneeName ?? "belum di-assign"}
      </p>

      <section className="mt-8 border border-[var(--line)] bg-white">
        <h2 className="border-b border-[var(--line)] px-4 py-3 text-sm font-medium">
          Thread
        </h2>
        {data.messages.length === 0 ? (
          <p className="px-4 py-8 text-sm text-[var(--muted)]">belum ada data</p>
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {data.messages.map((message) => (
              <li key={message.id} className="px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
                  {message.direction === "out" ? "Sales" : "Customer"} ·{" "}
                  {formatWitaTime(message.createdAt.toISOString())}
                </p>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  {message.body ?? "belum ada data"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form action={updateConversation} className="mt-6 max-w-lg border border-[var(--line)] bg-white px-4 py-4">
        <h2 className="text-sm font-medium text-[var(--ink)]">Koreksi manual</h2>
        <p className="mt-1 text-xs text-[var(--muted)]">
          AI mengisi kategori. Sales boleh mengubahnya. Existing dipakai bila customer sudah pernah memesan.
        </p>
        <input type="hidden" name="id" value={conversation.id} />

        <label className="mt-4 block text-xs text-[var(--muted)]">
          Kategori
          <select
            name="category"
            defaultValue={conversation.category}
            className="mt-1 w-full border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="new">Customer baru</option>
            <option value="existing">Existing</option>
            <option value="complain">Complain</option>
          </select>
        </label>

        <label className="mt-3 block text-xs text-[var(--muted)]">
          Sub-tipe
          <select
            name="subType"
            defaultValue={conversation.subType ?? ""}
            className="mt-1 w-full border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="">—</option>
            {SUBTYPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-3 block text-xs text-[var(--muted)]">
          Prioritas
          <select
            name="priority"
            defaultValue={conversation.priority}
            className="mt-1 w-full border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </label>

        <label className="mt-3 block text-xs text-[var(--muted)]">
          Assignee
          <select
            name="assigneeId"
            defaultValue={conversation.assigneeId ?? ""}
            className="mt-1 w-full border border-[var(--line)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
          >
            <option value="">Belum di-assign</option>
            {sales.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-4 flex items-center gap-2 text-sm text-[var(--ink-soft)]">
          <input
            type="checkbox"
            name="hasOrdered"
            defaultChecked={conversation.hasOrdered}
          />
          Sudah pernah memesan
        </label>

        <button
          type="submit"
          className="mt-4 bg-[var(--ink)] px-3 py-2 text-sm text-white"
        >
          Simpan koreksi
        </button>
      </form>
    </div>
  );
}
