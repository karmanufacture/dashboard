export type Role = "owner" | "supervisor" | "sales_admin";

export type ConversationCategory = "new" | "existing" | "complain";

export type ConversationSubType =
  | "tanya_tanya"
  | "mau_pesan"
  | "pembayaran"
  | "invoice"
  | "after_sales"
  | "repeat_order"
  | "maintenance"
  | "complain";

export type Priority = "normal" | "high" | "urgent";

export type WaProvider = "mock" | "waha" | "meta";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
  backupOf?: string;
};

export type Conversation = {
  id: string;
  customerName: string;
  customerPhone: string;
  assigneeId: string;
  category: ConversationCategory;
  subType: ConversationSubType;
  priority: Priority;
  hasOrdered: boolean;
  lastMessage: string;
  lastMessageAt: string;
  unrepliedMinutes: number;
  waitingSince: string;
};

export type FollowUp = {
  id: string;
  conversationId: string;
  assigneeId: string;
  title: string;
  dueAt: string;
  done: boolean;
};

export type BusinessHoursDay = {
  day: "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
  label: string;
  open: string | null;
  close: string | null;
  note?: string;
};

export type Holiday = {
  date: string;
  name: string;
};

export type SlaTier = {
  priority: Priority;
  l2Minutes: number;
  l3Minutes: number;
  l4Minutes: number;
};

export type WaSyncStatus = {
  provider: WaProvider;
  configured: boolean;
  lastEventAt: string | null;
  notes: string[];
};
