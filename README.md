# KopiSpeak ☕🎙️

**From café-speak to kopitiam confidence in 60 seconds.**

Built for the **Google Singapore × 65labs JustBuildLah Gemini 4 Buildathon** — targeting the Track Prize and **Best Use of Gemini Audio**.

---

## What KopiSpeak Does

1. **Decode Mode (`/api/decode`)** — Type any plain café order (e.g. *"Iced oat latte, less sweet, takeaway"*) or snap/upload a real kopitiam signboard photo. Gemini Flash translates it into structured JSON, and our deterministic validator (`src/lib/kopiGrammar.ts`) verifies it against Singapore kopitiam grammar rules, rendering the live animated `KopiCupSVG`, phonetic guide, Hokkien/Malay/Cantonese etymology chips, and `[Grammar Verified ✓]` stamp.
2. **Face the Kopi Uncle (`/api/uncle` — Gemini Audio)** — Pick a stall difficulty (*Heartland Auntie*, *CBD Rush Uncle*, or *Tiong Bahru Veteran*), tap the mic to speak your order aloud, and send **raw audio** directly to Gemini Audio. Uncle catches pronunciation slips, hesitation, and impossible combos (like *"Kopi O with milk?"*), replies in-character with Singlish voice + subtitle, and renders a live scorecard.
3. **Pocket Order Card** — A giant, high-contrast kopitiam flashcard with tap-to-hear audio for real-world stall fallback.

## Technical Merit: Deterministic Kopi Grammar Engine

LLMs can occasionally hallucinate or overlook subtle kopitiam contradictions. `src/lib/kopiGrammar.ts` enforces deterministic rules and computes exact SVG liquid layer math:
- Catches `O + C` and `O + Milk` contradictions (e.g. `"Kopi O with milk"`)
- Catches sweetness conflicts (`Kosong` + `Siew Dai` / `Gah Dai`)
- Catches strength conflicts (`Gao` + `Po` / `Di Lo`)
- Catches temperature conflicts (`Peng` + `Pua Sio`)
- Catches the classic Singapore beginner trap: `Kopi Kosong` (plain Kopi uses sweetened condensed milk!)

Verified with automated Vitest unit tests:
```bash
npm test
```

## Quick Start (Local)

1. Copy `.env.example` to `.env.local` and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
2. Install dependencies and run:
   ```bash
   npm install
   npm test
   npm run dev
   ```
3. Open `http://localhost:3000`.

## Deploy to Google Cloud Run (HTTPS for Mic & Camera)

```bash
gcloud run deploy kopispeak \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY="YOUR_KEY",GEMINI_MODEL="gemini-2.5-flash"
```

## License

MIT — see [LICENSE](./LICENSE).
