import { NextRequest, NextResponse } from "next/server";
import { resolveGeminiModel, transcribeVoiceMessageWithGemini } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;
    if (!audioFile) {
      return NextResponse.json({ error: "No voice recording received." }, { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audioBase64 = Buffer.from(arrayBuffer).toString("base64");
    const mimeType = (audioFile.type || "audio/webm").split(";")[0];

    const transcript = await transcribeVoiceMessageWithGemini(audioBase64, mimeType);
    return NextResponse.json({
      model: resolveGeminiModel(),
      transcript,
    });
  } catch (error) {
    console.error("[/api/transcribe] error:", error);
    const message = error instanceof Error ? error.message : "Could not transcribe voice note.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
