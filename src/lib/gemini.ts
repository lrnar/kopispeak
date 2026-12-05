import { GoogleGenAI, Type } from "@google/genai";
import type { KopiOrderSpec } from "./kopiGrammar";

export type UncleDifficulty = "heartland_auntie" | "cbd_rush_uncle" | "tiong_bahru_veteran";

export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here" || apiKey === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add it to .env.local (or Cloud Run environment variables)."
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

export interface HawkerStyleOption {
  label: string;        // e.g. "Dry (Tah)", "Poached", "With Hum", "Egg"
  orderToken: string;   // token used in the hawker callout, e.g. "Tah", "Bai", "Hum", "Egg"
  phoneticToken: string;
}

export interface UniversalHawkerFoodSpec {
  dishName: string;          // e.g. "Bak Chor Mee (Minced Pork Noodles)" or "Hainanese Chicken Rice"
  baseOrderCall: string;     // core hawker order name, e.g. "Mee Pok" or "Chicken Rice"
  basePhonetic: string;      // e.g. "mee pok"
  vessel: HawkerVessel;
  isHot: boolean;
  supportsSpice: boolean;    // whether chili/sambal slider applies
  defaultSpiceIndex: number; // 0 = No Chili, 1 = Siew La, 2 = Normal, 3 = Jia La
  styleLabel: string;        // e.g. "Style", "Cut / Prep", "Add-on"
  styleOptions: HawkerStyleOption[]; // 2 or 3 authentic options for THIS exact dish
  selectedStyleIndex: number;
  extraPortionToken: string; // e.g. "Jia Mee", "Jia Fan", "Extra"
  colors: {
    baseColor: string;       // hex color of noodles/rice/dish base
    sauceColor: string;      // hex color of gravy/broth/chili/curry
    garnishColor: string;    // hex color of herbs/egg/toppings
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

const FOOD_SPEC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    dishName: { type: Type.STRING },
    baseOrderCall: { type: Type.STRING },
    basePhonetic: { type: Type.STRING },
    vessel: {
      type: Type.STRING,
      enum: ["rooster_bowl", "hawker_plate", "banana_leaf", "tall_glass"],
    },
    isHot: { type: Type.BOOLEAN },
    supportsSpice: { type: Type.BOOLEAN },
    defaultSpiceIndex: { type: Type.INTEGER },
    styleLabel: { type: Type.STRING },
    styleOptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          orderToken: { type: Type.STRING },
          phoneticToken: { type: Type.STRING },
        },
        required: ["label", "orderToken", "phoneticToken"],
      },
    },
    selectedStyleIndex: { type: Type.INTEGER },
    extraPortionToken: { type: Type.STRING },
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
    "baseOrderCall",
    "basePhonetic",
    "vessel",
    "isHot",
    "supportsSpice",
    "defaultSpiceIndex",
    "styleLabel",
    "styleOptions",
    "selectedStyleIndex",
    "extraPortionToken",
    "colors",
    "tokens",
    "serving",
  ],
};

