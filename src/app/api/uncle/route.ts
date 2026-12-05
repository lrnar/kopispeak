import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_GEMINI_MODEL,
  evaluateUncleAudioWithGemini,
  type UncleDifficulty,
} from "@/lib/gemini";
import { parseAndValidateKopiString } from "@/lib/kopiGrammar";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let audioBase64: string | undefined;
    let mimeType: string | undefined;
    let simulatedSpeech: string | undefined;
    let difficulty: UncleDifficulty = "cbd_rush_uncle";
    let targetOrder: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const audioFile = formData.get("audio") as File | null;
      const diffField = formData.get("difficulty") as string | null;
      const targetField = formData.get("targetOrder") as string | null;
      const simField = formData.get("simulatedSpeech") as string | null;

      if (
        diffField === "heartland_auntie" ||
        diffField === "cbd_rush_uncle" ||
        diffField === "tiong_bahru_veteran"
      ) {
        difficulty = diffField;
      }
      if (targetField) targetOrder = targetField;
      if (simField) simulatedSpeech = simField;

      if (audioFile) {
        const arrayBuffer = await audioFile.arrayBuffer();
        audioBase64 = Buffer.from(arrayBuffer).toString("base64");
        mimeType = (audioFile.type || "audio/webm").split(";")[0];
      }
    } else {
      const body = await request.json();
      audioBase64 = body.audioBase64;
      mimeType = body.mimeType ? String(body.mimeType).split(";")[0] : undefined;
      simulatedSpeech = body.simulatedSpeech;
      if (
        body.difficulty === "heartland_auntie" ||
        body.difficulty === "cbd_rush_uncle" ||
        body.difficulty === "tiong_bahru_veteran"
      ) {
        difficulty = body.difficulty;
      }
      targetOrder = body.targetOrder;
    }

    if (!audioBase64 && !simulatedSpeech) {
      return NextResponse.json(
        { error: "No audio recording received. Tap the mic and speak your order!" },
        { status: 400 }
      );
    }

    const aiEval = await evaluateUncleAudioWithGemini({
      audioBase64,
      mimeType,
      simulatedSpeech,
      difficulty,
      targetOrder,
    });

    if (aiEval.itemKind === "kopi_drink") {
      const grammarCheck = parseAndValidateKopiString(aiEval.heardTranscript);
      const hasConflict = !grammarCheck.isValid || Boolean(aiEval.detectedConflictNote);
      const phrasingScore = hasConflict
        ? Math.min(aiEval.phrasingScore, 40)
        : aiEval.phrasingScore;
      const overallScore = Math.round(
        (aiEval.clarityScore + phrasingScore + aiEval.confidenceScore) / 3
      );
      const primaryConflict = grammarCheck.conflicts[0] || null;

      return NextResponse.json({
        model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        usedRawAudio: Boolean(audioBase64),
        itemKind: "kopi_drink",
        heardTranscript: aiEval.heardTranscript,
        scores: {
          clarity: aiEval.clarityScore,
          phrasing: phrasingScore,
          confidence: aiEval.confidenceScore,
          overall: overallScore,
        },
        isValid: !hasConflict,
        conflictNote: primaryConflict?.uncleQuip || aiEval.detectedConflictNote || "",
        uncleReply:
          hasConflict && primaryConflict && !aiEval.detectedConflictNote
            ? primaryConflict.uncleQuip
            : aiEval.uncleReply,
        grammarCheck,
      });
    }

    // Universal Singaporean Hawker Food spoken order
    const hasFoodConflict = Boolean(aiEval.detectedConflictNote);
    const phrasingScore = hasFoodConflict
      ? Math.min(aiEval.phrasingScore, 42)
      : aiEval.phrasingScore;
    const overallScore = Math.round(
      (aiEval.clarityScore + phrasingScore + aiEval.confidenceScore) / 3
    );

    return NextResponse.json({
      model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      usedRawAudio: Boolean(audioBase64),
      itemKind: "hawker_food",
      heardTranscript: aiEval.heardTranscript,
      scores: {
        clarity: aiEval.clarityScore,
        phrasing: phrasingScore,
        confidence: aiEval.confidenceScore,
        overall: overallScore,
      },
      isValid: !hasFoodConflict,
      conflictNote: aiEval.detectedConflictNote || "",
      uncleReply: aiEval.uncleReply,
      foodSpec: aiEval.foodSpec,
    });
  } catch (error) {
    console.error("[/api/uncle] error:", error);
    const message = error instanceof Error ? error.message : "Uncle couldn't hear you clearly.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
