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
        { error: "No audio recording received. Hold the mic button and speak your order!" },
        { status: 400 }
      );
    }

    // 1. Send raw audio directly to Gemini Audio for multimodal understanding
    const aiEval = await evaluateUncleAudioWithGemini({
      audioBase64,
      mimeType,
      simulatedSpeech,
      difficulty,
      targetOrder,
    });

    // 2. Deterministic cross-check against kopiGrammar.ts
    const grammarCheck = parseAndValidateKopiString(aiEval.heardTranscript);

    // Guarantee deterministic enforcement if kopiGrammar catches an impossible combo
    const hasConflict = !grammarCheck.isValid;
    const phrasingScore = hasConflict
      ? Math.min(aiEval.phrasingScore, 40)
      : aiEval.phrasingScore;
    const overallScore = Math.round(
      (aiEval.clarityScore + phrasingScore + aiEval.confidenceScore) / 3
    );

    const primaryConflict = grammarCheck.conflicts[0] || null;
    const finalMood = hasConflict ? "shocked" : aiEval.mood;
    const finalUncleReply =
      hasConflict && primaryConflict && !aiEval.detectedConflictNote
        ? primaryConflict.uncleQuip
        : aiEval.uncleReply;

    return NextResponse.json({
      model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      usedRawAudio: Boolean(audioBase64),
      difficulty,
      heardTranscript: aiEval.heardTranscript,
      scores: {
        clarity: aiEval.clarityScore,
        phrasing: phrasingScore,
        confidence: aiEval.confidenceScore,
        overall: overallScore,
      },
      hesitationDetected: aiEval.hesitationDetected,
      mood: finalMood,
      uncleReply: finalUncleReply,
      actionableTip:
        hasConflict && primaryConflict?.suggestedFix
          ? `Try ordering "${primaryConflict.suggestedFix}" instead! ${aiEval.actionableTip}`
          : aiEval.actionableTip,
      grammarCheck,
    });
  } catch (error) {
    console.error("[/api/uncle] error:", error);
    const message = error instanceof Error ? error.message : "Uncle couldn't hear you clearly.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
