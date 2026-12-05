export type DrinkBase = "kopi" | "teh" | "yuan_yang" | "milo";
export type MilkStyle = "condensed" | "evaporated" | "none";
export type Sweetness = "kosong" | "siew_dai" | "normal" | "gah_dai";
export type Strength = "po" | "normal" | "gao" | "di_lo";
export type Temperature = "hot" | "peng" | "pua_sio";
export type ServingStyle = "here" | "dabao";

export interface KopiOrderSpec {
  base: DrinkBase;
  milk: MilkStyle;
  sweetness: Sweetness;
  strength: Strength;
  temperature: Temperature;
  serving: ServingStyle;
}

export interface GrammarConflict {
  code:
    | "INAUDIBLE_OR_EMPTY"
    | "O_AND_C_CONFLICT"
    | "O_WITH_MILK_CONFLICT"
    | "CONDENSED_MILK_KOSONG_TRAP"
    | "SWEETNESS_CONFLICT"
    | "STRENGTH_CONFLICT"
    | "TEMPERATURE_CONFLICT";
  label: string;
  message: string;
  uncleQuip: string;
  suggestedFix?: string;
}

export interface EtymologyChip {
  token: string;
  origin: "Malay" | "Hokkien" | "Hainanese / Local" | "Cantonese" | "Mandarin";
  meaning: string;
  phonetic: string;
}

export interface CupLayerVisuals {
  vessel: "cup" | "dabao";
  baseColor: string;
  baseFillPct: number;
  milkType: MilkStyle;
  milkColor: string;
  milkFillPct: number;
  waterFillPct: number;
  hasIce: boolean;
  hasSteam: boolean;
  sweetnessDots: number; // 0 = kosong, 1 = siew dai, 2 = normal, 3 = gah dai
  summaryLabel: string;
}

export interface ValidatedKopiOrder {
  isValid: boolean;
  canonicalOrder: string;
  phoneticGuide: string;
  spec: KopiOrderSpec;
  conflicts: GrammarConflict[];
  etymology: EtymologyChip[];
  cupLayers: CupLayerVisuals;
}

const BASE_LABELS: Record<DrinkBase, { label: string; phonetic: string; chip: EtymologyChip }> = {
  kopi: {
    label: "Kopi",
    phonetic: "koh-pee",
    chip: {
      token: "Kopi",
      origin: "Malay",
      meaning: "Nanyang sock-brewed coffee",
      phonetic: "koh-pee",
    },
  },
  teh: {
    label: "Teh",
    phonetic: "tay",
    chip: {
      token: "Teh",
      origin: "Hokkien",
      meaning: "Pulled black tea",
      phonetic: "tay",
    },
  },
  yuan_yang: {
    label: "Yuan Yang",
    phonetic: "yuen-yahng",
    chip: {
      token: "Yuan Yang",
      origin: "Cantonese",
      meaning: "Half coffee, half tea blend",
      phonetic: "yuen-yahng",
    },
  },
  milo: {
    label: "Milo",
    phonetic: "mai-loh",
    chip: {
      token: "Milo",
      origin: "Hainanese / Local",
      meaning: "Malted chocolate drink",
      phonetic: "mai-loh",
    },
  },
};

