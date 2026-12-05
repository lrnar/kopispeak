import { GoogleGenAI, Type } from "@google/genai";
import type { KopiOrderSpec } from "./kopiGrammar";

export type UncleDifficulty = "heartland_auntie" | "cbd_rush_uncle" | "tiong_bahru_veteran";

export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add it to .env.local (or Cloud Run environment variables)."
    );
  }
  return new GoogleGenAI({ apiKey });
}

const ORDER_SPEC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    base: {
      type: Type.STRING,
      enum: ["kopi", "teh", "yuan_yang", "milo"],
    },
    milk: {
      type: Type.STRING,
      enum: ["condensed", "evaporated", "none"],
    },
    sweetness: {
      type: Type.STRING,
      enum: ["kosong", "siew_dai", "normal", "gah_dai"],
    },
    strength: {
      type: Type.STRING,
      enum: ["po", "normal", "gao", "di_lo"],
    },
    temperature: {
      type: Type.STRING,
      enum: ["hot", "peng", "pua_sio"],
    },
    serving: {
      type: Type.STRING,
      enum: ["here", "dabao"],
    },
  },
  required: ["base", "milk", "sweetness", "strength", "temperature", "serving"],
};

export interface DecodedTextResult {
  spec: KopiOrderSpec;
  cafeBridgeNote: string;
  uncleGreeting: string;
}

export async function decodeCafeTextWithGemini(userText: string): Promise<DecodedTextResult> {
  const ai = getGeminiClient();
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are KopiSpeak, a warm, cheeky Singaporean kopitiam translator.
Convert the user's plain English or café-style drink request into the closest authentic Singapore kopitiam order spec.

Rules:
- "oat latte", "flat white", "cappuccino", "milk coffee less sweet" -> base: "kopi", milk: "evaporated" (Kopi C is the closest unsweetened-milk swap to café milk/oat milk).
- "americano", "long black", "black coffee" -> base: "kopi", milk: "none", sweetness: "kosong" (unless they ask for sugar).
- "espresso" or "double shot" -> strength: "di_lo" or "gao".
- "takeaway", "to go", "dabao" -> serving: "dabao".
- "iced", "cold" -> temperature: "peng".
- "less sweet" -> sweetness: "siew_dai"; "no sugar" -> "kosong"; "extra sweet" -> "gah_dai".
- Never output condensed milk + kosong for kopi/teh/yuan_yang unless user explicitly forced it; use evaporated ("C") or none ("O") for zero sugar.
- Keep cafeBridgeNote short (1-2 warm Singlish sentences explaining the café-to-kopitiam translation, e.g. mentioning Carnation evaporated milk for oat milk).
- Keep uncleGreeting a punchy 1-sentence Singlish approval or tip.

User request: "${userText}"`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          spec: ORDER_SPEC_SCHEMA,
          cafeBridgeNote: { type: Type.STRING },
          uncleGreeting: { type: Type.STRING },
        },
        required: ["spec", "cafeBridgeNote", "uncleGreeting"],
      },
      temperature: 0.3,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini Decode.");
  }
  return JSON.parse(text) as DecodedTextResult;
}

export interface SignboardItemRaw {
  menuName: string;
  price?: string;
  shortNote: string;
  spec: KopiOrderSpec;
}

export interface DecodedSignboardResult {
  stallName: string;
  signboardSummary: string;
  items: SignboardItemRaw[];
}

export async function decodeSignboardWithGemini(
  base64Data: string,
  mimeType: string
): Promise<DecodedSignboardResult> {
  const ai = getGeminiClient();
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
          {
            text: `You are KopiSpeak, a Singaporean kopitiam signboard reader.
Inspect this photo of a kopitiam drink stall signboard or menu.
Extract up to 6 classic kopitiam drinks visible (e.g., Kopi, Kopi O, Kopi C, Teh, Teh Peng, Yuan Yang, Milo).
If the photo is not a clear kopitiam signboard, still infer the closest visible coffee/tea drinks or return 3 classic Singapore kopitiam staples with a friendly note in signboardSummary.
For each item, provide the exact menuName, price if visible (e.g. "$1.50" or ""), a 1-line shortNote explaining what's inside, and the structured KopiOrderSpec.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          stallName: { type: Type.STRING },
          signboardSummary: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                menuName: { type: Type.STRING },
                price: { type: Type.STRING },
                shortNote: { type: Type.STRING },
                spec: ORDER_SPEC_SCHEMA,
              },
              required: ["menuName", "shortNote", "spec"],
            },
          },
        },
        required: ["stallName", "signboardSummary", "items"],
      },
      temperature: 0.2,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini Vision.");
  }
  return JSON.parse(text) as DecodedSignboardResult;
}

