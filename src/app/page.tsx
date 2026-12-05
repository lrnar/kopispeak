"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowUp,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { KopiCupSVG } from "@/components/KopiCupSVG";
import { HawkerFoodSVG } from "@/components/HawkerFoodSVG";
import { KopitiamBackdrop } from "@/components/KopitiamBackdrop";
import {
  validateKopiSpec,
  type GrammarConflict,
  type MilkStyle,
  type ServingStyle,
  type Sweetness,
  type Temperature,
  type ValidatedKopiOrder,
} from "@/lib/kopiGrammar";
import { toSingaporePhoneticScript } from "@/lib/sgPronunciation";
import type {
  AutocorrectSuggestion,
  UncleDifficulty,
  UniversalHawkerFoodSpec,
} from "@/lib/gemini";

interface SignboardItem {
  menuName: string;
  price: string;
  itemKind: "kopi_drink" | "hawker_food";
  validated?: ValidatedKopiOrder;
  foodSpec?: UniversalHawkerFoodSpec;
}

interface UncleFeedback {
  heardTranscript: string;
  scores: {
    overall: number;
  };
  isValid: boolean;
  conflictNote: string;
  uncleReply: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const MARQUEE_EXAMPLES = [
  "Nasi lemak chicken wing, extra sambal, takeaway",
  "Crispy roti prata with egg, flooded with curry",
  "Hainanese chicken rice, thigh meat, less chili",
  "Iced oat latte, less sweet, takeaway",
  "Char kway teow, no cockles, extra chili",
  "Bak chor mee pok dry, less spicy",
  "Chicken dum biryani, extra gravy, bungkus",
  "Chendol, less sweet",
];

// Instant 0ms client fuzzy index with culturally authentic Singapore localisation
const INSTANT_SG_FOOD_INDEX: Array<{
  name: string;
  aliases: string[];
  sample: string;
  tag: string;
}> = [
  { name: "Nasi Lemak", aliases: ["coconut rice", "nasi lema", "sambal ikan bilis"], sample: "Nasi Lemak Ayam, Tambah Sambal", tag: "Malay" },
  { name: "Roti Prata", aliases: ["pratta", "roti canai", "crispy flatbread", "prata egg", "prata kosong"], sample: "Prata Kosong + Egg, Kuah Banjir", tag: "Indian-Muslim" },
  { name: "Hainanese Chicken Rice", aliases: ["chiken rice", "chicken rise", "ji fan", "bai ji fan", "roasted chicken rice"], sample: "Chicken Rice Drumstick, Shao La", tag: "Hainanese" },
  { name: "Char Kway Teow", aliases: ["cha kuey teow", "char kuey tiao", "ckt", "fried flat noodles", "cockles noodles"], sample: "Char Kway Teow, Mai Hum, Gah Hiam", tag: "Hokkien / Teochew" },
  { name: "Bak Chor Mee", aliases: ["bcm", "minced pork noodles", "mee pok tah", "bak cho mi"], sample: "Mee Pok Tah, Siew Hiam", tag: "Teochew" },
  { name: "Katong Laksa", aliases: ["laksa", "spicy coconut noodle", "laksa lemak"], sample: "Laksa, Tambah Sambal", tag: "Peranakan" },
  { name: "Nasi Briyani", aliases: ["biryani", "briyani", "chicken biryani", "mutton briyani"], sample: "Chicken Briyani, Kuah Lebih, Bungkus", tag: "Indian-Muslim" },
  { name: "Mee Rebus", aliases: ["mi rebus", "malay gravy noodles"], sample: "Mee Rebus, Lebih Pedas", tag: "Malay" },
  { name: "Mee Soto", aliases: ["soto ayam", "spicy chicken noodle soup"], sample: "Mee Soto, Tambah Begedil", tag: "Malay" },
  { name: "Satay", aliases: ["sate", "grilled skewers", "peanut sauce skewers", "mutton satay"], sample: "Satay Ayam & Kambing + Ketupat", tag: "Malay" },
  { name: "Thosai / Masala Dosa", aliases: ["thosai", "dosai", "dosa", "rava thosai"], sample: "Masala Thosai, Extra Chutney", tag: "South Indian" },
  { name: "Murtabak", aliases: ["mutton murtabak", "stuffed prata"], sample: "Mutton Murtabak, Kuah Kari", tag: "Indian-Muslim" },
  { name: "Chai Tow Kway (Carrot Cake)", aliases: ["fried carrot cake", "radish cake", "chai tau kway", "black carrot cake"], sample: "Chai Tow Kway Black, Siew Hiam", tag: "Teochew" },
  { name: "Hokkien Prawn Mee", aliases: ["hokkien mee", "fried prawn noodles", "xia mian"], sample: "Hokkien Mee, Gah Sambal", tag: "Hokkien" },
  { name: "Kaya Toast & Soft-Boiled Eggs", aliases: ["kaya butter toast", "breakfast set", "half boiled eggs"], sample: "Kaya Toast Set + Kopi", tag: "Kopitiam" },
  { name: "Orh Luak (Oyster Omelette)", aliases: ["oyster omelet", "orh lua", "oh luak"], sample: "Orh Luak, Gah Hiam", tag: "Teochew" },
  { name: "Bak Kut Teh", aliases: ["pork rib soup", "peppery pork soup", "bkt"], sample: "Bak Kut Teh + You Tiao", tag: "Teochew" },
  { name: "Wanton Mee", aliases: ["wonton noodles", "char siew noodles", "wantan mee"], sample: "Wanton Mee Dry, Siew Hiam", tag: "Cantonese" },
  { name: "Sliced Fish Soup", aliases: ["batang fish soup", "fish bee hoon", "milk fish soup"], sample: "Sliced Fish Bee Hoon Soup", tag: "Teochew" },
  { name: "Rojak", aliases: ["fruit rojak", "indian rojak", "shrimp paste salad"], sample: "Rojak, Kurang Pedas", tag: "Local" },
  { name: "Ice Kachang", aliases: ["ais kacang", "shaved ice red bean", "ice kachung"], sample: "Ice Kachang, Kurang Manis", tag: "Dessert" },
  { name: "Chendol", aliases: ["cendol", "gula melaka shaved ice"], sample: "Chendol, Kurang Manis", tag: "Peranakan / Malay" },
  { name: "Sugarcane Juice", aliases: ["gan zhe shui", "cane juice", "sugar cane lemon"], sample: "Sugarcane Lemon, Siew Bing", tag: "Drink" },
  { name: "Bandung", aliases: ["rose milk drink", "sirap bandung"], sample: "Air Bandung Kurang Manis", tag: "Malay Drink" },
  { name: "Teh Halia", aliases: ["ginger milk tea", "teh tarik halia"], sample: "Teh Halia Kurang Manis", tag: "Indian-Muslim" },
  { name: "Kopi C Siew Dai Peng", aliases: ["iced latte", "iced oat latte", "kopi see", "evaporated milk coffee"], sample: "Kopi C Siew Dai Peng, Dabao", tag: "Kopitiam" },
  { name: "Kopi O Kosong", aliases: ["americano", "long black", "black coffee no sugar"], sample: "Kopi O Kosong", tag: "Kopitiam" },
  { name: "Teh Peng", aliases: ["iced milk tea", "teh bing", "pulled milk tea"], sample: "Teh Siew Dai Peng", tag: "Kopitiam" },
];

function bigrams(str: string): Set<string> {
  const s = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  const out = new Set<string>();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

function diceSimilarity(a: string, b: string): number {
  const ba = bigrams(a);
  const bb = bigrams(b);
  if (ba.size === 0 || bb.size === 0) return 0;
  let overlap = 0;
  ba.forEach((g) => {
    if (bb.has(g)) overlap++;
  });
  return (2 * overlap) / (ba.size + bb.size);
}

function getInstantFuzzyMatches(query: string): AutocorrectSuggestion[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const scored = INSTANT_SG_FOOD_INDEX.map((entry) => {
    const candidates = [entry.name.toLowerCase(), ...entry.aliases];
    let best = 0;
    for (const c of candidates) {
      if (c.includes(q) || q.includes(c)) {
        best = Math.max(best, 0.92);
      } else {
        best = Math.max(best, diceSimilarity(q, c));
      }
    }
    return { entry, score: best };
  })
    .filter((x) => x.score >= 0.42)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return scored.map(({ entry }) => ({
    canonicalName: entry.name,
    hawkerOrderSample: entry.sample,
    categoryTag: entry.tag,
  }));
}

const SWEETNESS_STEPS: Array<{ id: Sweetness; label: string }> = [
  { id: "kosong", label: "Kosong" },
  { id: "siew_dai", label: "Siew Dai" },
  { id: "normal", label: "Normal" },
  { id: "gah_dai", label: "Gah Dai" },
];

const MILK_OPTIONS: Array<{ id: MilkStyle; label: string }> = [
  { id: "condensed", label: "Condensed" },
  { id: "evaporated", label: "Evap (C)" },
  { id: "none", label: "Black (O)" },
];

const SERVING_OPTIONS: Array<{ id: ServingStyle; label: string }> = [
  { id: "here", label: "Here" },
  { id: "dabao", label: "Dabao" },
];

const TEMP_OPTIONS: Array<{ id: Temperature; label: string }> = [
  { id: "hot", label: "Hot" },
  { id: "peng", label: "Peng" },
];

const INITIAL_ORDER: ValidatedKopiOrder = validateKopiSpec({
  base: "kopi",
  milk: "evaporated",
  sweetness: "siew_dai",
  strength: "normal",
  temperature: "peng",
  serving: "dabao",
});

const APPLE_ENTER = { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const };

function getFallbackSpiceSteps(cultureTag = "") {
  const c = cultureTag.toLowerCase();
  if (c.includes("malay") || c.includes("peranakan")) {
    return [
      { label: "Tak Nak Sambal", orderToken: "Tak Nak Sambal", phoneticToken: "tahk nahk sahm-bahl" },
      { label: "Kurang Pedas", orderToken: "Kurang Pedas", phoneticToken: "koo-rahng puh-dahs" },
      { label: "Biasa", orderToken: "", phoneticToken: "" },
      { label: "Tambah Sambal", orderToken: "Tambah Sambal", phoneticToken: "tahm-bah sahm-bahl" },
    ];
  }
  if (c.includes("indian") || c.includes("mamak")) {
    return [
      { label: "Tak Nak Pedas", orderToken: "Tak Nak Pedas", phoneticToken: "tahk nahk puh-dahs" },
      { label: "Kurang Pedas", orderToken: "Kurang Pedas", phoneticToken: "koo-rahng puh-dahs" },
      { label: "Normal", orderToken: "", phoneticToken: "" },
      { label: "Kuah Banjir", orderToken: "Kuah Banjir", phoneticToken: "kwah bahn-jeer" },
    ];
  }
  if (c.includes("hokkien") || c.includes("teochew")) {
    return [
      { label: "Mai Hiam", orderToken: "Mai Hiam", phoneticToken: "mai hyahm" },
      { label: "Siew Hiam", orderToken: "Siew Hiam", phoneticToken: "syew hyahm" },
      { label: "Normal", orderToken: "", phoneticToken: "" },
      { label: "Gah Hiam", orderToken: "Gah Hiam", phoneticToken: "gah hyahm" },
    ];
  }
  return [
    { label: "Bu Yao La", orderToken: "Bu Yao La", phoneticToken: "boo yow lah" },
    { label: "Shao La", orderToken: "Shao La", phoneticToken: "shao lah" },
    { label: "Normal", orderToken: "", phoneticToken: "" },
    { label: "Jia La", orderToken: "Jia La", phoneticToken: "jyah lah" },
  ];
}

function getResolvedSpiceSteps(food: UniversalHawkerFoodSpec) {
  if (Array.isArray(food.spiceSteps) && food.spiceSteps.length === 4) {
    return food.spiceSteps;
  }
  return getFallbackSpiceSteps(food.cultureTag);
}

function getResolvedTakeaway(food: UniversalHawkerFoodSpec): {
  token: string;
  phonetic: string;
} {
  if (food.takeawayToken) {
    return {
      token: food.takeawayToken,
      phonetic: food.takeawayPhonetic || food.takeawayToken.toLowerCase(),
    };
  }
  const c = (food.cultureTag || "").toLowerCase();
  if (c.includes("malay") || c.includes("indian") || c.includes("mamak")) {
    return { token: "Bungkus", phonetic: "boong-koos" };
  }
  return { token: "Dabao", phonetic: "dah-bow" };
}

function buildHawkerFoodCallout(
  food: UniversalHawkerFoodSpec,
  spiceIdx: number,
  styleIdx: number,
  extraPortion: boolean
): { orderText: string; phoneticText: string } {
  const parts = [food.baseOrderCall];
  const phonetics = [food.basePhonetic];

  const chosenStyle = food.styleOptions[styleIdx];
  if (chosenStyle && chosenStyle.orderToken) {
    parts.push(chosenStyle.orderToken);
    if (chosenStyle.phoneticToken) phonetics.push(chosenStyle.phoneticToken);
  }

  if (food.supportsSpice) {
    const steps = getResolvedSpiceSteps(food);
    const sp = steps[spiceIdx];
    if (sp && sp.orderToken) {
      parts.push(sp.orderToken);
      if (sp.phoneticToken) phonetics.push(sp.phoneticToken);
    }
  }

  if (extraPortion && food.extraPortionToken) {
    parts.push(food.extraPortionToken);
    phonetics.push(food.extraPortionPhonetic || food.extraPortionToken.toLowerCase());
  }

  let orderText = parts.join(", ");
  let phoneticText = phonetics.filter(Boolean).join(", ");

  if (food.serving === "dabao") {
    const tk = getResolvedTakeaway(food);
    orderText += `, ${tk.token}`;
    phoneticText += `, ${tk.phonetic}`;
  }

  return { orderText, phoneticText };
}

function KopiLogoMark() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M4.5 9.5H16.5V14.5C16.5 17.5376 14.0376 20 11 20H10C6.96243 20 4.5 17.5376 4.5 14.5V9.5Z"
        stroke="#00C875"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 11H18.25C19.7688 11 21 12.2312 21 13.75C21 15.2688 19.7688 16.5 18.25 16.5H16.5"
        stroke="#00C875"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8.5 6C8.5 4.8 9.5 4.3 9.5 3M12.5 6C12.5 4.8 13.5 4.3 13.5 3"
        stroke="#FF4D3D"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

let activeAudioEl: HTMLAudioElement | null = null;
const clientTtsCache = new Map<string, string>();

async function speakSingaporeVoice(
  text: string,
  persona: "order" | "uncle" = "order",
  onBusyChange?: (busy: boolean) => void
) {
  if (typeof window === "undefined") return;

  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  const cacheKey = `${persona}::${text.trim().toLowerCase()}`;
  const cachedSrc = clientTtsCache.get(cacheKey);
  if (cachedSrc) {
    const audio = new Audio(cachedSrc);
    activeAudioEl = audio;
    await audio.play().catch(() => {});
    return;
  }

  onBusyChange?.(true);
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, persona }),
    });
    const data = await res.json();
    if (!res.ok || !data.audioBase64) {
      throw new Error(data.error || "TTS fallback");
    }

    const dataUrl = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
    clientTtsCache.set(cacheKey, dataUrl);
    const audio = new Audio(dataUrl);
    activeAudioEl = audio;
    await audio.play();
  } catch {
    // Graceful fallback: feed our Singapore phonetic respelling into en-SG Web Speech
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(toSingaporePhoneticScript(text));
      utterance.lang = "en-SG";
      utterance.rate = 0.94;
      window.speechSynthesis.speak(utterance);
    }
  } finally {
    onBusyChange?.(false);
  }
}