const MODIFIER_CHIPS: Record<string, EtymologyChip> = {
  O: {
    token: "O",
    origin: "Hokkien",
    meaning: "Black — no milk (sugar included unless Kosong)",
    phonetic: "oh",
  },
  C: {
    token: "C",
    origin: "Hainanese / Local",
    meaning: "Carnation evaporated milk + sugar",
    phonetic: "see",
  },
  Kosong: {
    token: "Kosong",
    origin: "Malay",
    meaning: "Zero sugar",
    phonetic: "koh-song",
  },
  "Siew Dai": {
    token: "Siew Dai",
    origin: "Hokkien",
    meaning: "Less sweet",
    phonetic: "syew dye",
  },
  "Gah Dai": {
    token: "Gah Dai",
    origin: "Hokkien",
    meaning: "Extra sweet / more condensed milk",
    phonetic: "gah dye",
  },
  Gao: {
    token: "Gao",
    origin: "Hokkien",
    meaning: "Thick, extra strong brew",
    phonetic: "gow",
  },
  Po: {
    token: "Po",
    origin: "Hokkien",
    meaning: "Thin, lighter & more water",
    phonetic: "poh",
  },
  "Di Lo": {
    token: "Di Lo",
    origin: "Hokkien",
    meaning: "Pure brew, zero added water",
    phonetic: "dee loh",
  },
  Peng: {
    token: "Peng",
    origin: "Hokkien",
    meaning: "Iced / cold",
    phonetic: "peng",
  },
  "Pua Sio": {
    token: "Pua Sio",
    origin: "Hokkien",
    meaning: "Lukewarm (half-hot)",
    phonetic: "pwah syoh",
  },
  Dabao: {
    token: "Dabao",
    origin: "Cantonese",
    meaning: "Takeaway (iconic plastic bag with red string)",
    phonetic: "dah-bow",
  },
};

export function buildCanonicalOrder(spec: KopiOrderSpec): {
  canonicalOrder: string;
  phoneticGuide: string;
  etymology: EtymologyChip[];
} {
  const parts: string[] = [];
  const phonetics: string[] = [];
  const etymology: EtymologyChip[] = [];

  const baseInfo = BASE_LABELS[spec.base];
  parts.push(baseInfo.label);
  phonetics.push(baseInfo.phonetic);
  etymology.push(baseInfo.chip);

  if (spec.milk === "none") {
    parts.push("O");
    phonetics.push("oh");
    etymology.push(MODIFIER_CHIPS.O);
  } else if (spec.milk === "evaporated") {
    parts.push("C");
    phonetics.push("see");
    etymology.push(MODIFIER_CHIPS.C);
  }

  if (spec.strength === "gao") {
    parts.push("Gao");
    phonetics.push("gow");
    etymology.push(MODIFIER_CHIPS.Gao);
  } else if (spec.strength === "po") {
    parts.push("Po");
    phonetics.push("poh");
    etymology.push(MODIFIER_CHIPS.Po);
  } else if (spec.strength === "di_lo") {
    parts.push("Di Lo");
    phonetics.push("dee loh");
    etymology.push(MODIFIER_CHIPS["Di Lo"]);
  }

  if (spec.sweetness === "kosong") {
    parts.push("Kosong");
    phonetics.push("koh-song");
    etymology.push(MODIFIER_CHIPS.Kosong);
  } else if (spec.sweetness === "siew_dai") {
    parts.push("Siew Dai");
    phonetics.push("syew dye");
    etymology.push(MODIFIER_CHIPS["Siew Dai"]);
  } else if (spec.sweetness === "gah_dai") {
    parts.push("Gah Dai");
    phonetics.push("gah dye");
    etymology.push(MODIFIER_CHIPS["Gah Dai"]);
  }

  if (spec.temperature === "peng") {
    parts.push("Peng");
    phonetics.push("peng");
    etymology.push(MODIFIER_CHIPS.Peng);
  } else if (spec.temperature === "pua_sio") {
    parts.push("Pua Sio");
    phonetics.push("pwah syoh");
    etymology.push(MODIFIER_CHIPS["Pua Sio"]);
  }

  let canonicalOrder = parts.join(" ");
  let phoneticGuide = phonetics.join(" ");

  if (spec.serving === "dabao") {
    canonicalOrder += ", Dabao";
    phoneticGuide += ", dah-bow";
    etymology.push(MODIFIER_CHIPS.Dabao);
  }

  return { canonicalOrder, phoneticGuide, etymology };
}

