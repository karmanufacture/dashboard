import { NextResponse } from "next/server";
import { z } from "zod";
import { classifyConversationMessage } from "@/lib/llm/gemini";

const bodySchema = z.object({
  body: z.string().min(1),
  hasOrdered: z.boolean().default(false),
  customerName: z.string().optional(),
});

export async function POST(req: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not configured" },
      { status: 503 },
    );
  }

  try {
    const json = await req.json();
    const input = bodySchema.parse(json);
    const result = await classifyConversationMessage(input);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "classify failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
