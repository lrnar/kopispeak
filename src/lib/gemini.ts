import { GoogleGenAI, Type } from "@google/genai";
import type { KopiOrderSpec } from "./kopiGrammar";

export type UncleDifficulty = "heartland_auntie" | "cbd_rush_uncle" | "tiong_bahru_veteran";

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";

export function resolveGeminiModel(): string {
  const configured = (process.env.GEMINI_MODEL || "").trim();
  // Ensure Gemini 4 is always used so deployed Cloud Run qualifies for Best Use of Gemini 4
  if (configured.startsWith("gemini-4")) {
    return configured;
  }
  return DEFAULT_GEMINI_MODEL;
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (
    !apiKey ||
    apiKey.includes("YOUR_GEMINI_API_KEY") ||
    apiKey.includes("OUR_GEMINI_API_KEY") ||
    apiKey === "your_gemini_api_key_here"
  ) {
    throw new Error(
      "GEMINI_API_KEY is not configured yet. Open .env.local and paste a valid Gemini API key (or set GEMINI_API_KEY in Cloud Run), then refresh."
    );
  }
  return new GoogleGenAI({ apiKey });
}

const KOPI_SPEC_SCHEMA = {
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

export type HawkerVessel =
  | "rooster_bowl"
  | "hawker_plate"
  | "banana_leaf"
  | "tall_glass";

export interface HawkerModifierStep {
  label: string;        // UI slider/toggle label, e.g. "Kurang Pedas (Less)", "Mai Hiam (No Chili)", "Banjir (Extra Curry)"
  orderToken: string;   // Exact stall callout token, e.g. "Kurang Pedas", "Tambah Sambal", "Mai Hiam", "" for normal
  phoneticToken: string;
}

export interface UniversalHawkerFoodSpec {
  dishName: string;          // e.g. "Nasi Lemak", "Roti Prata", "Bak Chor Mee"
  cultureTag: string;        // e.g. "Malay", "Indian-Muslim", "Teochew / Hokkien", "Hainanese", "Peranakan"
  baseOrderCall: string;     // core hawker order name, e.g. "Nasi Lemak Ayam", "Roti Prata", "Mee Pok"
  basePhonetic: string;      // e.g. "nah-see luh-mahk ah-yahm"
  vessel: HawkerVessel;
  isHot: boolean;
  supportsSpice: boolean;
  spiceSliderTitle: string;  // e.g. "Sambal / Pedas", "Curry / Spice", "Chili (Hiam / La)"
  spiceSteps: HawkerModifierStep[]; // 4 culturally authentic steps [0=None, 1=Less, 2=Normal, 3=Extra]
  defaultSpiceIndex: number; // 0..3
  styleLabel: string;
  styleOptions: HawkerModifierStep[]; // 2 or 3 authentic options for THIS exact dish
  selectedStyleIndex: number;
  extraPortionToken: string;    // e.g. "Tambah Nasi", "Kuah Banjir", "Jia Mee", "Jia Fan"
  extraPortionPhonetic: string; // e.g. "tahm-bah nah-see"
  takeawayToken: string;        // e.g. "Bungkus" for Malay/Indian-Muslim stalls, "Dabao" for Chinese stalls
  takeawayPhonetic: string;     // e.g. "boong-koos" or "dah-bow"
  colors: {
    baseColor: string;
    sauceColor: string;
    garnishColor: string;
  };
  tokens: Array<{
    token: string;
    origin: string;
    meaning: string;
  }>;
  serving: "here" | "dabao";
}

export interface UniversalDecodeResult {
  itemKind: "kopi_drink" | "hawker_food";
  correctedFrom?: string; // populated if input had a typo or rough description (Krillion-style autocorrect)
  matchedDishTitle: string;
  kopiSpec?: KopiOrderSpec;
  foodSpec?: UniversalHawkerFoodSpec;
}

const MODIFIER_STEP_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    label: { type: Type.STRING },
    orderToken: { type: Type.STRING },
    phoneticToken: { type: Type.STRING },
  },
  required: ["label", "orderToken", "phoneticToken"],
};