export function computeCupLayers(spec: KopiOrderSpec): CupLayerVisuals {
  const baseColorMap: Record<DrinkBase, string> = {
    kopi: spec.milk === "none" ? "#26140A" : "#3B2314",
    teh: spec.milk === "none" ? "#7C2D12" : "#B85D2B",
    yuan_yang: spec.milk === "none" ? "#4A1F10" : "#6E351A",
    milo: "#4A2717",
  };

  let milkFillPct = 0;
  let milkColor = "transparent";
  if (spec.milk === "condensed") {
    milkColor = "#F3D38C"; // rich condensed milk gold
    milkFillPct = spec.sweetness === "gah_dai" ? 26 : spec.sweetness === "siew_dai" ? 12 : 19;
  } else if (spec.milk === "evaporated") {
    milkColor = "#F7E7CE"; // silky evaporated milk cream
    milkFillPct = 18;
  }

  let waterFillPct = 14;
  let baseFillPct = 62;

  if (spec.strength === "di_lo") {
    waterFillPct = 0;
    baseFillPct = 82 - milkFillPct;
  } else if (spec.strength === "gao") {
    waterFillPct = 6;
    baseFillPct = 76 - milkFillPct;
  } else if (spec.strength === "po") {
    waterFillPct = 28;
    baseFillPct = 54 - milkFillPct;
  } else {
    waterFillPct = 14;
    baseFillPct = 68 - milkFillPct;
  }

  if (spec.temperature === "peng") {
    baseFillPct = Math.max(30, baseFillPct - 8);
  }

  const sweetnessDots =
    spec.sweetness === "kosong"
      ? 0
      : spec.sweetness === "siew_dai"
        ? 1
        : spec.sweetness === "normal"
          ? 2
          : 3;

  const milkDesc =
    spec.milk === "none"
      ? "No milk"
      : spec.milk === "evaporated"
        ? "Evaporated milk"
        : "Condensed milk";

  const tempDesc =
    spec.temperature === "peng"
      ? "Iced"
      : spec.temperature === "pua_sio"
        ? "Lukewarm"
        : "Hot";

  return {
    vessel: spec.serving === "dabao" ? "dabao" : "cup",
    baseColor: baseColorMap[spec.base],
    baseFillPct: Math.max(20, Math.min(85, baseFillPct)),
    milkType: spec.milk,
    milkColor,
    milkFillPct,
    waterFillPct,
    hasIce: spec.temperature === "peng",
    hasSteam: spec.temperature === "hot",
    sweetnessDots,
    summaryLabel: `${tempDesc} • ${milkDesc} • ${spec.serving === "dabao" ? "Takeaway Bag" : "Porcelain Cup"}`,
  };
}

/**
 * Deterministic validation of a structured KopiOrderSpec.
 */
export function validateKopiSpec(spec: KopiOrderSpec): ValidatedKopiOrder {
  const conflicts: GrammarConflict[] = [];

  // Classic Singapore kopitiam trap: plain Kopi/Teh/Yuan Yang uses sweetened condensed milk,
  // so ordering "Kopi Kosong" without O or C is contradictory.
  if (spec.milk === "condensed" && spec.sweetness === "kosong" && spec.base !== "milo") {
    const baseName = BASE_LABELS[spec.base].label;
    conflicts.push({
      code: "CONDENSED_MILK_KOSONG_TRAP",
      label: "Condensed Milk + Kosong",
      message: `Standard ${baseName} uses sweetened condensed milk, so it cannot be completely sugar-free (Kosong).`,
      uncleQuip: `Eh, normal ${baseName} got condensed milk already sweet lah! Want zero sugar must say "${baseName} O Kosong" or "${baseName} C Kosong"!`,
      suggestedFix: `${baseName} C Kosong`,
    });
  }

  const { canonicalOrder, phoneticGuide, etymology } = buildCanonicalOrder(spec);
  const cupLayers = computeCupLayers(spec);

  return {
    isValid: conflicts.length === 0,
    canonicalOrder,
    phoneticGuide,
    spec,
    conflicts,
    etymology,
    cupLayers,
  };
}

/**
 * Deterministic parser & conflict detector for raw kopitiam order text
 * (e.g., user speech transcribed by Gemini Audio or manual input).
 * Explicitly catches impossible combos like "Kopi O C", "Kopi O with milk",
 * "Kopi Kosong Gah Dai", "Kopi Gao Po", "Kopi Peng Pua Sio".
 */
