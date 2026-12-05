import { NextRequest, NextResponse } from "next/server";
import { suggestSingaporeFoodsWithGemini } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const { query } = (await request.json()) as { query?: string };
    const trimmed = (query || "").trim();
    if (trimmed.length < 2) {
      return NextResponse.json({ suggestions: [] });
    }

    const suggestions = await suggestSingaporeFoodsWithGemini(trimmed);
    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("[/api/suggest] error:", error);
    return NextResponse.json({ suggestions: [] });
  }
}
