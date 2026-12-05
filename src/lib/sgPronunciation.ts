/**
 * Singapore Multilingual Hawker & Kopitiam Phonetic Pronunciation Engine.
 *
 * Standard TTS models mispronounce Hokkien, Teochew, Cantonese, Hainanese, Malay,
 * Tamil/Indian-Muslim, and Peranakan food terms using American/British English rules
 * (e.g. reading "Siew" as "Soo", "Chai" as "Tea", "Pok" as "Poke", "Bungkus" as "Bung-cuss",
 * "Thosai" as "Tho-sigh", "C" in "Kopi C" as a consonant, or "O" as "Zero").
 *
 * This deterministic lexicon converts 65+ Singaporean dishes, drinks, and stall modifiers
 * into syllable-accurate Singapore phonetic respellings calibrated for neural/Gemini TTS.
 */

export interface PhoneticRule {
  pattern: RegExp;
  replacement: string;
  origin: string;
}

// Ordered longest-phrase-first so multi-word terms match before single tokens
export const SG_PHONETIC_RULES: PhoneticRule[] = [
  // ── Kopitiam Drinks & Modifiers ──
  { pattern: /\byuan\s+yang\b/gi, replacement: "yuen yahng", origin: "Cantonese" },
  { pattern: /\bsiew\s+dai\b/gi, replacement: "syew dye", origin: "Hokkien" },
  { pattern: /\bsiu\s+dai\b/gi, replacement: "syew dye", origin: "Cantonese" },
  { pattern: /\bgah\s+dai\b/gi, replacement: "gah dye", origin: "Hokkien" },
  { pattern: /\bpua\s+sio\b/gi, replacement: "pwah syoh", origin: "Hokkien" },
  { pattern: /\bdi\s+lo\b/gi, replacement: "dee loh", origin: "Hokkien" },
  { pattern: /\bsiew\s+bing\b/gi, replacement: "syew bing", origin: "Hokkien" },
  { pattern: /\bkopi\s+o\b/gi, replacement: "koh-pee oh", origin: "Malay/Hokkien" },
  { pattern: /\bkopi\s+c\b/gi, replacement: "koh-pee see", origin: "Malay/Hainanese" },
  { pattern: /\bteh\s+o\b/gi, replacement: "teh oh", origin: "Hokkien" },
  { pattern: /\bteh\s+c\b/gi, replacement: "teh see", origin: "Hokkien/Hainanese" },
  { pattern: /\bteh\s+tarik\b/gi, replacement: "teh tah-reek", origin: "Malay" },
  { pattern: /\bteh\s+halia\b/gi, replacement: "teh hah-lee-ah", origin: "Malay" },
  { pattern: /\bair\s+bandung\b/gi, replacement: "ah-yer bahn-doong", origin: "Malay" },
  { pattern: /\bbandung\b/gi, replacement: "bahn-doong", origin: "Malay" },
  { pattern: /\bkopi\b/gi, replacement: "koh-pee", origin: "Malay" },
  { pattern: /\bteh\b/gi, replacement: "teh", origin: "Hokkien" },
  { pattern: /\bmilo\b/gi, replacement: "my-loh", origin: "Local" },
  { pattern: /\bkosong\b/gi, replacement: "koh-song", origin: "Malay" },
  { pattern: /\bpeng\b/gi, replacement: "peng", origin: "Hokkien" },
  { pattern: /\bgao\b/gi, replacement: "gow", origin: "Hokkien" },
  { pattern: /\bdabao\b/gi, replacement: "dah-bow", origin: "Cantonese" },
  { pattern: /\btapau\b/gi, replacement: "tah-pow", origin: "Cantonese" },

  // ── Hokkien & Teochew Hawker Dishes ──
  { pattern: /\bchar\s+kway\s+teow\b/gi, replacement: "chah kway tyow", origin: "Hokkien/Teochew" },
  { pattern: /\bkway\s+teow\b/gi, replacement: "kway tyow", origin: "Teochew" },
  { pattern: /\bbak\s+chor\s+mee\b/gi, replacement: "bahk chaw mee", origin: "Teochew" },
  { pattern: /\bmee\s+pok\s+tah\b/gi, replacement: "mee pohk tah", origin: "Teochew" },
  { pattern: /\bmee\s+pok\b/gi, replacement: "mee pohk", origin: "Teochew" },
  { pattern: /\bmee\s+kia\b/gi, replacement: "mee kyah", origin: "Teochew" },
  { pattern: /\bhokkien\s+mee\b/gi, replacement: "hoh-kyen mee", origin: "Hokkien" },
  { pattern: /\bchai\s+tow\s+kway\b/gi, replacement: "chye tow kway", origin: "Teochew" },
  { pattern: /\bchwee\s+kueh\b/gi, replacement: "chwee kway", origin: "Teochew" },
  { pattern: /\borh\s+luak\b/gi, replacement: "aw lwahk", origin: "Teochew" },
  { pattern: /\bbak\s+kut\s+teh\b/gi, replacement: "bahk koot teh", origin: "Hokkien/Teochew" },
  { pattern: /\byou\s+tiao\b/gi, replacement: "yoh tyow", origin: "Mandarin" },
  { pattern: /\bkway\s+chap\b/gi, replacement: "kway chahp", origin: "Teochew" },
  { pattern: /\bchar\s+siew\b/gi, replacement: "chah syew", origin: "Cantonese" },
  { pattern: /\bwanton\s+mee\b/gi, replacement: "wahn-tahn mee", origin: "Cantonese" },
  { pattern: /\bban\s+mian\b/gi, replacement: "bahn myen", origin: "Mandarin" },
  { pattern: /\byong\s+tau\s+foo\b/gi, replacement: "yong tow foo", origin: "Hakka" },
  { pattern: /\bcai\s+png\b/gi, replacement: "tsye png", origin: "Hokkien" },
  { pattern: /\bpopiah\b/gi, replacement: "poh-pyah", origin: "Hokkien" },

  // ── Hokkien / Mandarin Stall Modifiers ──
  { pattern: /\bmai\s+hum\b/gi, replacement: "my hum", origin: "Hokkien" },
  { pattern: /\bgah\s+hum\b/gi, replacement: "gah hum", origin: "Hokkien" },
  { pattern: /\bmai\s+hiam\b/gi, replacement: "my hee-ahm", origin: "Hokkien" },
  { pattern: /\bsiew\s+hiam\b/gi, replacement: "syew hee-ahm", origin: "Hokkien" },
  { pattern: /\bgah\s+hiam\b/gi, replacement: "gah hee-ahm", origin: "Hokkien" },
  { pattern: /\bgah\s+sambal\b/gi, replacement: "gah sahm-bahl", origin: "Hokkien/Malay" },
  { pattern: /\bgah\s+mee\b/gi, replacement: "gah mee", origin: "Hokkien" },
  { pattern: /\bbu\s+yao\s+la\b/gi, replacement: "boo yow lah", origin: "Mandarin" },
  { pattern: /\bshao\s+la\b/gi, replacement: "shao lah", origin: "Mandarin" },
  { pattern: /\bjia\s+la\b/gi, replacement: "jyah lah", origin: "Mandarin" },
  { pattern: /\bjia\s+fan\b/gi, replacement: "jyah fahn", origin: "Mandarin" },
  { pattern: /\bjia\s+mian\b/gi, replacement: "jyah myen", origin: "Mandarin" },
  { pattern: /\bhakka\s+lei\s+cha\b/gi, replacement: "hahk-kah lay chah", origin: "Hakka" },
  { pattern: /\blei\s+cha\b/gi, replacement: "lay chah", origin: "Hakka" },

  // ── Malay & Peranakan Dishes & Modifiers ──
  { pattern: /\bnasi\s+lemak\b/gi, replacement: "nah-see luh-mahk", origin: "Malay" },
  { pattern: /\bnasi\s+padang\b/gi, replacement: "nah-see pah-dahng", origin: "Malay" },
  { pattern: /\bmee\s+rebus\b/gi, replacement: "mee ruh-boos", origin: "Malay" },
  { pattern: /\bmee\s+soto\b/gi, replacement: "mee soh-toh", origin: "Malay" },
  { pattern: /\bsoto\s+ayam\b/gi, replacement: "soh-toh ah-yahm", origin: "Malay" },
  { pattern: /\bayam\s+penyet\b/gi, replacement: "ah-yahm puhn-yet", origin: "Javanese/Malay" },
  { pattern: /\bayam\s+buah\s+keluak\b/gi, replacement: "ah-yahm bwah kuh-lwahk", origin: "Peranakan" },
  { pattern: /\bkatong\s+laksa\b/gi, replacement: "kah-tong lahk-sah", origin: "Peranakan" },
  { pattern: /\blaksa\b/gi, replacement: "lahk-sah", origin: "Peranakan" },
  { pattern: /\bsatay\b/gi, replacement: "sah-tay", origin: "Malay" },
  { pattern: /\bketupat\b/gi, replacement: "kuh-too-paht", origin: "Malay" },
  { pattern: /\blontong\b/gi, replacement: "lon-tong", origin: "Malay" },
  { pattern: /\brendang\b/gi, replacement: "ruhn-dahng", origin: "Malay" },
  { pattern: /\bbegedil\b/gi, replacement: "buh-guh-deel", origin: "Malay" },
  { pattern: /\brojak\b/gi, replacement: "roh-jahk", origin: "Malay" },
  { pattern: /\bsambal\s+belacan\b/gi, replacement: "sahm-bahl buh-lah-chahn", origin: "Malay" },
  { pattern: /\btak\s+nak\s+sambal\b/gi, replacement: "tahk nahk sahm-bahl", origin: "Malay" },
  { pattern: /\btak\s+nak\s+pedas\b/gi, replacement: "tahk nahk puh-dahs", origin: "Malay" },
  { pattern: /\bkurang\s+pedas\b/gi, replacement: "koo-rahng puh-dahs", origin: "Malay" },
  { pattern: /\blebih\s+pedas\b/gi, replacement: "luh-beh puh-dahs", origin: "Malay" },
  { pattern: /\btambah\s+sambal\b/gi, replacement: "tahm-bah sahm-bahl", origin: "Malay" },
  { pattern: /\btambah\s+nasi\b/gi, replacement: "tahm-bah nah-see", origin: "Malay" },
  { pattern: /\bkurang\s+manis\b/gi, replacement: "koo-rahng mah-nees", origin: "Malay" },
  { pattern: /\btak\s+nak\b/gi, replacement: "tahk nahk", origin: "Malay" },
  { pattern: /\btambah\b/gi, replacement: "tahm-bah", origin: "Malay" },
  { pattern: /\bsambal\b/gi, replacement: "sahm-bahl", origin: "Malay" },
  { pattern: /\bbiasa\b/gi, replacement: "byah-sah", origin: "Malay" },
  { pattern: /\bbungkus\b/gi, replacement: "boong-koos", origin: "Malay" },

  // ── Indian & Indian-Muslim (Mamak) Dishes & Modifiers ──
  { pattern: /\broti\s+prata\b/gi, replacement: "roh-tee prah-tah", origin: "Indian-Muslim" },
  { pattern: /\bprata\b/gi, replacement: "prah-tah", origin: "Indian-Muslim" },
  { pattern: /\bnasi\s+briyani\b/gi, replacement: "nah-see bree-yah-nee", origin: "Indian-Muslim" },
  { pattern: /\bbriyani\b/gi, replacement: "bree-yah-nee", origin: "Indian-Muslim" },
  { pattern: /\bbiryani\b/gi, replacement: "beer-yah-nee", origin: "Indian-Muslim" },
  { pattern: /\bmurtabak\b/gi, replacement: "moor-tah-bahk", origin: "Indian-Muslim" },
  { pattern: /\bmee\s+goreng\b/gi, replacement: "mee goh-reng", origin: "Indian-Muslim/Malay" },
  { pattern: /\bthosai\b/gi, replacement: "toh-sai", origin: "Tamil" },
  { pattern: /\bmasala\s+dosa\b/gi, replacement: "mah-sah-lah doh-sah", origin: "Indian" },
  { pattern: /\bvadai\b/gi, replacement: "vah-day", origin: "Tamil" },
  { pattern: /\bsup\s+tulang\b/gi, replacement: "soop too-lahng", origin: "Indian-Muslim" },
  { pattern: /\bkuah\s+banjir\b/gi, replacement: "kwah bahn-jeer", origin: "Malay/Mamak" },
  { pattern: /\bkuah\s+lebih\b/gi, replacement: "kwah luh-beh", origin: "Malay/Mamak" },

  // ── Kuih, Snacks & Traditional Desserts ──
  { pattern: /\bkaya\s+toast\b/gi, replacement: "kah-yah toast", origin: "Kopitiam" },
  { pattern: /\bkueh\s+pie\s+tee\b/gi, replacement: "kway pye tee", origin: "Peranakan" },
  { pattern: /\btutu\s+kueh\b/gi, replacement: "too-too kway", origin: "Local" },
  { pattern: /\bputu\s+piring\b/gi, replacement: "poo-too pee-ring", origin: "Malay" },
  { pattern: /\bondeh\s+ondeh\b/gi, replacement: "on-day on-day", origin: "Malay/Peranakan" },
  { pattern: /\bkueh\s+salat\b/gi, replacement: "kway sah-laht", origin: "Peranakan" },
  { pattern: /\bang\s+ku\s+kueh\b/gi, replacement: "ahng koo kway", origin: "Hokkien" },
  { pattern: /\bkueh\b/gi, replacement: "kway", origin: "Hokkien/Peranakan" },
  { pattern: /\bice\s+kachang\b/gi, replacement: "ice kah-chahng", origin: "Malay/Local" },
  { pattern: /\bais\s+kacang\b/gi, replacement: "ice kah-chahng", origin: "Malay" },
  { pattern: /\bchendol\b/gi, replacement: "chuhn-dohl", origin: "Malay/Peranakan" },
  { pattern: /\bcendol\b/gi, replacement: "chuhn-dohl", origin: "Malay" },
  { pattern: /\bcheng\s+tng\b/gi, replacement: "cheng teng", origin: "Hokkien" },
  { pattern: /\btau\s+huay\b/gi, replacement: "tow hway", origin: "Hokkien" },
];