export function parseAndValidateKopiString(rawInput: string): ValidatedKopiOrder {
  const normalized = rawInput
    .toLowerCase()
    .replace(/\[[^\]]*\]|\([^)]*\)/g, " ")
    .replace(/[-_,./!?]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const hasRecognizableKopiWord =
    /\b(kopi|coffee|teh|tea|yuan\s*yang|cham|milo|peng|bing|kosong|siew\s*dai|siu\s*dai|gah\s*dai|gao|po|di\s*lo|pua\s*sio|dabao|tabao|tapau)\b/.test(
      normalized
    );

  if (!normalized || /^(inaudible|silence|noise|uh+|um+|ah+|eh+)$/.test(normalized) || !hasRecognizableKopiWord) {
    const fallbackSpec: KopiOrderSpec = {
      base: "kopi",
      milk: "condensed",
      sweetness: "normal",
      strength: "normal",
      temperature: "hot",
      serving: "here",
    };
    const { canonicalOrder, phoneticGuide, etymology } = buildCanonicalOrder(fallbackSpec);
    return {
      isValid: false,
      canonicalOrder,
      phoneticGuide,
      spec: fallbackSpec,
      conflicts: [
        {
          code: "INAUDIBLE_OR_EMPTY",
          label: "Unclear / Silence",
          message: "No clear kopitiam drink order was heard.",
          uncleQuip: "Eh, Uncle cannot hear you lah! Speak louder and say your drink clearly!",
        },
      ],
      etymology,
      cupLayers: computeCupLayers(fallbackSpec),
    };
  }

  // Detect base drink
  let base: DrinkBase = "kopi";
  if (/\b(yuan\s*yang|cham)\b/.test(normalized)) {
    base = "yuan_yang";
  } else if (/\b(teh|tea)\b/.test(normalized)) {
    base = "teh";
  } else if (/\bmilo\b/.test(normalized)) {
    base = "milo";
  } else if (/\b(kopi|coffee)\b/.test(normalized)) {
    base = "kopi";
  }

  // Detect milk tokens
  const hasO = /\bo\b/.test(normalized);
  const hasC = /\b(c|si|see)\b/.test(normalized);
  const mentionsMilk = /\b(with milk|add milk|milk|oat milk|condensed|evaporated|latte)\b/.test(
    normalized
  );

  // Detect sweetness tokens
  const hasKosong = /\b(kosong|no sugar|zero sugar|sugarless)\b/.test(normalized);
  const hasSiewDai = /\b(siew\s*dai|siu\s*dai|less sweet|less sugar)\b/.test(normalized);
  const hasGahDai = /\b(gah\s*dai|ga\s*dai|extra sweet|more sweet|more sugar)\b/.test(normalized);

  // Detect strength tokens
  const hasGao = /\b(gao|gau|thick|strong)\b/.test(normalized);
  const hasPo = /\b(po|poh|thin|weak|watery)\b/.test(normalized);
  const hasDiLo = /\b(di\s*lo|dilo|no water|pure)\b/.test(normalized);

  // Detect temperature tokens
  const hasPeng = /\b(peng|bing|ice|iced|cold)\b/.test(normalized);
  const hasPuaSio = /\b(pua\s*sio|lukewarm|half hot)\b/.test(normalized);

  // Detect serving tokens
  const hasDabao = /\b(dabao|da\s*bao|tabao|tapau|takeaway|take\s*away|packet|bag)\b/.test(
    normalized
  );

  const conflicts: GrammarConflict[] = [];
  const baseName = BASE_LABELS[base].label;

  // 1. O + C conflict
  if (hasO && hasC) {
    conflicts.push({
      code: "O_AND_C_CONFLICT",
      label: "O + C Conflict",
      message: `"O" means black (no milk) while "C" means evaporated milk — you can't order both at once.`,
      uncleQuip: `Aiyoh! "${baseName} O C" how to make?! O is no milk, C is evaporated milk lah! Pick one only!`,
      suggestedFix: `${baseName} C`,
    });
  } else if (hasO && mentionsMilk) {
    // 2. O + explicit "with milk" conflict (the signature demo moment!)
    conflicts.push({
      code: "O_WITH_MILK_CONFLICT",
      label: "O + Milk Conflict",
      message: `"${baseName} O" means black without milk. Asking for milk contradicts "O".`,
      uncleQuip: `Aiyoh! ${baseName} O means NO milk lah! If you want evaporated milk, say "${baseName} C". Condensed milk just say "${baseName}"!`,
      suggestedFix: `${baseName} C`,
    });
  }

  // 3. Sweetness conflicts
  const sweetnessCount = [hasKosong, hasSiewDai, hasGahDai].filter(Boolean).length;
  if (sweetnessCount > 1) {
    conflicts.push({
      code: "SWEETNESS_CONFLICT",
      label: "Sweetness Conflict",
      message: `Cannot combine multiple sweetness modifiers (${[
        hasKosong ? "Kosong" : null,
        hasSiewDai ? "Siew Dai" : null,
        hasGahDai ? "Gah Dai" : null,
      ]
        .filter(Boolean)
        .join(" + ")}).`,
      uncleQuip: `Wah, you want sweet or no sweet leh? Cannot mix Kosong, Siew Dai, and Gah Dai together lah!`,
      suggestedFix: hasKosong ? `${baseName} O Kosong` : `${baseName} Siew Dai`,
    });
  }

  // 4. Strength conflicts
  const strengthCount = [hasGao, hasPo, hasDiLo].filter(Boolean).length;
  if (strengthCount > 1) {
    conflicts.push({
      code: "STRENGTH_CONFLICT",
      label: "Strength Conflict",
      message: `Cannot combine conflicting brew strengths (${[
        hasGao ? "Gao" : null,
        hasPo ? "Po" : null,
        hasDiLo ? "Di Lo" : null,
      ]
        .filter(Boolean)
        .join(" + ")}).`,
      uncleQuip: `Eh, thick or thin? Cannot order Gao and Po at the same time lah, uncle's brain jam already!`,
      suggestedFix: hasGao ? `${baseName} Gao` : `${baseName} Po`,
    });
  }

  // 5. Temperature conflicts
  if (hasPeng && hasPuaSio) {
    conflicts.push({
      code: "TEMPERATURE_CONFLICT",
      label: "Temperature Conflict",
      message: `Cannot combine "Peng" (iced) with "Pua Sio" (lukewarm).`,
      uncleQuip: `Iced or lukewarm? Peng is ice, Pua Sio is warm-warm — choose one lah!`,
      suggestedFix: `${baseName} Peng`,
    });
  }

  // Resolve best-effort spec
  const milk: MilkStyle = hasC ? "evaporated" : hasO ? "none" : "condensed";
  const sweetness: Sweetness = hasKosong
    ? "kosong"
    : hasSiewDai
      ? "siew_dai"
      : hasGahDai
        ? "gah_dai"
        : "normal";
  const strength: Strength = hasDiLo
    ? "di_lo"
    : hasGao
      ? "gao"
      : hasPo
        ? "po"
        : "normal";
  const temperature: Temperature = hasPeng ? "peng" : hasPuaSio ? "pua_sio" : "hot";
  const serving: ServingStyle = hasDabao ? "dabao" : "here";

  const spec: KopiOrderSpec = {
    base,
    milk,
    sweetness,
    strength,
    temperature,
    serving,
  };

  // Also check condensed milk + kosong trap if no O/C conflict already covers it
  if (milk === "condensed" && sweetness === "kosong" && base !== "milo") {
    conflicts.push({
      code: "CONDENSED_MILK_KOSONG_TRAP",
      label: "Condensed Milk + Kosong",
      message: `Standard ${baseName} uses sweetened condensed milk, so it cannot be completely sugar-free (Kosong).`,
      uncleQuip: `Eh, normal ${baseName} got condensed milk already sweet lah! Want zero sugar must say "${baseName} O Kosong" or "${baseName} C Kosong"!`,
      suggestedFix: `${baseName} C Kosong`,
    });
  }

  const { canonicalOrder, phoneticGuide, etymology } = buildCanonicalOrder(spec);
  const cupLayers = computeCupLayers(spec);

  return {
    isValid: conflicts.length === 0,
    canonicalOrder,
    phoneticGuide,
    spec,
    conflicts,
    etymology,
    cupLayers,
  };
}
