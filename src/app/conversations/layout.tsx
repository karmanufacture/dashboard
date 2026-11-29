import { PageHeader } from "@/components/page-header";
import { ConversationsTabs } from "@/components/conversations-tabs";

export default function ConversationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <PageHeader
        title="Conversations"
        description="Inbox chat + follow-ups. Escalations, quotations, dan customer detail menyusul di dalam thread."
      />
      <ConversationsTabs />
      {children}
    </div>
  );
}
