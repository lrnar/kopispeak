# KopiSpeak — Project Memory & Build Spec

> **Purpose:** Persistent project memory for any new Antigravity chat started inside `c:\Users\leeyo\Downloads\JustBuildLah`.
> **Obsidian Vault Mirror:** `C:\Users\leeyo\OneDrive\JustBuildLah Obsidian` (keep vault updated with major milestones/decisions).

---

## 1. Event Context & Hard Deadlines
- **Event:** JustBuildLah with Gemini 4 for Everyone (Google Singapore × 65labs)
- **Date:** Saturday, 5 December 2026
- **Hard Submission Cutoff:** **4:00 pm SGT** (Deploy & Submit window: 3:30–4:00 pm SGT)
- **Mandatory Deliverables (All 3 required):**
  1. **Live Google Cloud Run deployment** (HTTPS required for browser mic/camera!)
  2. **Public GitHub repository** with open-source license (`MIT`) and **zero committed API keys**
  3. **Demo video (≤ 3 minutes)** — open first 10s directly on the working UI + Uncle reacting; no intro slides.
- **Target Prizes:**
  - Track Prize ($1,500 1st / $1,000 Runner-up)
  - **$500 Special Award: Best Use of Gemini Audio** *(primary bonus target!)*
  - **$500 Special Award: Best Use of Gemini 4**
- **Official Judging Rubric:**
  1. **Use of Gemini & Google Services** — Show which part Gemini handles and how Google services support it. (Use Flash models to stay within $50 credits.)
  2. **Technical Merit** — Explain a hard part you got working and *how you checked it* (our deterministic `kopiGrammar.ts` validator + unit tests!).
  3. **Execution** — Run the core task all the way through on the deployed Cloud Run project.
  4. **Wow Factor** — Show the surprising/memorable moment and why it matters.
- **Steer Clear Of:** Generic chatbots, simple image analysers, to-do lists, standard dashboards. *KopiSpeak must look and feel like a purpose-built Modern Nanyang Kopitiam app, NEVER a generic chatbox.*

---

## 2. Product Concept & Visual Feel
- **Tagline:** *"From café-speak to kopitiam confidence in 60 seconds."*
- **Visual Style (*Modern Nanyang Kopitiam*):**
  - Background: Kaya Cream / Marble Off-White (`#FAF6EE`)
  - Primary Accent: Kopitiam Porcelain Green (`#1E5631`)
  - Ink / Coffee: Roasted Kopi Brown (`#3B2314`)
  - Highlight / Stamp: Signboard Vermilion Red (`#C83E2B`)
  - Secondary Accent: Condensed Milk Gold (`#E8B968`)
- **Signature UI Component:** An animated, layered **Kopitiam Cup SVG** (traditional green-rimmed porcelain cup for *Here*, or iconic plastic bag with red string for *Dabao*) that dynamically fills with coffee/tea base, condensed/evaporated milk, water level, and ice cubes based on validated grammar parameters.
- **Persona Tone:** Warm, snappy, authentically Singaporean (natural particles like *lah, leh, ah, steady, ok can* — humorous and encouraging, never offensive caricature).

---

## 3. Text Prototype (3 Focused Modes)

### Mode 1: Decode (`Translate & Snap`)
- **Inputs:**
  - Plain English / café order (e.g., *"Iced oat latte, less sweet, takeaway"*) + 1-click demo chips
  - **OR** Camera photo upload of a real kopitiam drink signboard (Gemini Vision extracts available drinks and lets user tap any item)
- **Outputs:**
  - Validated Kopitiam order (`KOPI C SIEW DAI PENG, DABAO`)
  - Phonetic pronunciation guide (`koh-pee see syew dye peng, dah-bow`)
  - Interactive layered `KopiCupSVG`
  - Etymology chips (`Kopi` = Malay/coffee, `C` = Carnation evaporated milk, `Siew Dai` = Hokkien/less sweet, `Peng` = Hokkien/ice, `Dabao` = takeaway)
  - `[Grammar Verified ✓]` badge from deterministic validator
  - CTA button: **Practice with Uncle 🎙️**

