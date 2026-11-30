import { PageHeader } from "@/components/page-header";
import { ConversationsTabs } from "@/components/conversations-tabs";

export default function ConversationsInboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <PageHeader
        title="Conversations"
        description="Inbox chat yang belum dibalas. Buka satu chat untuk lihat thread dan koreksi kategori."
      />
      <ConversationsTabs />
      {children}
    </div>
  );
}