export default function HomePage() {
  const [hasResult, setHasResult] = useState(false);
  const difficulty: UncleDifficulty = "cbd_rush_uncle";

  const [promptInput, setPromptInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Krillion.io-style small Autocorrect Popup State
  const [aiSuggestions, setAiSuggestions] = useState<AutocorrectSuggestion[]>([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [autocorrectBanner, setAutocorrectBanner] = useState<string | null>(null);

  // Active Item State: supports BOTH traditional Kopi Drinks AND ANY Singaporean Hawker Food
  const [itemKind, setItemKind] = useState<"kopi_drink" | "hawker_food">("kopi_drink");
  const [activeKopi, setActiveKopi] = useState<ValidatedKopiOrder>(INITIAL_ORDER);
  const [activeFood, setActiveFood] = useState<UniversalHawkerFoodSpec | null>(null);
  const [foodSpiceIdx, setFoodSpiceIdx] = useState(2);
  const [foodStyleIdx, setFoodStyleIdx] = useState(0);
  const [foodExtraPortion, setFoodExtraPortion] = useState(false);

  const [inputConflicts, setInputConflicts] = useState<GrammarConflict[]>([]);
  const [signboardResult, setSignboardResult] = useState<{
    stallName: string;
    items: SignboardItem[];
  } | null>(null);
  const [signboardPreviewUrl, setSignboardPreviewUrl] = useState<string | null>(null);
  const [uncleFeedback, setUncleFeedback] = useState<UncleFeedback | null>(null);

  // Dictation into text bar + Raw Gemini Audio recording for Uncle + Singapore TTS state
  const [isDictating, setIsDictating] = useState(false);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Instant 0ms fuzzy matches + debounced Gemini AI fallback for ANY obscure Singapore dish
  const instantMatches = useMemo(() => getInstantFuzzyMatches(promptInput), [promptInput]);

  useEffect(() => {
    const q = promptInput.trim();
    if (q.length < 3 || instantMatches.length >= 2) {
      setAiSuggestions([]);
      setSuggestLoading(false);
      return;
    }

    let cancelled = false;
    setSuggestLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: q }),
        });
        const data = await res.json();
        if (!cancelled && Array.isArray(data.suggestions)) {
          setAiSuggestions(data.suggestions);
        }
      } catch {
        // silent fallback
      } finally {
        if (!cancelled) setSuggestLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [promptInput, instantMatches.length]);

  const activeSuggestions = useMemo(() => {
    const merged = [...instantMatches];
    for (const s of aiSuggestions) {
      if (!merged.some((m) => m.canonicalName.toLowerCase() === s.canonicalName.toLowerCase())) {
        merged.push(s);
      }
    }
    return merged.slice(0, 3);
  }, [instantMatches, aiSuggestions]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  function applyFoodSpec(spec: UniversalHawkerFoodSpec) {
    setItemKind("hawker_food");
    setActiveFood(spec);
    setFoodSpiceIdx(Math.max(0, Math.min(3, spec.defaultSpiceIndex ?? 2)));
    setFoodStyleIdx(
      Math.max(0, Math.min((spec.styleOptions?.length || 1) - 1, spec.selectedStyleIndex ?? 0))
    );
    setFoodExtraPortion(false);
  }

  async function handleDecode(textOverride?: string) {
    const query = (textOverride ?? promptInput).trim();
    if (!query) return;

    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
    }

    setLoading(true);
    setLoadingLabel("Identifying Singapore food or drink...");
    setError(null);
    setSignboardResult(null);
    setUncleFeedback(null);
    setAiSuggestions([]);

    try {
      const res = await fetch("/api/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not identify order.");

      if (
        data.correctedFrom &&
        data.matchedDishTitle &&
        data.correctedFrom.toLowerCase() !== data.matchedDishTitle.toLowerCase()
      ) {
        setAutocorrectBanner(`Matched "${query}" → ${data.matchedDishTitle}`);
      } else {
        setAutocorrectBanner(null);
      }

      if (data.itemKind === "hawker_food" && data.foodSpec) {
        applyFoodSpec(data.foodSpec);
        setInputConflicts([]);
      } else {
        setItemKind("kopi_drink");
        setActiveKopi(data.validated);
        setInputConflicts(data.inputConflicts || []);
      }

      setHasResult(true);
      setPromptInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setLoadingLabel("");
    }
  }

  async function decodeSignboardImage(base64: string, mimeType: string, previewUrl: string) {
    setLoading(true);
    setLoadingLabel("Scanning kopitiam signboard...");
    setError(null);
    setUncleFeedback(null);
    setAutocorrectBanner(null);
    setSignboardPreviewUrl(previewUrl);

    try {
      const res = await fetch("/api/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          imageMimeType: mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not read photo.");

      setSignboardResult({
        stallName: data.stallName,
        items: data.items || [],
      });

      const first = data.items?.[0];
      if (first) {
        if (first.itemKind === "hawker_food" && first.foodSpec) {
          applyFoodSpec(first.foodSpec);
        } else if (first.validated) {
          setItemKind("kopi_drink");
          setActiveKopi(first.validated);
        }
        setInputConflicts([]);
      }
      setHasResult(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo scan failed.");
    } finally {
      setLoading(false);
      setLoadingLabel("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSignboardUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read image."));
        reader.readAsDataURL(file);
      });
      const idx = dataUrl.indexOf(",");
      const base64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
      await decodeSignboardImage(base64, file.type || "image/jpeg", dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo scan failed.");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleTrySampleBoard() {
    setLoading(true);
    setLoadingLabel("Loading Nanyang Kopi signboard...");
    setError(null);
    try {
      const sampleUrl = "/sample-signboard.jpg";
      const response = await fetch(sampleUrl);
      if (!response.ok) throw new Error("Could not load sample signboard.");
      const blob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not process sample signboard."));
        reader.readAsDataURL(blob);
      });
      const idx = dataUrl.indexOf(",");
      const base64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
      await decodeSignboardImage(base64, blob.type || "image/jpeg", sampleUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load sample signboard.");
      setLoading(false);
      setLoadingLabel("");
    }
  }

  function toggleDictation() {
    setError(null);
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError("Dictation requires Chrome, Edge, or Safari.");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = "en-SG";
      recognition.continuous = false;
      recognition.interimResults = true;
      let latest = "";

      recognition.onresult = (ev) => {
        let combined = "";
        for (let i = 0; i < ev.results.length; i++) {
          combined += ev.results[i][0].transcript;
        }
        latest = combined.trim();
        setPromptInput(latest);
      };
      recognition.onerror = () => setIsDictating(false);
      recognition.onend = () => {
        setIsDictating(false);
        if (latest) handleDecode(latest);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsDictating(true);
    } catch {
      setIsDictating(false);
    }
  }

  // Current canonical order string + phonetic guide (works for BOTH Kopi Drinks AND Any Hawker Food!)
  const currentCallout = useMemo(() => {
    if (itemKind === "hawker_food" && activeFood) {
      return buildHawkerFoodCallout(activeFood, foodSpiceIdx, foodStyleIdx, foodExtraPortion);
    }
    return {
      orderText: activeKopi.canonicalOrder,
      phoneticText: activeKopi.phoneticGuide,
    };
  }, [itemKind, activeFood, foodSpiceIdx, foodStyleIdx, foodExtraPortion, activeKopi]);

  async function toggleAudioRecording() {
    setError(null);

    if (isRecording) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setIsRecording(false);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Microphone requires HTTPS (or localhost).");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blobType = recorder.mimeType || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        await sendRawAudioToUncle(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error ? `Mic blocked: ${err.message}` : "Could not access microphone."
      );
    }
  }

  async function sendRawAudioToUncle(audioBlob: Blob) {
    setLoading(true);
    setLoadingLabel("Uncle is listening...");
    setError(null);

    try {
      const formData = new FormData();
      const ext = audioBlob.type.includes("mp4") ? "m4a" : "webm";
      formData.append("audio", audioBlob, `order.${ext}`);
      formData.append("difficulty", difficulty);
      if (hasResult) {
        formData.append("targetOrder", currentCallout.orderText);
      }

      const res = await fetch("/api/uncle", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Uncle could not process your audio.");

      setUncleFeedback({
        heardTranscript: data.heardTranscript,
        scores: data.scores,
        isValid: data.isValid,
        conflictNote: data.conflictNote || "",
        uncleReply: data.uncleReply,
      });

      if (data.itemKind === "hawker_food" && data.foodSpec) {
        applyFoodSpec(data.foodSpec);
        setInputConflicts([]);
      } else if (data.grammarCheck) {
        setItemKind("kopi_drink");
        setActiveKopi(data.grammarCheck);
        setInputConflicts([]);
      }

      setHasResult(true);
      if (data.uncleReply) {
        speakSingaporeVoice(data.uncleReply, "uncle", setIsSpeakingTts);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send audio.");
    } finally {
      setLoading(false);
      setLoadingLabel("");
    }
  }

  function updateKopiSpec(patch: {
    milk?: MilkStyle;
    sweetness?: Sweetness;
    serving?: ServingStyle;
    temperature?: Temperature;
  }) {
    setInputConflicts([]);
    setActiveKopi((prev) => validateKopiSpec({ ...prev.spec, ...patch }));
  }

  const allKopiConflicts = [...inputConflicts, ...activeKopi.conflicts];
  const isOrderValid =
    uncleFeedback !== null
      ? uncleFeedback.isValid
      : itemKind === "kopi_drink"
        ? activeKopi.isValid && inputConflicts.length === 0
        : true;

  const sweetIdx = Math.max(
    0,
    SWEETNESS_STEPS.findIndex((s) => s.id === activeKopi.spec.sweetness)
  );
  const sweetPct = (sweetIdx / (SWEETNESS_STEPS.length - 1)) * 100;
  const activeFoodSpiceSteps = activeFood ? getResolvedSpiceSteps(activeFood) : [];
  const activeFoodTakeaway = activeFood ? getResolvedTakeaway(activeFood).token : "Dabao";
  const spicePct = (foodSpiceIdx / 3) * 100;
  const milkIdx = Math.max(
    0,
    MILK_OPTIONS.findIndex((m) => m.id === activeKopi.spec.milk)
  );
  const kopiServingIdx = activeKopi.spec.serving === "dabao" ? 1 : 0;
  const kopiTempIdx = activeKopi.spec.temperature === "peng" ? 1 : 0;

  return (
    <div className="relative flex min-h-screen flex-col justify-between px-4 py-5 sm:px-8">
      <div className="bg-atmosphere" />
      <div className="bg-dot-texture" />
      <KopitiamBackdrop dimCenter={hasResult} />

      {/* Big, Clean Crystal Liquid-Glass Topbar */}
      <header className="sticky top-4 z-30 mx-auto w-full max-w-5xl">
        <div className="liquid-pill flex min-h-[70px] items-center justify-between gap-4 rounded-full px-6 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => {
              setHasResult(false);
              setUncleFeedback(null);
              setAutocorrectBanner(null);
            }}
            className="pressable flex items-center gap-3 px-2 py-1"
            title="Back to start"
          >
            <KopiLogoMark />
            <span className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Kopi<span className="text-[#00C875]">Speak</span>
            </span>
          </button>

          <div className="flex items-center gap-2 pr-1 text-xs font-bold sm:text-sm">
            {isOrderValid ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#00C875]" />
                <span className="text-[#00C875]">Verified</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 text-[#FF4D3D]" />
                <span className="text-[#FF4D3D]">Conflict</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Center Stage — 5-Second Clarity for ANY Singaporean Food or Drink */}
      <main className="mx-auto my-auto w-full max-w-4xl py-6">
        <AnimatePresence mode="wait">
          {!hasResult ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={APPLE_ENTER}
              className="mx-auto flex max-w-4xl flex-col items-center text-center"
            >
              <div className="liquid-pill mb-5 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-bold tracking-[0.14em] text-white/90 uppercase">
                <span className="h-2 w-2 rounded-full bg-[#00C875]" />
                <span>南洋咖啡店 · Nanyang Kopitiam</span>
                <span className="h-2 w-2 rounded-full bg-[#FF4D3D]" />
              </div>

              <h1 className="hero-luminous font-[family-name:var(--font-display)] text-6xl font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-8xl lg:text-[96px]">
                Order like a <span className="text-[#00C875]">local</span> in{" "}
                <span className="text-[#FF4D3D]">60 seconds.</span>
              </h1>

              {/* Minimalist Liquid-Glass Kopitiam Quick-Launch Strip (Signboard Vision + Iconic SG Kopi Classics) */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={loading || isRecording}
                  onClick={handleTrySampleBoard}
                  className="pressable liquid-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[#00C875] hover:text-white disabled:opacity-60"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Try Sample Signboard</span>
                </button>
                {(
                  [
                    {
                      label: "Kopi O",
                      spec: { base: "kopi", milk: "none", sweetness: "normal", strength: "normal", temperature: "hot", serving: "here" },
                    },
                    {
                      label: "Kopi C Siew Dai",
                      spec: { base: "kopi", milk: "evaporated", sweetness: "siew_dai", strength: "normal", temperature: "hot", serving: "here" },
                    },
                    {
                      label: "Kopi Gao",
                      spec: { base: "kopi", milk: "condensed", sweetness: "normal", strength: "gao", temperature: "hot", serving: "here" },
                    },
                    {
                      label: "Kopi Peng Dabao",
                      spec: { base: "kopi", milk: "condensed", sweetness: "normal", strength: "normal", temperature: "peng", serving: "dabao" },
                    },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={loading || isRecording}
                    onClick={() => {
                      setItemKind("kopi_drink");
                      setActiveKopi(validateKopiSpec({ ...preset.spec }));
                      setInputConflicts([]);
                      setUncleFeedback(null);
                      setSignboardResult(null);
                      setSignboardPreviewUrl(null);
                      setHasResult(true);
                    }}
                    className="pressable rounded-full border border-white/12 bg-black/25 px-3.5 py-2 text-xs font-semibold text-white/80 backdrop-blur-md hover:border-[#00C875]/60 hover:text-white disabled:opacity-60"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="order-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={APPLE_ENTER}
              className="liquid-glass grid min-h-[420px] grid-cols-1 items-center gap-8 rounded-[32px] p-8 sm:p-10 lg:grid-cols-12"
            >
              {/* LEFT: Instant 5-Second Hawker / Kopitiam Readout */}
              <div className="flex flex-col justify-center gap-5 lg:col-span-7">
                {autocorrectBanner && (
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#00C875]/35 bg-[#00C875]/12 px-3 py-1 text-xs font-semibold text-[#00C875]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{autocorrectBanner}</span>
                  </div>
                )}

                <div>
                  {itemKind === "hawker_food" && activeFood && (
                    <div className="mb-1 flex items-center gap-2 text-xs font-bold tracking-wide text-white/65">
                      <span>{activeFood.dishName}</span>
                      {activeFood.cultureTag && (
                        <span className="rounded-full bg-[#00C875]/15 px-2 py-0.5 text-[10px] font-bold text-[#00C875]">
                          {activeFood.cultureTag}
                        </span>
                      )}
                    </div>
                  )}

                  <h2 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
                    {currentCallout.orderText}
                  </h2>

                  <p className="mt-2 font-[family-name:var(--font-mono)] text-base font-semibold text-[#00C875]">
                    /{currentCallout.phoneticText}/
                  </p>
                </div>

                {/* Compact 1-Line Token Chips (Zero Vertical Height Jump) */}
                <div className="flex flex-wrap gap-2">
                  {(itemKind === "hawker_food" && activeFood
                    ? activeFood.tokens
                    : activeKopi.etymology
                  ).map((chip) => (
                    <span
                      key={chip.token}
                      title={`${chip.origin}: ${chip.meaning}`}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-white/90"
                    >
                      {chip.token}
                    </span>
                  ))}
                </div>

                {/* Conflict OR Uncle Audio Feedback */}
                {itemKind === "kopi_drink" && allKopiConflicts.length > 0 ? (
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#FF4D3D]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{allKopiConflicts[0].uncleQuip}</span>
                  </div>
                ) : uncleFeedback ? (
                  <div className="flex items-center gap-3">
                    <span
                      className={`tabular-nums shrink-0 rounded-full px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-extrabold ${
                        uncleFeedback.isValid
                          ? "bg-[#00C875] text-[#040806]"
                          : "bg-[#FF4D3D] text-white"
                      }`}
                    >
                      {uncleFeedback.scores.overall}%
                    </span>
                    <p className="text-sm font-semibold text-white/90">
                      &ldquo;{uncleFeedback.uncleReply}&rdquo;
                    </p>
                  </div>
                ) : null}

                {/* Signboard / Photo Extracted Items + Preview */}
                {signboardResult && (
                  <div className="space-y-2.5">
                    {signboardPreviewUrl && (
                      <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/25 p-2.5">
                        <img
                          src={signboardPreviewUrl}
                          alt={`Scanned signboard: ${signboardResult.stallName}`}
                          className="h-14 w-20 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <div className="font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-wider text-[#00C875] uppercase">
                            Gemini Vision · Scanned Board
                          </div>
                          <div className="truncate text-xs font-bold text-white">
                            {signboardResult.stallName}
                          </div>
                        </div>
                      </div>
                    )}
                    {signboardResult.items.length > 1 && (
                      <div className="flex flex-wrap gap-2">
                        {signboardResult.items.map((item, idx) => (
                          <button
                            key={`${item.menuName}-${idx}`}
                            type="button"
                            onClick={() => {
                              if (item.itemKind === "hawker_food" && item.foodSpec) {
                                applyFoodSpec(item.foodSpec);
                              } else if (item.validated) {
                                setItemKind("kopi_drink");
                                setActiveKopi(item.validated);
                              }
                              setUncleFeedback(null);
                            }}
                            className="pressable rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-bold text-white hover:border-[#00C875]"
                          >
                            {item.menuName}
                            {item.price ? ` · ${item.price}` : ""}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2 Crystal-Clear Actions */}
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    disabled={isSpeakingTts}
                    onClick={() =>
                      speakSingaporeVoice(currentCallout.orderText, "order", setIsSpeakingTts)
                    }
                    className="pressable inline-flex items-center gap-2 rounded-full bg-[#00C875] px-6 py-3 text-sm font-bold text-[#040806] shadow-lg shadow-[#00C875]/30 disabled:opacity-70"
                  >
                    {isSpeakingTts ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                    <span>{isSpeakingTts ? "Speaking..." : "Listen"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleAudioRecording}
                    className="pressable inline-flex items-center gap-2 rounded-full bg-[#FF4D3D] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF4D3D]/30"
                  >
                    {isRecording ? (
                      <Square className="h-4 w-4 fill-current" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                    <span>{isRecording ? `Stop (0:0${recordSeconds})` : "Say to Uncle"}</span>
                  </button>
                </div>
              </div>

              {/* RIGHT: Dynamic Visual + Smooth Zero-Delay Controls (Adapts to Drink OR Any Food!) */}
              <div className="flex flex-col items-center justify-between gap-6 lg:col-span-5">
                {itemKind === "hawker_food" && activeFood ? (
                  <>
                    <HawkerFoodSVG
                      vessel={activeFood.vessel}
                      serving={activeFood.serving}
                      takeawayLabel={activeFoodTakeaway}
                      isHot={activeFood.isHot}
                      spiceIndex={activeFood.supportsSpice ? foodSpiceIdx : 0}
                      colors={activeFood.colors}
                      dishName={activeFood.dishName}
                    />

                    <div className="w-full space-y-3.5">
                      {/* Culturally Localised Spice / Sambal / Curry Slider */}
                      {activeFood.supportsSpice && (
                        <div>
                          <div className="mb-1.5 flex items-center justify-between px-1 text-xs font-bold">
                            <span className="text-white/75">
                              {activeFood.spiceSliderTitle || "Spice"}
                            </span>
                            <span className="font-[family-name:var(--font-mono)] text-[#FF4D3D]">
                              {activeFoodSpiceSteps[foodSpiceIdx]?.label}
                            </span>
                          </div>
                          <div className="relative flex h-11 items-center rounded-full border border-white/12 bg-black/25 px-3.5">
                            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                              <div
                                className="liquid-glide h-full rounded-full bg-gradient-to-r from-[#00C875] to-[#FF4D3D]"
                                style={{ width: `${Math.max(8, spicePct)}%` }}
                              />
                            </div>
                            <div
                              aria-hidden="true"
                              className="liquid-droplet liquid-glide pointer-events-none absolute top-1/2 h-7 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full"
                              style={{ left: `calc(22px + (100% - 44px) * ${spicePct / 100})` }}
                            />
                            <input
                              type="range"
                              min={0}
                              max={3}
                              step={1}
                              aria-label={activeFood.spiceSliderTitle || "Spice"}
                              value={foodSpiceIdx}
                              onChange={(e) => setFoodSpiceIdx(Number(e.target.value))}
                              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            />
                          </div>
                        </div>
                      )}

                      {/* Dish-Specific Hawker Style Options (e.g. Dry/Soup, Poached/Roasted, Hum/Mai Hum, Kosong/Egg) */}
                      {activeFood.styleOptions.length >= 2 && (
                        <div
                          className="relative grid rounded-full border border-white/12 bg-black/25 p-1"
                          style={{
                            gridTemplateColumns: `repeat(${Math.min(3, activeFood.styleOptions.length)}, minmax(0, 1fr))`,
                          }}
                        >
                          <div
                            aria-hidden="true"
                            className="liquid-droplet liquid-glide pointer-events-none absolute top-1 bottom-1 left-1 rounded-full"
                            style={{
                              width: `calc(${100 / Math.min(3, activeFood.styleOptions.length)}% - 2.67px)`,
                              transform: `translateX(${foodStyleIdx * 100}%)`,
                            }}
                          />
                          {activeFood.styleOptions.slice(0, 3).map((opt, idx) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setFoodStyleIdx(idx)}
                              className={`relative z-10 truncate rounded-full px-2 py-2 text-[11px] font-bold transition-colors duration-200 ${
                                foodStyleIdx === idx
                                  ? "text-[#00C875]"
                                  : "text-white/70 hover:text-white"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Portion & Here/Dabao */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative grid grid-cols-2 rounded-full border border-white/12 bg-black/25 p-1">
                          <div
                            aria-hidden="true"
                            className="liquid-droplet liquid-glide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full"
                            style={{ transform: `translateX(${foodExtraPortion ? 100 : 0}%)` }}
                          />
                          <button
                            type="button"
                            onClick={() => setFoodExtraPortion(false)}
                            className={`relative z-10 rounded-full py-2 text-[11px] font-bold ${
                              !foodExtraPortion ? "text-[#00C875]" : "text-white/70"
                            }`}
                          >
                            Regular
                          </button>
                          <button
                            type="button"
                            onClick={() => setFoodExtraPortion(true)}
                            className={`relative z-10 truncate rounded-full px-1 py-2 text-[11px] font-bold ${
                              foodExtraPortion ? "text-[#00C875]" : "text-white/70"
                            }`}
                          >
                            {activeFood.extraPortionToken || "Extra"}
                          </button>
                        </div>

                        <div className="relative grid grid-cols-2 rounded-full border border-white/12 bg-black/25 p-1">
                          <div
                            aria-hidden="true"
                            className="liquid-droplet liquid-glide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full"
                            style={{
                              transform: `translateX(${activeFood.serving === "dabao" ? 100 : 0}%)`,
                            }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFood((f) => (f ? { ...f, serving: "here" } : f))
                            }
                            className={`relative z-10 rounded-full py-2 text-[11px] font-bold ${
                              activeFood.serving === "here" ? "text-[#00C875]" : "text-white/70"
                            }`}
                          >
                            Here
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFood((f) => (f ? { ...f, serving: "dabao" } : f))
                            }
                            className={`relative z-10 truncate rounded-full px-1 py-2 text-[11px] font-bold ${
                              activeFood.serving === "dabao" ? "text-[#FF4D3D]" : "text-white/70"
                            }`}
                          >
                            {activeFoodTakeaway}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <KopiCupSVG layers={activeKopi.cupLayers} size="md" />

                    <div className="w-full space-y-3.5">
                      {/* Sweetness Slider */}
                      <div>
                        <div className="mb-1.5 flex items-center justify-between px-1 text-xs font-bold">
                          <span className="text-white/75">Sweetness</span>
                          <span className="font-[family-name:var(--font-mono)] text-[#00C875]">
                            {SWEETNESS_STEPS[sweetIdx]?.label}
                          </span>
                        </div>
                        <div className="relative flex h-11 items-center rounded-full border border-white/12 bg-black/25 px-3.5">
                          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="liquid-glide h-full rounded-full bg-gradient-to-r from-[#00C875] to-[#FF4D3D]"
                              style={{ width: `${Math.max(8, sweetPct)}%` }}
                            />
                          </div>
                          <div
                            aria-hidden="true"
                            className="liquid-droplet liquid-glide pointer-events-none absolute top-1/2 h-7 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full"
                            style={{ left: `calc(22px + (100% - 44px) * ${sweetPct / 100})` }}
                          />
                          <input
                            type="range"
                            min={0}
                            max={SWEETNESS_STEPS.length - 1}
                            step={1}
                            aria-label="Sweetness"
                            value={sweetIdx}
                            onChange={(e) => {
                              const next = SWEETNESS_STEPS[Number(e.target.value)];
                              if (next) updateKopiSpec({ sweetness: next.id });
                            }}
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                          />
                        </div>
                      </div>

                      {/* Milk Base */}
                      <div className="relative grid grid-cols-3 rounded-full border border-white/12 bg-black/25 p-1">
                        <div
                          aria-hidden="true"
                          className="liquid-droplet liquid-glide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(33.333%-2.67px)] rounded-full"
                          style={{ transform: `translateX(${milkIdx * 100}%)` }}
                        />
                        {MILK_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateKopiSpec({ milk: opt.id })}
                            className={`relative z-10 rounded-full py-2 text-[11px] font-bold transition-colors duration-200 ${
                              activeKopi.spec.milk === opt.id
                                ? "text-[#00C875]"
                                : "text-white/70 hover:text-white"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      {/* Here/Dabao & Hot/Peng */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative grid grid-cols-2 rounded-full border border-white/12 bg-black/25 p-1">
                          <div
                            aria-hidden="true"
                            className="liquid-droplet liquid-glide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full"
                            style={{ transform: `translateX(${kopiServingIdx * 100}%)` }}
                          />
                          {SERVING_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateKopiSpec({ serving: opt.id })}
                              className={`relative z-10 rounded-full py-2 text-[11px] font-bold transition-colors duration-200 ${
                                activeKopi.spec.serving === opt.id
                                  ? opt.id === "dabao"
                                    ? "text-[#FF4D3D]"
                                    : "text-[#00C875]"
                                  : "text-white/70 hover:text-white"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <div className="relative grid grid-cols-2 rounded-full border border-white/12 bg-black/25 p-1">
                          <div
                            aria-hidden="true"
                            className="liquid-droplet liquid-glide pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full"
                            style={{ transform: `translateX(${kopiTempIdx * 100}%)` }}
                          />
                          {TEMP_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateKopiSpec({ temperature: opt.id })}
                              className={`relative z-10 rounded-full py-2 text-[11px] font-bold transition-colors duration-200 ${
                                activeKopi.spec.temperature === opt.id
                                  ? opt.id === "hot"
                                    ? "text-[#FF4D3D]"
                                    : "text-[#00C875]"
                                  : "text-white/70 hover:text-white"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Command Capsule + Krillion.io-Style Floating Small Autocorrect Popup */}
      <footer className="sticky bottom-4 z-30 mx-auto w-full max-w-2xl pt-2">
        {/* Krillion-style Small Autocorrect Popup right above the text box */}
        <AnimatePresence>
          {promptInput.trim().length >= 2 && (activeSuggestions.length > 0 || suggestLoading) && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-pill mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[20px] px-4 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-white/55">
                  {suggestLoading && activeSuggestions.length === 0 ? "AI matching..." : "Match:"}
                </span>
                {activeSuggestions.map((s, idx) => (
                  <button
                    key={s.canonicalName}
                    type="button"
                    onClick={() => handleDecode(s.canonicalName)}
                    className={`pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      idx === 0
                        ? "bg-[#00C875] text-[#040806]"
                        : "border border-white/15 bg-white/10 text-white hover:border-[#00C875]"
                    }`}
                  >
                    <span>{s.canonicalName}</span>
                    <span className="text-[10px] opacity-70">· {s.categoryTag}</span>
                  </button>
                ))}
              </div>
              {activeSuggestions.length > 0 && (
                <span className="hidden font-[family-name:var(--font-mono)] text-[10px] text-white/45 sm:inline">
                  Tab ↹
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="liquid-pill rounded-[30px]">
          <div className="flex min-h-[76px] items-center gap-3.5 px-4 py-3 pl-6">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Tab" && activeSuggestions.length > 0) {
                  e.preventDefault();
                  handleDecode(activeSuggestions[0].canonicalName);
                } else if (e.key === "Enter") {
                  handleDecode();
                }
              }}
              placeholder={
                isDictating
                  ? "Listening... name any Singapore food or drink"
                  : isRecording
                    ? `Recording 0:0${recordSeconds} — tap stop to send to Uncle`
                    : loadingLabel || "Any SG food or drink (e.g. Chicken Rice, Laksa, Kopi)..."
              }
              className="flex-1 bg-transparent py-2 text-base font-medium text-white placeholder:text-white/55 focus:outline-none sm:text-lg"
            />

            {/* Voice Dictation into Text Bar */}
            <div className="relative shrink-0">
              {isDictating && (
                <span className="animate-mic-ring pointer-events-none absolute inset-0 rounded-full bg-[#FF4D3D]/60" />
              )}
              <button
                type="button"
                disabled={loading || isRecording}
                onClick={toggleDictation}
                title={isDictating ? "Stop dictation" : "Dictate any SG food or drink"}
                aria-label={isDictating ? "Stop dictation" : "Dictate any SG food or drink"}
                className={`pressable relative z-10 flex h-12 w-12 items-center justify-center rounded-full border ${
                  isDictating
                    ? "border-[#FF4D3D] bg-[#FF4D3D] text-white shadow-lg shadow-[#FF4D3D]/40"
                    : "border-[#FF4D3D]/60 bg-[#FF4D3D] text-white shadow-lg shadow-[#FF4D3D]/35"
                }`}
              >
                <Mic className="h-5 w-5" />
              </button>
            </div>

            {/* Camera: Snap ANY Hawker Food OR Signboard */}
            <button
              type="button"
              disabled={loading || isRecording}
              onClick={() => fileInputRef.current?.click()}
              title="Snap any Singaporean food or signboard"
              aria-label="Snap any Singaporean food or signboard"
              className="pressable flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white hover:border-[#00C875]"
            >
              <Camera className="h-5 w-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleSignboardUpload}
              className="hidden"
            />

            {/* Submit Arrow */}
            <button
              type="button"
              disabled={loading || isRecording}
              onClick={() => handleDecode()}
              aria-label="Identify & order"
              className="pressable flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00C875] text-[#040806] shadow-lg shadow-[#00C875]/35 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ArrowUp className="h-5 w-5 stroke-[2.5]" />
              )}
            </button>
          </div>

          {/* Integrated Right-to-Left Cycling Examples (Foods + Drinks!) */}
          <div className="marquee-mask overflow-hidden rounded-b-[30px] border-t border-white/10 bg-black/15 py-2.5">
            <div className="animate-marquee-rtl items-center gap-7 px-4">
              {[...MARQUEE_EXAMPLES, ...MARQUEE_EXAMPLES].map((example, idx) => (
                <button
                  key={`${example}-${idx}`}
                  type="button"
                  disabled={loading || isRecording}
                  onClick={() => handleDecode(example)}
                  className="pressable inline-flex shrink-0 items-center gap-2 rounded-full px-2 py-0.5 text-xs font-medium text-white/75 hover:text-[#00C875]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00C875]" />
                  <span>{example}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-2 text-center text-xs font-semibold text-[#FF4D3D]">{error}</p>
        )}
      </footer>
    </div>
  );
}