const FOOD_SPEC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    dishName: { type: Type.STRING },
    cultureTag: { type: Type.STRING },
    baseOrderCall: { type: Type.STRING },
    basePhonetic: { type: Type.STRING },
    vessel: {
      type: Type.STRING,
      enum: ["rooster_bowl", "hawker_plate", "banana_leaf", "tall_glass"],
    },
    isHot: { type: Type.BOOLEAN },
    supportsSpice: { type: Type.BOOLEAN },
    spiceSliderTitle: { type: Type.STRING },
    spiceSteps: {
      type: Type.ARRAY,
      items: MODIFIER_STEP_SCHEMA,
    },
    defaultSpiceIndex: { type: Type.INTEGER },
    styleLabel: { type: Type.STRING },
    styleOptions: {
      type: Type.ARRAY,
      items: MODIFIER_STEP_SCHEMA,
    },
    selectedStyleIndex: { type: Type.INTEGER },
    extraPortionToken: { type: Type.STRING },
    extraPortionPhonetic: { type: Type.STRING },
    takeawayToken: { type: Type.STRING },
    takeawayPhonetic: { type: Type.STRING },
    colors: {
      type: Type.OBJECT,
      properties: {
        baseColor: { type: Type.STRING },
        sauceColor: { type: Type.STRING },
        garnishColor: { type: Type.STRING },
      },
      required: ["baseColor", "sauceColor", "garnishColor"],
    },
    tokens: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          token: { type: Type.STRING },
          origin: { type: Type.STRING },
          meaning: { type: Type.STRING },
        },
        required: ["token", "origin", "meaning"],
      },
    },
    serving: {
      type: Type.STRING,
      enum: ["here", "dabao"],
    },
  },
  required: [
    "dishName",
    "cultureTag",
    "baseOrderCall",
    "basePhonetic",
    "vessel",
    "isHot",
    "supportsSpice",
    "spiceSliderTitle",
    "spiceSteps",
    "defaultSpiceIndex",
    "styleLabel",
    "styleOptions",
    "selectedStyleIndex",
    "extraPortionToken",
    "extraPortionPhonetic",
    "takeawayToken",
    "takeawayPhonetic",
    "colors",
    "tokens",
    "serving",
  ],
};

