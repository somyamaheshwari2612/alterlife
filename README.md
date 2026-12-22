# ALTER LIFE

*Enter with a problem. Leave with a story.*

**Play live:** https://alterlife-game.vercel.app/

A Gothic obsidian & molten-gold, 10-turn-per-Act interactive situation simulator that turns a real-life problem into a replayable, living narrative game — expandable up to **5 Acts (50 turns)**. Built for **Larpathon (December 22, 2026)**.

---

## What It Does
Describe a real-life situation, pick how you feel now (`Feeling Now`), how you want to feel (`Want to Feel`), and your simulation pace (`Chill` / `Balanced` / `Chaotic`) — or click an instant-demo chip to launch immediately. You navigate 10-turn chapters inside a living pixel-art Gothic scene, managing **TIME**, **ENERGY**, and **STABILITY** (`0–100`) through three consequential choices per turn (plus optional custom **Wildcard** moves). Each Act ends with an ending archetype, hidden behavioural tag reveal, notable delayed consequence, and emotional journey summary — and you can either replay or **Continue to the Next Act (+10 turns)** up to **Turn 50**.

### Problem & Solution (Devpost)
People stuck in high-pressure real-life dilemmas (launches, exams, money, conflict, burnout) often spiral without a safe way to rehearse tradeoffs and see how today's habits compound later. **ALTER LIFE** turns any user-entered problem into a replayable, Gothic pixel-art simulation where AI personalises and streams the narrative while deterministic JavaScript tracks resources, delayed echoes, hidden decision patterns, and emotional trajectory across up to 5 Acts (50 turns).

---

## Gameplay Steps (Player Flow)
1. **Title Screen:**
   - Type your own problem **or** click one of 3 one-click demo chips (`Nobody is visiting my project.`, `Three exams in 48 hours.`, `Hostel curfew versus a hackathon sprint.`).
   - Optionally explore the 4 hover-opening Gothic doors flanking the title screen.
   - Choose `Feeling Now → Want to Feel` and pace (`Chill` / `Balanced` / `Chaotic`), then click **`BEGIN SIMULATION →`** (or **`Skip setup · instant demo`**).
2. **Game Start (Personalisation + Setup):**
   - Calls `POST /api/personalise` once to classify the situation, score initial pressure, and personalise the scenario narrative.
   - Initializes deterministic starting resources, keeps **Turn 1** (hook) and **Turn 10** (climax) fixed, and **Fisher-Yates shuffles Turns 2–9** so every run feels fresh.
   - If `/api/personalise` fails, times out (`8000ms`), hits a rate cap, or runs offline without `GEMINI_API_KEY`, the game silently switches to the matching local template and shows the exact HUD badge **`STANDARD SCENARIO`** (versus **`PERSONALISED`** when AI succeeds) — printing the reason via `console.warn` / `console.error`.
3. **Turn Loop (`ACT I · T1/10` → `T10/10`):**
   - Watch the Gothic arched-window sky shift through **Dawn → Morning → Midday → Afternoon → Golden Hour → Sunset → Night → Midnight → First Light** as turns progress (and hover/click the patrolling character for a flick easter egg!).
   - Read the current event and choose **one of three action cards** — *or* open **`Or write your own move (Wildcard)`** to submit a custom action.
   - **Immediate JS effects:** `TIME`, `ENERGY`, and `STABILITY` update and clamp deterministically to `[0, 100]` immediately.
   - **Delayed Echoes:** Some choices queue future effects (`+ Echo Queued · Turn N`) that trigger turns later with a toast banner and resource/progress impact.
   - **Live AI Next Turn:** When in AI mode, `POST /api/next-turn` streams the next event directly into the `EVENT X OF Y` panel word-by-word via `@google/genai` (`ai.chats.create` + `sendMessageStream`) and parses 3 clamped choice cards from the trailing `---CHOICES_JSON---` block.
4. **Act Ending (`ACT I`–`V`):**
   - View your **Ending Archetype**, **Objective Progress %**, final resources, **Emotional Journey** (`Start → Turn 5 → Finish` vs. desired feeling), **Dominant Decision Pattern** (previously hidden tags revealed), **Notable Delayed Consequence**, and scrollable decision log.
   - Choose:
     - **`CONTINUE STORY (+10 TURNS) →`** (available through Act IV; advances to `ACT II · T11/20` … `ACT V · T41/50`, grants **`ENERGY +15` / `STABILITY +10`** breathing room, carries over echoes/tags, and appends the Act summary to `chapterSummary`). At Turn 50, shows **`FINALE · 50/50 TURNS REACHED`**.
     - **`Replay from Start`** (fresh run with the same inputs and newly shuffled Turns 2–9).
     - **`Back to start`** (return to the title screen, where recent runs persist in `localStorage`).