/**
 * Converts a Singapore food/drink order or Uncle Singlish sentence into a
 * phonetically unambiguous script so TTS models pronounce every local vowel,
 * stop, and particle like a native Singaporean.
 */
export function toSingaporePhoneticScript(rawText: string): string {
  let out = rawText.trim();
  for (const rule of SG_PHONETIC_RULES) {
    out = out.replace(rule.pattern, rule.replacement);
  }
  return out;
}

/**
 * Wraps the text + phonetic hint into a prompt for Gemini Audio TTS
 * (`gemini-3.8-flash-lite-tts`) so it speaks with an authentic, natural
 * Singaporean English (en-SG) cadence without sounding stiff or exaggerated.
 */
export function buildSingaporeGeminiTtsPrompt(
  rawText: string,
  persona: "order" | "uncle" = "order"
): string {
  const phonetic = toSingaporePhoneticScript(rawText);

  if (persona === "uncle") {
    return `Speak ONLY the quoted line in a natural, warm, brisk Singaporean hawker stall owner voice (authentic Singapore English cadence, crisp non-rhotic vowels, natural Singlish particles). Use this exact local pronunciation guide [${phonetic}] where local food words appear: "${rawText}"`;
  }

  return `Speak ONLY the quoted Singapore hawker order clearly, naturally, and confidently like a local Singaporean at a hawker stall (crisp syllable-timed Singapore English cadence). Pronounce it accurately as "${phonetic}": "${phonetic}"`;
}