export async function decodeUniversalSingaporeOrder(
  userText: string
): Promise<UniversalDecodeResult> {
  const ai = getGeminiClient();
  const model = resolveGeminiModel();

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are KopiSpeak, an expert AI on EVERY single Singaporean hawker dish, kopitiam drink, kuih, dessert, and snack (Chinese, Malay, Indian, Peranakan, Eurasian, and modern hawker stalls).
Identify what Singaporean food or drink the user typed or dictated — even if it has heavy spelling mistakes, phonetic slang, or is a plain English/café description — NEVER restrict to a fixed list!

Classification rule:
1. Set itemKind = "kopi_drink" ONLY if the user is ordering traditional Nanyang coffee, tea, yuan yang, or Milo (including café equivalents like latte, americano, flat white, milk tea). Populate kopiSpec accurately:
   - "oat latte", "flat white", "latte" -> base: "kopi", milk: "evaporated"
   - "americano", "long black" -> base: "kopi", milk: "none", sweetness: "kosong"
   - Never output condensed milk + kosong unless explicitly forced; use evaporated ("C") or none ("O") for zero sugar.

2. Set itemKind = "hawker_food" for ANY other Singaporean food, snack, dessert, or specialty drink (Chinese, Malay, Indian, Indian-Muslim/Mamak, Peranakan, Eurasian, etc.).
   CRITICAL CULTURAL LOCALISATION RULE — NEVER use Chinese phrases like "Jia La", "Siew La", "Jia Fan", or "Dabao" on Malay or Indian stalls! Match EVERY term (spiceSteps, extraPortionToken, takeawayToken, styleOptions, tokens) to the dish's authentic Singapore stall culture & language:
   - **Malay / Indonesian-Malay dishes** (Nasi Lemak, Mee Rebus, Mee Soto, Soto Ayam, Nasi Padang, Lontong, Satay, Ayam Penyet, Tahu Goreng, etc.):
     * cultureTag: "Malay"
     * spiceSliderTitle: "Sambal / Pedas"
     * spiceSteps (exact 4 items):
       [0] { label: "Tak Nak Sambal", orderToken: "Tak Nak Sambal", phoneticToken: "tahk nahk sahm-bahl" } (or "Tak Nak Pedas")
       [1] { label: "Kurang Pedas", orderToken: "Kurang Pedas", phoneticToken: "koo-rahng puh-dahs" }
       [2] { label: "Biasa", orderToken: "", phoneticToken: "" }
       [3] { label: "Tambah Sambal", orderToken: "Tambah Sambal", phoneticToken: "tahm-bah sahm-bahl" } (or "Lebih Pedas")
     * extraPortionToken: "Tambah Nasi" (or "Tambah Mee" / "Extra Sambal"), extraPortionPhonetic: "tahm-bah nah-see"
     * takeawayToken: "Bungkus", takeawayPhonetic: "boong-koos"
   - **Indian / Indian-Muslim (Mamak) dishes** (Roti Prata, Nasi Briyani, Murtabak, Mee Goreng Mamak, Thosai, Masala Dosa, Fish Head Curry, Vadai, Sup Tulang, Teh Halia, etc.):
     * cultureTag: "Indian-Muslim" or "South Indian"
     * spiceSliderTitle: "Curry / Pedas"
     * spiceSteps (exact 4 items):
       [0] { label: "No Chili", orderToken: "Tak Nak Pedas", phoneticToken: "tahk nahk puh-dahs" } (or "Plain / No Masala")
       [1] { label: "Kurang Pedas", orderToken: "Kurang Pedas", phoneticToken: "koo-rahng puh-dahs" }
       [2] { label: "Normal", orderToken: "", phoneticToken: "" }
       [3] { label: "Kuah Banjir", orderToken: "Kuah Banjir", phoneticToken: "kwah bahn-jeer" } (flooded with curry, or "Lebih Pedas" for fried dishes!)
     * extraPortionToken: "Tambah Nasi" or "Kuah Lebih" (extra curry/chutney), extraPortionPhonetic: "kwah luh-beh"
     * takeawayToken: "Bungkus", takeawayPhonetic: "boong-koos"
   - **Hokkien / Teochew hawker dishes** (Bak Chor Mee, Char Kway Teow, Hokkien Mee, Chai Tow Kway, Orh Luak, Fishball Noodles, Kway Chap, Prawn Mee):
     * cultureTag: "Hokkien / Teochew"
     * spiceSliderTitle: "Chili (Hiam)"
     * spiceSteps (exact 4 items):
       [0] { label: "Mai Hiam", orderToken: "Mai Hiam", phoneticToken: "mai hyahm" }
       [1] { label: "Siew Hiam", orderToken: "Siew Hiam", phoneticToken: "syew hyahm" }
       [2] { label: "Normal", orderToken: "", phoneticToken: "" }
       [3] { label: "Gah Hiam", orderToken: "Gah Hiam", phoneticToken: "gah hyahm" }
     * extraPortionToken: "Gah Mee" (or "Extra Hum"), extraPortionPhonetic: "gah mee"
     * takeawayToken: "Dabao", takeawayPhonetic: "dah-bow"
   - **Hainanese / Cantonese / Mandarin hawker dishes** (Chicken Rice, Wanton Mee, Ban Mian, Sliced Fish Soup, Yong Tau Foo,Cai Png / Economy Rice, Duck Rice):
     * cultureTag: "Hainanese / Chinese"
     * spiceSliderTitle: "Chili (La)"
     * spiceSteps (exact 4 items):
       [0] { label: "Bu Yao La", orderToken: "Bu Yao La", phoneticToken: "boo yow lah" }
       [1] { label: "Shao La", orderToken: "Shao La", phoneticToken: "shao lah" }
       [2] { label: "Normal", orderToken: "", phoneticToken: "" }
       [3] { label: "Jia La", orderToken: "Jia La", phoneticToken: "jyah lah" }
     * extraPortionToken: "Jia Fan" (or "Jia Mian"), extraPortionPhonetic: "jyah fahn"
     * takeawayToken: "Dabao", takeawayPhonetic: "dah-bow"
   - **Peranakan / Eurasian / Desserts** (Laksa, Ayam Buah Keluak, Kueh Pie Tee, Devil's Curry, Chendol, Ice Kachang):
     * Use authentic Baba Malay / Peranakan / local terms matching the stall (e.g. "Tambah Sambal Belacan", "Kurang Manis" for Malay/Peranakan desserts like Chendol, "Bungkus" or "Dabao" as culturally appropriate).
   - Always return EXACTLY 4 items in spiceSteps if supportsSpice is true (or 4 empty/placeholder items if supportsSpice is false), 2-3 authentic dish-specific styleOptions, realistic hex colors, and 2-4 culturally accurate tokens with their true language origin ("Malay", "Tamil", "Hokkien", "Teochew", "Cantonese", "Hainanese", "Mandarin", "Peranakan").

3. If the user had a spelling typo or vague description, set correctedFrom to their raw text and matchedDishTitle to the clean canonical dish/drink name (e.g. "Char Kway Teow"). Otherwise set correctedFrom to "".

User input: "${userText}"`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          itemKind: {
            type: Type.STRING,
            enum: ["kopi_drink", "hawker_food"],
          },
          correctedFrom: { type: Type.STRING },
          matchedDishTitle: { type: Type.STRING },
          kopiSpec: KOPI_SPEC_SCHEMA,
          foodSpec: FOOD_SPEC_SCHEMA,
        },
        required: ["itemKind", "matchedDishTitle"],
      },
      temperature: 0.25,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini.");
  }
  return JSON.parse(text) as UniversalDecodeResult;
}

export interface UniversalVisionItem {
  menuName: string;
  price?: string;
  itemKind: "kopi_drink" | "hawker_food";
  kopiSpec?: KopiOrderSpec;
  foodSpec?: UniversalHawkerFoodSpec;
}

export interface UniversalVisionResult {
  stallName: string;
  items: UniversalVisionItem[];
}

export async function decodeUniversalImageWithGemini(
  base64Data: string,
  mimeType: string
): Promise<UniversalVisionResult> {
  const ai = getGeminiClient();
  const model = resolveGeminiModel();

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
            text: `You are KopiSpeak, an expert on ALL Singaporean hawker foods and kopitiam drinks.
Inspect this photo — it could be a hawker stall signboard/menu OR a photo of actual Singaporean food/drinks on a table!
Identify up to 5 Singaporean dishes or drinks visible (never restrict to a fixed list — identify the exact dish(es) shown!).
For each item:
- If it is Kopi / Teh / Yuan Yang / Milo, set itemKind = "kopi_drink" and populate kopiSpec.
- For ANY other Singaporean food, snack, dessert, or drink, set itemKind = "hawker_food" and populate foodSpec completely using culturally authentic language for that dish's stall (Malay: Tak Nak Sambal / Kurang Pedas / Tambah Sambal / Bungkus; Indian-Muslim: Kurang Pedas / Kuah Banjir / Bungkus; Hokkien/Teochew: Mai Hiam / Siew Hiam / Gah Hiam / Dabao; Mandarin/Hainanese: Bu Yao La / Shao La / Jia La / Dabao).`,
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
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                menuName: { type: Type.STRING },
                price: { type: Type.STRING },
                itemKind: {
                  type: Type.STRING,
                  enum: ["kopi_drink", "hawker_food"],
                },
                kopiSpec: KOPI_SPEC_SCHEMA,
                foodSpec: FOOD_SPEC_SCHEMA,
              },
              required: ["menuName", "itemKind"],
            },
          },
        },
        required: ["stallName", "items"],
      },
      temperature: 0.2,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini Vision.");
  }
  return JSON.parse(text) as UniversalVisionResult;
}

