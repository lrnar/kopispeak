import { NextRequest, NextResponse } from "next/server";
import {
  decodeUniversalImageWithGemini,
  decodeUniversalSingaporeOrder,
  resolveGeminiModel,
} from "@/lib/gemini";
import {
  parseAndValidateKopiString,
  validateKopiSpec,
} from "@/lib/kopiGrammar";

const FALLBACK_KOPI = {
  base: "kopi" as const,
  milk: "evaporated" as const,
  sweetness: "siew_dai" as const,
  strength: "normal" as const,
  temperature: "peng" as const,
  serving: "dabao" as const,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, imageBase64, imageMimeType } = body as {
      text?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    // Flow B: Universal Hawker Signboard OR Food Photo Vision
    if (imageBase64 && imageMimeType) {
      const visionResult = await decodeUniversalImageWithGemini(imageBase64, imageMimeType);
      const items = visionResult.items.map((item) => {
        if (item.itemKind === "kopi_drink") {
          return {
            menuName: item.menuName,
            price: item.price || "",
            itemKind: "kopi_drink" as const,
            validated: validateKopiSpec(item.kopiSpec || FALLBACK_KOPI),
          };
        }
        return {
          menuName: item.menuName,
          price: item.price || "",
          itemKind: "hawker_food" as const,
          foodSpec: item.foodSpec,
        };
      });

      return NextResponse.json({
        mode: "signboard",
        model: resolveGeminiModel(),
        stallName: visionResult.stallName,
        items,
      });
    }

    // Flow A: Universal Text / Dictation Identification (ANY Singaporean food or drink)
    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "Please enter any Singaporean food or drink." },
        { status: 400 }
      );
    }

    const trimmed = text.trim();
    const aiResult = await decodeUniversalSingaporeOrder(trimmed);

    if (aiResult.itemKind === "kopi_drink") {
      const directCheck = parseAndValidateKopiString(trimmed);
      const realInputConflicts = directCheck.conflicts.filter(
        (c) => c.code !== "INAUDIBLE_OR_EMPTY"
      );
      const validated = validateKopiSpec(aiResult.kopiSpec || FALLBACK_KOPI);
      const lower = trimmed.toLowerCase();
      let substitutionNote = "";
      if (/\b(oat|soy|almond)\b/.test(lower) && validated.spec.milk === "evaporated") {
        substitutionNote = "Kopitiams don't carry plant milk — swapped with silky Carnation evaporated milk (C).";
      } else if (/\b(latte|flat white|cappuccino)\b/.test(lower) && validated.spec.milk === "evaporated") {
        substitutionNote = "Translated café milk espresso to Nanyang sock-brewed Kopi C (evaporated milk).";
      }
      return NextResponse.json({
        mode: "text",
        model: resolveGeminiModel(),
        itemKind: "kopi_drink",
        correctedFrom: aiResult.correctedFrom || "",
        matchedDishTitle: aiResult.matchedDishTitle,
        substitutionNote,
        validated,
        inputConflicts: realInputConflicts,
      });
    }

    // Universal Singaporean Food / Specialty Item
    return NextResponse.json({
      mode: "text",
      model: resolveGeminiModel(),
      itemKind: "hawker_food",
      correctedFrom: aiResult.correctedFrom || "",
      matchedDishTitle: aiResult.matchedDishTitle,
      foodSpec: aiResult.foodSpec,
      inputConflicts: [],
    });
  } catch (error) {
    console.error("[/api/decode] error:", error);
    const message = error instanceof Error ? error.message : "Failed to identify food or drink.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
