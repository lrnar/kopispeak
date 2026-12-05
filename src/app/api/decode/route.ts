import { NextRequest, NextResponse } from "next/server";
import {
  decodeCafeTextWithGemini,
  decodeSignboardWithGemini,
  DEFAULT_GEMINI_MODEL,
} from "@/lib/gemini";
import {
  parseAndValidateKopiString,
  validateKopiSpec,
  type ValidatedKopiOrder,
} from "@/lib/kopiGrammar";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, imageBase64, imageMimeType } = body as {
      text?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    // Flow 1B: Kopitiam Signboard Vision Decode
    if (imageBase64 && imageMimeType) {
      const visionResult = await decodeSignboardWithGemini(imageBase64, imageMimeType);
      const validatedItems = visionResult.items.map((item) => ({
        menuName: item.menuName,
        price: item.price || "",
        shortNote: item.shortNote,
        validated: validateKopiSpec(item.spec),
      }));

      return NextResponse.json({
        mode: "signboard",
        model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        stallName: visionResult.stallName,
        signboardSummary: visionResult.signboardSummary,
        items: validatedItems,
      });
    }

    // Flow 1A: Plain Café Text Decode
    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "Please enter a drink order or upload a signboard photo." },
        { status: 400 }
      );
    }

    const trimmed = text.trim();

    // Check if the user directly typed a contradictory kopitiam order (e.g. "Kopi O C")
    const directCheck = parseAndValidateKopiString(trimmed);

    const geminiResult = await decodeCafeTextWithGemini(trimmed);
    const validated: ValidatedKopiOrder = validateKopiSpec(geminiResult.spec);

    // If the user's raw input had an explicit kopitiam conflict, surface it alongside the fixed order
    const inputConflicts = directCheck.conflicts;

    return NextResponse.json({
      mode: "text",
      model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      originalInput: trimmed,
      cafeBridgeNote: geminiResult.cafeBridgeNote,
      uncleGreeting: geminiResult.uncleGreeting,
      validated,
      inputConflicts,
    });
  } catch (error) {
    console.error("[/api/decode] error:", error);
    const message = error instanceof Error ? error.message : "Failed to decode order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
