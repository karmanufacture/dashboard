import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { resolveFallbackOrder } from "@/lib/llm/models";
import { isCloudinaryConfigured } from "@/lib/storage/cloudinary";

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: {
      provider: "neon",
      configured: isDatabaseConfigured(),
    },
    storage: {
      provider: "cloudinary",
      configured: isCloudinaryConfigured(),
    },
    llm: {
      provider: "gemini",
      apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
      fallbackOrder: resolveFallbackOrder(),
    },
  });
}
