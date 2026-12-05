import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { buildSingaporeGeminiTtsPrompt, toSingaporePhoneticScript } from "@/lib/sgPronunciation";

const TTS_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-lite-tts";

// In-memory LRU cache so repeated orders play instantaneously (0ms) and save credits
const audioCache = new Map<string, { base64: string; mimeType: string }>();
const MAX_CACHE_ENTRIES = 80;

export async function POST(request: NextRequest) {
  try {
    const { text, persona = "order" } = (await request.json()) as {
      text?: string;
      persona?: "order" | "uncle";
    };

    const trimmed = (text || "").trim();
    if (!trimmed) {
      return NextResponse.json({ error: "Missing text for speech." }, { status: 400 });
    }

    const cacheKey = `${persona}::${trimmed.toLowerCase()}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        cached: true,
        phoneticScript: toSingaporePhoneticScript(trimmed),
        audioBase64: cached.base64,
        mimeType: cached.mimeType,
      });
    }

    const ai = getGeminiClient();
    const prompt = buildSingaporeGeminiTtsPrompt(trimmed, persona);

    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: prompt,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              // Puck = brisk, warm, expressive voice ideal for Singaporean cadence
              voiceName: persona === "uncle" ? "Charon" : "Puck",
            },
          },
        },
      },
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inlineData?.data) {
      throw new Error("No audio returned from Gemini TTS.");
    }

    const mimeType = inlineData.mimeType || "audio/wav";
    if (audioCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = audioCache.keys().next().value;
      if (oldestKey) audioCache.delete(oldestKey);
    }
    audioCache.set(cacheKey, { base64: inlineData.data, mimeType });

    return NextResponse.json({
      cached: false,
      model: TTS_MODEL,
      phoneticScript: toSingaporePhoneticScript(trimmed),
      audioBase64: inlineData.data,
      mimeType,
    });
  } catch (error) {
    console.error("[/api/tts] error:", error);
    const message = error instanceof Error ? error.message : "Singapore TTS failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