---

## System Workflow

```mermaid
flowchart LR
    A["Landing Screen (Problem, Emotions, Pace)"] --> B["POST /api/personalise"]
    B -->|"gemini-embedding-2 + gemini-decision-2 + gemini-3.5-flash-lite"| C["Personalised Scenario"]
    B -->|"Timeout / Rate Limit / Offline Fallback"| D["Local Template (5 Categories)"]
    C --> E["engine.ts: Shuffle Turns 2–9 & Start ACT I"]
    D --> E
    E --> F["Player Picks 1 of 3 Actions (or Wildcard)"]
    F -->|"Immediate JS Math"| G["Clamp TIME / ENERGY / STABILITY + Echoes + Tags"]
    F -.->|"Optional Custom Move"| W["POST /api/wildcard"]
    W --> G
    G -->|"Turn < maxTurns (AI Mode)"| H["POST /api/next-turn (Streaming @google/genai)"]
    H -->|"Word-by-word Prose + Clamped Choices"| F
    H -.->|"Fallback on Error"| F
    G -->|"Turn === maxTurns"| I["Ending Screen (Archetype + Journey + Tags)"]
    I -->|"maxTurns < 50: Continue (+10 Turns)"| J["Next Act (ENERGY +15, STABILITY +10, chapterSummary)"]
    J --> F
```

---

## Our Twist
- **AI tells the story. JavaScript owns the game.** All resource math, clamping, delayed echoes, hidden tags, emotional state tracking, and ending archetypes run deterministically in `src/game/engine.ts`.
- **Hybrid multi-turn streaming:** Combines upfront 3-model classification/personalisation with live word-by-word streaming turns via `@google/genai`, plus optional **Wildcard** moves where players type their own action.
- **No forced happy ending & expandable Acts:** You can hit the objective burned out or miss it while staying steady — and keep the story going up to 5 Acts (50 turns) with continuity via `chapterSummary`.

---

## AI Mode (3-Model Pipeline + Streaming)
All Gemini calls run server-side in Vercel serverless functions (`GEMINI_API_KEY` is never exposed to the browser):
- **`POST /api/personalise`** (`api/personalise.ts`, `8000ms` timeout, full error logging with `debugReason`):
  1. **`gemini-embedding-2`** — embeds `problemText` and runs cosine similarity against cached anchor vectors for all 5 categories (`business`, `academic`, `financial`, `relationship`, `overwhelm`).
  2. **`gemini-decision-2`** (`v1beta`) — calibrates category selection and initial pressure/volatility (`0–100`), running in parallel with embeddings.
  3. **`gemini-3.5-flash-lite`** (`GEMINI_MODEL`) — returns structured JSON narrative overrides (`scenarioTitle`, `protagonistName`, `introLine`, `emotionShiftLabel`, and 10 turn title/description pairs).
- **`POST /api/next-turn`** (`api/next-turn.js`, `@google/genai` SDK):
  - Multi-turn chat (`ai.chats.create` + `sendMessageStream`) with `Content-Type: text/plain; charset=utf-8` and `res.flushHeaders()` for immediate streaming.
  - Passes `chapterSummary` in `systemInstruction` plus only the **most recent 10 messages** of `chatHistory` to stay fast all the way to Turn 50.
  - Ends with `---CHOICES_JSON---` and 3 choices strictly validated & clamped in JS.
- **`POST /api/wildcard`** (`api/wildcard.ts`):
  - Scores any custom player move with `gemini-decision-2` into bounded `{ timeDelta, energyDelta, stabilityDelta, progressDelta, outcomeTone }`, and narrates the result in one concise sentence with `gemini-3.5-flash-lite`.
- **Deterministic fallback:** Every endpoint falls back cleanly offline, on timeout, on rate limits, or on malformed JSON — logging diagnostics (`console.error` server-side, `console.warn` client-side) so gameplay never breaks.

---

## Free Models Used & Rate Caps
Enforced server-side per warm serverless instance (sliding 60s RPM/TPM window, UTC day RPD window):

| Model | Role | RPM | RPD | TPM |
| :--- | :--- | :--- | :--- | :--- |
| `gemini-embedding-2` | Semantic category matching (cached anchors) | `100` | `1,000` | `30,000` |
| `gemini-decision-2` | Classification, pressure & wildcard scoring | `200` | `10,000` | `50,000` |
| `gemini-3.5-flash-lite` | Personalisation, live streaming turns & wildcard narration | `14` | `500` | `250,000` |