export interface UncleAudioEvaluationRaw {
  heardTranscript: string;
  clarityScore: number;
  phrasingScore: number;
  confidenceScore: number;
  hesitationDetected: boolean;
  mood: "happy" | "amused" | "shocked" | "impatient";
  uncleReply: string;
  actionableTip: string;
  detectedConflictNote: string;
}

const PERSONA_PROMPTS: Record<UncleDifficulty, string> = {
  heartland_auntie: `Persona: Heartland Auntie (☀️ Patient, warm, motherly HDB coffeeshop auntie).
Style: Encouraging, gentle Singlish ("girl/boy", "steady lah", "don't shy, try again ah"). Forgiving of slight hesitation.`,
  cbd_rush_uncle: `Persona: CBD Rush Uncle (💼 Raffles Place / Lau Pa Sat 8:30am peak hour).
Style: Fast, snappy, 5 office workers behind the user ("Faster ah!", "Next! Ok can!", "Aiyoh, queue so long already!"). Still warm and playful, never mean.`,
  tiong_bahru_veteran: `Persona: Tiong Bahru Veteran (🔥 Old-school 40-year kopi master).
Style: Cheeky, razor-sharp ear for exact kopitiam lingo, playful curveballs ("Eh, confirm Peng or hot? Don't anyhow order lah!", "Wah, power! Like local already!").`,
};

export async function evaluateUncleAudioWithGemini(params: {
  audioBase64?: string;
  mimeType?: string;
  simulatedSpeech?: string;
  difficulty: UncleDifficulty;
  targetOrder?: string;
}): Promise<UncleAudioEvaluationRaw> {
  const ai = getGeminiClient();
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  const personaGuide = PERSONA_PROMPTS[params.difficulty];
  const targetContext = params.targetOrder
    ? `Target order the user is trying to practice: "${params.targetOrder}".`
    : `No fixed target order — evaluate whatever Singapore kopitiam drink order the user speaks.`;

  const instructionText = `You are a Singaporean Kopitiam Uncle/Auntie evaluating a customer ordering a drink aloud.
${personaGuide}
${targetContext}

Listen closely to the audio (or text if simulated):
1. Transcribe EXACTLY what the customer said in heardTranscript (preserve contradictions like "Kopi O with milk" or hesitations like "uh...").
2. Score 0-100 on:
   - clarityScore: pronunciation clarity of Malay/Hokkien/Cantonese kopi terms (Kopi, Teh, C, O, Siew Dai, Kosong, Gao, Peng, Dabao).
   - phrasingScore: authentic kopitiam order structure & whether there are any impossible contradictions (e.g., "Kopi O with milk", "Kopi O C", "Kosong Gah Dai", "Gao Po"). If there is a contradiction, phrasingScore MUST be <= 45.
   - confidenceScore: pace, decisiveness, absence of hesitation/um/uh.
3. Set hesitationDetected = true if they pause, stutter, sound unsure, or ask it like a timid question.
4. Choose mood: "happy" (great order >= 80), "amused" (small slip or cute accent), "shocked" (impossible combo like Kopi O with milk!), or "impatient" (too hesitant during CBD rush).
5. Write uncleReply: 1-2 punchy, funny, authentic Singlish sentences Uncle speaks right back to the customer.
6. Write actionableTip: 1 crisp, practical tip to level up their next try.
7. Write detectedConflictNote: short description of any order contradiction heard, or "" if none.`;

  const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

  if (params.audioBase64 && params.mimeType) {
    parts.push({
      inlineData: {
        data: params.audioBase64,
        mimeType: params.mimeType,
      },
    });
    parts.push({ text: instructionText });
  } else {
    parts.push({
      text: `${instructionText}\n\nCustomer spoke (text simulation): "${params.simulatedSpeech || "Kopi C Siew Dai Peng, dabao"}"`,
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          heardTranscript: { type: Type.STRING },
          clarityScore: { type: Type.INTEGER },
          phrasingScore: { type: Type.INTEGER },
          confidenceScore: { type: Type.INTEGER },
          hesitationDetected: { type: Type.BOOLEAN },
          mood: {
            type: Type.STRING,
            enum: ["happy", "amused", "shocked", "impatient"],
          },
          uncleReply: { type: Type.STRING },
          actionableTip: { type: Type.STRING },
          detectedConflictNote: { type: Type.STRING },
        },
        required: [
          "heardTranscript",
          "clarityScore",
          "phrasingScore",
          "confidenceScore",
          "hesitationDetected",
          "mood",
          "uncleReply",
          "actionableTip",
          "detectedConflictNote",
        ],
      },
      temperature: 0.4,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini Audio evaluation.");
  }
  return JSON.parse(text) as UncleAudioEvaluationRaw;
}
