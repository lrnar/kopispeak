# KopiSpeak ☕🎙️🍜

**Order like a local in 60 seconds — Singapore's universal Kopitiam & Hawker AI translator and live Gemini 4 Audio coach.**

Built for **JustBuildLah with Gemini 4 for Everyone** (Google Singapore × 65labs) — targeting:
- **Track Prize**
- **Best Use of Gemini 4** (`gemini-4-hydrogen` across text, signboard vision, voice-note transcription, and Uncle audio evaluation)
- **Best Use of Gemini Audio** (raw `MediaRecorder` audio understanding in `/api/uncle` & `/api/transcribe` + native Singaporean speech synthesis via `gemini-3.8-flash-lite-tts` in `/api/tts`)

---

## Live Unified Experience

Everything happens on **one seamless Apple Liquid-Glass canvas** with zero mode clutter:
1. **Universal Singapore Food & Kopi Identification (`/api/decode` & `/api/suggest`)** — Type any café drink or food description, use the **voice-message mic bar** (live voice bars + Tick/Trash → Gemini 4 Audio transcription into editable text), snap a signboard/dish photo, or try the 1-click **Sample Signboard**. Includes a live **Krillion-style fuzzy + Gemini 4 autocorrect popup** above the composer.
2. **Culturally Authentic Localisation + Live Interactive Visuals (`KopiCupSVG` & `HawkerFoodSVG`)** — Dynamically adapts every dish's spice slider, portion phrase, and takeaway word to its Singapore stall culture (*Malay:* `Tak Nak Sambal` / `Kurang Pedas` / `Tambah Sambal` / `Bungkus`; *Indian-Muslim:* `Kuah Banjir` / `Bungkus`; *Hokkien/Teochew:* `Mai Hiam` / `Siew Hiam` / `Gah Hiam` / `Dabao`; *Hainanese/Mandarin:* `Shao La` / `Jia La` / `Dabao`).
3. **Speak Live to Kopi Uncle (`/api/uncle`) & Singaporean TTS (`/api/tts`)** — Sends **raw audio** directly to **Gemini 4** (`gemini-4-hydrogen`), cross-checks Kopi orders against our deterministic `kopiGrammar.ts` validator (catching contradictions like *"Kopi O with milk"* while preserving your target order for an instant retry!), displays `Clarity`, `Phrasing`, and `Confidence` scores, speaks replies in a Singaporean cadence via `gemini-3.8-flash-lite-tts`, and unlocks a high-contrast **Stall Flashcard**.

## Technical Merit: How We Built & Checked the Hard Parts

1. **Deterministic Kopitiam Grammar Engine (`src/lib/kopiGrammar.ts`)** — Catches impossible combos (`Kopi O with milk`, `Kopi O C`, `Kosong + Gah Dai`, `Gao + Po`, `Peng + Pua Sio`, `Kopi Kosong` condensed-milk trap, and silent/inaudible speech) and computes SVG cup liquid ratios.
2. **57-Item Multilingual Singapore Pronunciation Lexicon (`src/lib/sgPronunciation.ts`)** — Deterministic 85-rule phonetic respelling engine across Hokkien, Teochew, Cantonese, Malay, Tamil/Mamak, and Peranakan food terms, verified via automated unit tests AND live Gemini TTS → Gemini Audio ASR round-trip checks.
3. **67 Automated Unit Tests (`npm test`)**:
   - `src/lib/kopiGrammar.test.ts` (9 tests)
   - `src/lib/sgPronunciation.test.ts` (58 tests covering 57 distinct Singaporean items)

## Quick Start

```bash
cp .env.example .env.local
# Add GEMINI_API_KEY in .env.local (defaults to GEMINI_MODEL=gemini-4-hydrogen)
npm install
npm test
npm run dev
```

## License

MIT — see [LICENSE](./LICENSE).