### Mode 2: Face the Kopi Uncle (`Live Gemini Audio Roleplay` — The Demo Star)
- **3 Difficulty Levels:**
  1. `☀️ Heartland Auntie` — Patient, slow, helpful
  2. `💼 CBD Rush Uncle` — Fast, 5 people in queue behind you, snappy follow-ups
  3. `🔥 Tiong Bahru Veteran` — Rapid-fire, playful curveballs
- **Loop:**
  1. Uncle greets you in character.
  2. User taps/holds **🎙️ Record Order** and speaks their order aloud (`MediaRecorder` → `audio/webm` or `audio/mp4`).
  3. **Raw audio** is sent directly to **Gemini** (native audio understanding — detects pronunciation, hesitation, phrasing, and order conflicts).
  4. Backend cross-checks what Uncle heard against `kopiGrammar.ts` (e.g., catches `"Kopi O with milk"` conflict!).
  5. Uncle responds **in voice + subtitle** (funny correction or enthusiastic approval) + displays **Live Scorecard** (`Clarity %`, `Phrasing %`, `Confidence %`, `What Uncle Heard`, `Grammar Check`, `1 Tip to Improve`).

### Mode 3: Pocket Order Card (`Real-Stall Fallback`)
- Giant high-contrast kopitiam card displaying the validated order, phonetic cue, and tap-to-hear pronunciation button for real-world stall use.

---

## 4. Technical Architecture & File Plan
- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS) — `output: 'standalone'` for clean Cloud Run Docker builds.
- **SDK:** `@google/genai` (official Google GenAI SDK), using Gemini Flash model (`gemini-2.5-flash` or latest Gemini 4 Flash available on the user's API key — configurable via `GEMINI_MODEL` env var).
- **Planned Project Structure:**
  ```text
  c:\Users\leeyo\Downloads\JustBuildLah\
  ├── PROJECT_MEMORY.md          (this file)
  ├── Dockerfile                 (Cloud Run Node 20 standalone build)
  ├── next.config.ts             (output: 'standalone')
  ├── src/
  │   ├── lib/
  │   │   ├── kopiGrammar.ts     (Deterministic validator, conflict rules, cup layer math, etymology)
  │   │   ├── kopiGrammar.test.ts (Automated unit tests proving "how we checked it")
  │   │   └── gemini.ts          (Google GenAI client + structured schemas)
  │   ├── app/
  │   │   ├── api/decode/route.ts (Text + Signboard Vision -> validated order JSON)
  │   │   ├── api/uncle/route.ts  (Raw Audio -> Gemini Audio eval + Uncle reply + scorecard)
  │   │   ├── page.tsx            (3-mode KopiSpeak UI)
  │   │   └── globals.css         (Modern Nanyang Kopitiam theme)
  │   └── components/
  │       ├── KopiCupSVG.tsx      (Animated porcelain cup / dabao bag SVG)
  │       ├── DecodePanel.tsx     (Text + Camera Signboard decoder)
  │       ├── UncleRoleplay.tsx   (Mic recorder, Uncle avatar/mood, audio playback, scorecard)
  │       └── OrderCard.tsx       (High-contrast pocket flashcard)
  └── LICENSE                    (MIT)
  ```

---

## 5. Key Demo Moment to Nail
1. Open directly on **KopiSpeak** (live on Cloud Run).
2. Type *"Iced latte, less sweet, takeaway"* (or snap a kopitiam board) → live SVG cup animates + `Kopi C Siew Dai Peng, Dabao` appears with `[Grammar Verified ✓]`.
3. Switch to **Face the Kopi Uncle (CBD Rush)** → deliberately say *"Uh... Kopi O with milk?"* → Uncle immediately catches the contradiction in audio (*"Aiyoh! Kopi O means NO milk lah!"*) and grammar check flags `O + Milk Conflict`.
4. Retry cleanly: *"Kopi C Siew Dai Peng, dabao!"* → Uncle cheers + scorecard jumps to 95%.