export interface AutocorrectSuggestion {
  canonicalName: string;
  hawkerOrderSample: string;
  categoryTag: string; // e.g. "Noodles", "Rice", "Kopitiam Drink", "Snack", "Dessert"
}

export async function suggestSingaporeFoodsWithGemini(
  rawQuery: string
): Promise<AutocorrectSuggestion[]> {
  const ai = getGeminiClient();
  const model = resolveGeminiModel();

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `You are a lightning-fast fuzzy spellchecker & matcher (like krillion.io) for EVERY possible Singaporean food, hawker dish, kuih, dessert, and kopitiam drink.
Given the user's partial, misspelled, slang, or descriptive input: "${rawQuery}"
Return the top 3 closest real Singaporean dishes or drinks they likely mean!
Examples:
- "cha kuey" -> Char Kway Teow
- "spicy coconut noodle" -> Katong Laksa
- "pratta" -> Roti Prata
- "pig organ" -> Kway Chap / Pig's Organ Soup
- "thunder tea" -> Hakka Lei Cha (Thunder Tea Rice)
- "oat latte" -> Kopi C Siew Dai Peng`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                canonicalName: { type: Type.STRING },
                hawkerOrderSample: { type: Type.STRING },
                categoryTag: { type: Type.STRING },
              },
              required: ["canonicalName", "hawkerOrderSample", "categoryTag"],
            },
          },
        },
        required: ["suggestions"],
      },
      temperature: 0.15,
    },
  });

  const text = response.text;
  if (!text) return [];
  const parsed = JSON.parse(text) as { suggestions?: AutocorrectSuggestion[] };
  return (parsed.suggestions || []).slice(0, 3);
}

export interface UncleAudioEvaluationRaw {
  heardTranscript: string;
  itemKind: "kopi_drink" | "hawker_food";
  clarityScore: number;
  phrasingScore: number;
  confidenceScore: number;
  hesitationDetected: boolean;
  mood: "happy" | "amused" | "shocked" | "impatient";
  uncleReply: string;
  actionableTip: string;
  detectedConflictNote: string;
  foodSpec?: UniversalHawkerFoodSpec;
}

