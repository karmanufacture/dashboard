import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  isRetryableLlmError,
  resolveFallbackOrder,
  type GeminiModelId,
} from "@/lib/llm/models";

export type LlmGenerateResult = {
  text: string;
  model: GeminiModelId;
  attempts: { model: string; ok: boolean; error?: string }[];
};

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenerativeAI(apiKey);
}

/**
 * Generate text with automatic model fallback (high RPD/RPM → next).
 */
export async function generateWithFallback(params: {
  prompt: string;
  system?: string;
  models?: string[];
}): Promise<LlmGenerateResult> {
  const client = getClient();
  const models = params.models?.length ? params.models : resolveFallbackOrder();
  const attempts: LlmGenerateResult["attempts"] = [];

  for (const model of models) {
    try {
      const generativeModel = client.getGenerativeModel({
        model,
        systemInstruction: params.system,
      });
      const result = await generativeModel.generateContent(params.prompt);
      const text = result.response.text();
      attempts.push({ model, ok: true });
      return { text, model, attempts };
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      attempts.push({ model, ok: false, error });
      if (!isRetryableLlmError(err)) {
        throw Object.assign(
          new Error(`Gemini ${model} failed (non-retryable): ${error}`),
          { attempts },
        );
      }
      // retryable → try next model
    }
  }

  const summary = attempts
    .map((a) => `${a.model}: ${a.error ?? "ok"}`)
    .join("; ");
  throw Object.assign(new Error(`All Gemini models failed. [${summary}]`), {
    attempts,
  });
}

/** Classify a WhatsApp/sales message into Spec v2 categories. */
export async function classifyConversationMessage(input: {
  body: string;
  hasOrdered: boolean;
  customerName?: string;
}) {
  const system = `You classify B2B jewelry manufacturer WhatsApp chats for KARMA (Bali).
Return ONLY compact JSON:
{"category":"new"|"existing"|"complain","subType":"tanya_tanya"|"mau_pesan"|"pembayaran"|"invoice"|"after_sales"|"repeat_order"|"maintenance"|"complain","priority":"normal"|"high"|"urgent","summary":"one sentence Indonesian"}
Rules:
- hasOrdered=true → prefer existing (unless complain).
- hasOrdered=false → new (unless clear complain).
- Complain always priority high or urgent.
- Numbers only from the message; never invent facts.`;

  const prompt = JSON.stringify({
    hasOrdered: input.hasOrdered,
    customerName: input.customerName ?? null,
    message: input.body,
  });

  const result = await generateWithFallback({ prompt, system });
  const jsonMatch = result.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`Classifier returned non-JSON from ${result.model}`);
  }
  const parsed = JSON.parse(jsonMatch[0]) as {
    category: string;
    subType: string;
    priority: string;
    summary: string;
  };
  return { ...parsed, model: result.model, attempts: result.attempts };
}