export async function decodeUniversalSingaporeOrder(
  userText: string
): Promise<UniversalDecodeResult> {
  const ai = getGeminiClient();
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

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

2. Set itemKind = "hawker_food" for ANY other Singaporean food, snack, dessert, or specialty drink (e.g., Hainanese Chicken Rice, Char Kway Teow, Laksa, Bak Chor Mee, Hokkien Mee, Nasi Lemak, Roti Prata, Murtabak, Biryani, Satay, Chai Tow Kway / Carrot Cake, Orh Luak, Kaya Toast & Soft-Boiled Eggs, Bak Kut Teh, Fish Soup, Ban Mian, Yong Tau Foo, Wanton Mee, Duck Rice, Economy Rice / Cai Png, Rojak, Popiah, Kueh Pie Tee, Chwee Kueh, Tutu Kueh, Putu Piring, Ice Kachang, Chendol, Tau Huay, Cheng Tng, Sugarcane Juice, Bandung, Teh Halia, Barley, Lime Juice, etc. — literally ANY Singaporean item!).
   Populate foodSpec with:
   - dishName: Clear recognizable Singapore name (e.g. "Char Kway Teow", "Hainanese Chicken Rice", "Roti Prata", "Ice Kachang").
   - baseOrderCall: Concise authentic hawker stall callout root (e.g. "Char Kway Teow", "Chicken Rice", "Roti Prata", "Mee Pok").
   - basePhonetic: Easy phonetic pronunciation (e.g. "chah kway teow").
   - vessel: "rooster_bowl" (soups/noodles/desserts in bowl), "hawker_plate" (rice/fried noodles/toast/satay), "banana_leaf" (nasi lemak/prata/biryani), or "tall_glass" (sugarcane/bandung/barley/lime juice).
   - supportsSpice: true if chili/sambal/pepper customization makes sense, false for sweet desserts/drinks/kaya toast.
   - defaultSpiceIndex: 0 (No Chili / Bu Yao La), 1 (Less Spicy / Siew La), 2 (Normal), or 3 (Extra Spicy / Jia La) matching user's request.
   - styleOptions: Provide 2 or 3 authentic Singapore hawker variations specific to THIS dish! Examples:
     * Char Kway Teow -> [{label:"With Hum", orderToken:"Hum", phoneticToken:"hum"}, {label:"No Hum", orderToken:"Mai Hum", phoneticToken:"mai hum"}]
     * Chicken Rice -> [{label:"Poached", orderToken:"Bai", phoneticToken:"bai"}, {label:"Roasted", orderToken:"Shao", phoneticToken:"shao"}, {label:"Thigh", orderToken:"Drumstick", phoneticToken:"drum-stick"}]
     * Bak Chor Mee -> [{label:"Dry (Tah)", orderToken:"Tah", phoneticToken:"tah"}, {label:"Soup", orderToken:"Soup", phoneticToken:"soop"}]
     * Roti Prata -> [{label:"Kosong", orderToken:"Kosong", phoneticToken:"koh-song"}, {label:"Egg", orderToken:"Egg", phoneticToken:"egg"}, {label:"Cheese", orderToken:"Cheese", phoneticToken:"cheez"}]
     * Carrot Cake -> [{label:"Black", orderToken:"Black", phoneticToken:"black"}, {label:"White", orderToken:"White", phoneticToken:"white"}]
     * Specialty Drink / Dessert -> [{label:"Normal Ice", orderToken:"", phoneticToken:""}, {label:"Less Ice (Siew Bing)", orderToken:"Siew Bing", phoneticToken:"syew bing"}]
   - selectedStyleIndex: 0, 1, or 2 matching user's request.
   - extraPortionToken: authentic add-more phrase for this dish (e.g. "Jia Fan", "Jia Mee", "Add Egg", "Upsize").
   - colors: realistic appetizing hex colors (#RRGGBB) for baseColor, sauceColor, and garnishColor of this specific dish.
   - tokens: 2 to 4 crisp lingo tokens explaining key local terms in this order.
   - serving: "dabao" if takeaway/packet/to-go requested, else "here".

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
            text: `You are KopiSpeak, an expert on ALL Singaporean hawker foods and kopitiam drinks.
Inspect this photo — it could be a hawker stall signboard/menu OR a photo of actual Singaporean food/drinks on a table!
Identify up to 5 Singaporean dishes or drinks visible (never restrict to a fixed list — identify the exact dish(es) shown!).
For each item:
- If it is Kopi / Teh / Yuan Yang / Milo, set itemKind = "kopi_drink" and populate kopiSpec.
- For ANY other Singaporean food, snack, dessert, or drink, set itemKind = "hawker_food" and populate foodSpec completely (including realistic hex colors, 2-3 authentic styleOptions, baseOrderCall, basePhonetic, vessel, and tokens).`,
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
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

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
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  const personaGuide = PERSONA_PROMPTS[params.difficulty];
  const targetContext = params.targetOrder
    ? `Target order the user is practicing: "${params.targetOrder}".`
    : `Evaluate ANY Singaporean hawker food or kopitiam drink order the user speaks.`;

  const instructionText = `You are a Singaporean Hawker & Kopitiam Uncle evaluating a customer ordering ANY Singaporean food or drink aloud.
${personaGuide}
${targetContext}

1. Transcribe EXACTLY what the customer said in heardTranscript.
2. Determine if they ordered a traditional kopitiam drink (itemKind = "kopi_drink" for Kopi/Teh/Yuan Yang/Milo) OR any other Singaporean food/dish/drink (itemKind = "hawker_food"). If "hawker_food", populate foodSpec accurately for the dish they ordered!
3. Check for contradictions in BOTH drinks AND food:
   - Drink contradictions: "Kopi O with milk", "Kopi O C", "Kosong Gah Dai", "Gao Po", "Kopi Kosong" (plain Kopi has condensed milk).
   - Hawker food contradictions: e.g. "Mee Pok Tah (Dry) with soup inside", "Prata Kosong with egg" (Kosong means plain!), "Mai Hum with extra cockles", "Bu Yao La extra spicy".
   If ANY contradiction is heard, set detectedConflictNote to a short label (e.g. "Dry + Soup Conflict" or "Kosong + Egg Conflict"), mood = "shocked", and phrasingScore <= 42!
4. Score 0-100 on clarityScore, phrasingScore, confidenceScore.
5. Write uncleReply: 1 punchy, funny, authentic Singlish sentence Uncle says back.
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