*(Note: in-memory limits apply per warm instance; pair with Google AI Studio dashboard quotas for global hard caps.)*

---

## Scoring & Mechanics
All logic lives deterministically in `src/game/engine.ts`:
- **Resources (`0–100`):** `TIME`, `ENERGY`, and `STABILITY` are clamped to `[0, 100]` after each turn's immediate effects and triggered echoes.
- **Difficulty / Pace scaling:** `Chill` (`easy`: `+10` start, `0.85×` negative deltas), `Balanced` (`normal`: base values), `Chaotic` (`hard`: `-10` start, `1.15×` negative deltas).
- **Critical-state rule:** Hitting `0` never ends an Act prematurely — it logs a warning and applies mild spillover pressure (`-4` to `STABILITY` or `ENERGY`).
- **Stability bar coloring:** Muted sage (`#5E7A62`) when `> 40`, antique gold (`#C29B48`) at `36–40`, blood-red (`#C92A35`) only when `≤ 35`.
- **Delayed Consequences ("Echoes"):** Choices with `delayedEffect` queue forward-clamped echoes that fire on later turns with toast banners and resource/progress deltas.
- **Hidden Behavioural Tags:** Accumulates `grind`, `avoidance`, `boundary`, and `risk` invisibly during play; reveals the dominant decision pattern at the ending.
- **Emotional Journey:** Deterministic internal state score recording `Start → Turn 5 → Finish` vs. `Want to Feel` (`closer`, `away`, or `unexpected`).
- **6 Ending Archetypes:** *The Unexpected Comeback*, *The Burnout Machine*, *The Perfectionist Trap*, *The Relentless Builder*, *The Boundary Setter*, and *The Strategic Survivor*.

---

## How Scenarios & Logic Are Checked
- **5 Complete Local Templates** (`src/scenarios/`):
  - `business` — *The Empty Storefront*
  - `academic` — *Three Exams, 48 Hours*
  - `financial` — *The Thin Margin*
  - `relationship` — *The Unsaid Thing*
  - `overwhelm` — *Too Many Fires*
- **Strict TypeScript & Schema Validation:** `npm run typecheck`, `npm run build`, strict `tsc` checks on `api/*.ts`, and `node --check api/next-turn.js`. All AI payloads are strictly validated and deltas clamped before touching game state.
- **Automated Simulation Sweeps:** Verified 15 full 10-turn runs (all 5 categories × 3 strategies) ensuring 10 turns/Act, exactly 3 actions/turn, resources always in `[0, 100]`, echoes firing forward, and distinct ending variety.

---

## Visual & Interactive Details
- **Palette:** Warm obsidian (`#090708`), charcoal velvet (`#130F10`), antique bronze (`#8C6A32`), molten gold (`#D4AF5A`), parchment (`#E6DCC8`), velvet blood-red (`#9E1B24`), crimson alert (`#C92A35`), and muted sage (`#5E7A62`).
- **Typography:** `Cinzel Decorative` (main `ALTER LIFE` title & ending archetype headings only), `Cinzel` (`BEGIN SIMULATION →`, HUD wordmark, event titles), `Lora` (narrative, subtitle, input, chips, dropdowns), `JetBrains Mono` (HUD tags, Act/turn counters, resource bars, pills).
- **Atmospheric Touches:** Full-bleed Gothic colonnade with 4 hover-opening 3D double-panel doors revealing cryptic whispers, animated flipping hourglass, flickering candle, live day/night arched-window scene with category props, patrolling pixel character with emotion/alert speech bubbles and hover/click flick easter egg, custom Gothic dropdowns, and themed scrollbars.

---

## Known Limits
- Streaming turns and AI personalisation require `GEMINI_API_KEY` (and running via `vercel dev` locally or deployed on Vercel); plain `npm run dev` runs cleanly on the deterministic local templates.
- In-memory serverless rate caps apply per warm instance rather than globally across cold starts.
- No accounts, cloud sync, multiplayer, or database — recent runs are stored locally in `localStorage` (up to 8 entries).
- Not therapy, diagnosis, or professional financial/legal/medical advice.

---

## Local Development & Deployment
```bash
npm install
# UI only (offline deterministic fallback):
npm run dev

# Full stack including /api/personalise, /api/next-turn, /api/wildcard:
vercel dev
```

Copy `.env.example` to `.env` (and add the same variables in Vercel → Project Settings → Environment Variables):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Never prefix `GEMINI_API_KEY` with `VITE_`.