const PERSONA_PROMPTS: Record<UncleDifficulty, string> = {
  heartland_auntie: `Persona: Heartland Hawker Auntie (warm, patient, encouraging Singlish).`,
  cbd_rush_uncle: `Persona: CBD Peak-Hour Hawker/Kopi Uncle (fast, witty, 5 office workers in queue behind user, warm & playful Singlish).`,
  tiong_bahru_veteran: `Persona: Old-School Hawker Master (razor-sharp ear for authentic Singapore hawker & kopitiam lingo).`,
};

export async function evaluateUncleAudioWithGemini(params: {
  audioBase64?: string;
  mimeType?: string;
  simulatedSpeech?: string;
  difficulty: UncleDifficulty;
  targetOrder?: string;
}): Promise<UncleAudioEvaluationRaw> {
  const ai = getGeminiClient();
  const model = resolveGeminiModel();

  const personaGuide = PERSONA_PROMPTS[params.difficulty];
  const targetContext = params.targetOrder
    ? `Target order the user is practicing: "${params.targetOrder}".`
    : `Evaluate ANY Singaporean hawker food or kopitiam drink order the user speaks.`;

  const instructionText = `You are a Singaporean Hawker Stall Auntie/Uncle/Abang/Anne evaluating a customer ordering ANY Singaporean food or drink aloud.
Match your persona & expressions naturally to the dish's stall culture (e.g., warm Malay Makcik/Abang expressions like "Boleh!", "Kurang pedas eh, siap!" for Malay stalls; friendly Mamak Boss/Anne "Ok boss, satu Prata Egg kuah banjir siap!" for Indian-Muslim stalls; classic Kopitiam/Hawker Uncle/Auntie for Chinese/Kopitiam stalls).
${personaGuide}
${targetContext}

1. Transcribe EXACTLY what the customer said in heardTranscript.
2. Determine if they ordered a traditional kopitiam drink (itemKind = "kopi_drink" for Kopi/Teh/Yuan Yang/Milo) OR any other Singaporean food/dish/drink (itemKind = "hawker_food"). If "hawker_food", populate foodSpec accurately with culturally authentic Malay / Indian-Muslim / Hokkien / Teochew / Mandarin terms (NEVER use Chinese "Jia La" or "Dabao" on Malay/Indian dishes — use "Tambah Sambal", "Kurang Pedas", "Kuah Banjir", "Bungkus", etc.)!
3. Check for contradictions OR cultural mix-ups in BOTH drinks AND food:
   - Drink contradictions: "Kopi O with milk", "Kopi O C", "Kosong Gah Dai", "Gao Po", "Kopi Kosong" (plain Kopi has condensed milk).
   - Hawker food contradictions: e.g. "Mee Pok Tah (Dry) with soup inside", "Prata Kosong with egg" (Kosong means plain!), "Mai Hum with extra cockles", "Tak Nak Sambal tambah sambal".
   If ANY contradiction is heard, set detectedConflictNote to a short label, mood = "shocked", and phrasingScore <= 42!
4. Score 0-100 on clarityScore, phrasingScore, confidenceScore.
5. Write uncleReply: 1 punchy, warm, culturally authentic Singaporean sentence spoken back by the stall owner.
6. Write actionableTip: 1 short tip.`;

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
      text: `${instructionText}\n\nCustomer spoke: "${params.simulatedSpeech || "Kopi C Siew Dai Peng, dabao"}"`,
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
          itemKind: {
            type: Type.STRING,
            enum: ["kopi_drink", "hawker_food"],
          },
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
          foodSpec: FOOD_SPEC_SCHEMA,
        },
        required: [
          "heardTranscript",
          "itemKind",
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
      temperature: 0.35,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini Audio evaluation.");
  }
  return JSON.parse(text) as UncleAudioEvaluationRaw;
}

export async function transcribeVoiceMessageWithGemini(
  audioBase64: string,
  mimeType: string
): Promise<string> {
  const ai = getGeminiClient();
  const model = resolveGeminiModel();

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              data: audioBase64,
              mimeType,
            },
          },
          {
            text: `Transcribe the user's spoken Singapore food or drink order into clean, natural text.
Preserve authentic Singaporean food and kopitiam terms accurately (e.g. Kopi C Siew Dai Peng, Char Kway Teow, Nasi Lemak Tambah Sambal, Roti Prata Kuah Banjir, Bak Chor Mee Pok Tah, Dabao, Bungkus).
If the audio is silent or completely unintelligible, return "".
Return ONLY JSON: {"transcript": "..."}.`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: { type: Type.STRING },
        },
        required: ["transcript"],
      },
      temperature: 0.1,
    },
  });

  const text = response.text;
  if (!text) return "";
  const parsed = JSON.parse(text) as { transcript?: string };
  return (parsed.transcript || "").trim();
}
