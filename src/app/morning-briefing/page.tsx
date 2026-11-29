import { redirect } from "next/navigation";

/** Morning Briefing = ritual Dashboard / notifikasi pagi — bukan item sidebar. */
export default function MorningBriefingRedirectPage() {
  redirect("/");
}
