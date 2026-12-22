# ALTER LIFE

A 2D pixel-art, 10-turn situation simulator that turns a real-life problem into a short, replayable game. Built for **Larpathon (December 22, 2026)**.

## What It Does
Describe a situation, pick how you feel now, how you want to feel, and a difficulty level — or click an instant-demo chip to jump straight into Turn 1. You play through 10 turns with a living pixel-art scene, managing three resources (**TIME**, **ENERGY**, **STABILITY**) by choosing one of three text-based actions per turn. Every run ends with an ending archetype and an emotional journey summary (Start → Turn 5 → Finish vs. desired feeling). You can replay the same scenario with a different strategy, with recent runs saved locally in `localStorage`.

## Our Twist
- **AI personalises narrative. JavaScript owns the game.** Instead of letting an LLM invent mechanics or judge choices turn by turn, **one** API call at game start personalises names, titles, and event flavour onto a deterministic scenario template.
- **Hidden behavioural tags & delayed echoes.** Choices quietly track `grind`, `avoidance`, `boundary`, and `risk`, and some actions queue **echoes** that fire turns later—changing your trajectory in ways that connect directly back to earlier decisions.
- **No forced happy ending.** You can hit the objective completely burned out, or miss it while finding stability—the run lets you judge what "winning" looks like.

## AI Mode
- **Personalisation endpoint (`POST /api/personalise`):** Vercel serverless function running our 3-model pipeline using server-side `GEMINI_API_KEY` (never exposed to the browser):
  1. **`gemini-embedding-2`** — embeds `problemText` and computes cosine similarity against cached anchor vectors for the 5 categories (`business`, `academic`, `financial`, `relationship`, `overwhelm`).
  2. **`gemini-decision-2`** (`v1beta`) — calibrates category selection and scores initial pressure/volatility (`0–100`), falling back cleanly to the semantic match or keyword classifier.
  3. **`gemini-3.5-flash-lite`** (`GEMINI_MODEL`) — returns structured JSON narrative overrides (`scenarioTitle`, `protagonistName`, `introLine`, `emotionShiftLabel`, and all 10 turn title/description pairs).
- **Wildcard endpoint (`POST /api/wildcard`):** Optional on any turn ("Write your own move"). `gemini-decision-2` scores the custom move into bounded `{ timeDelta, energyDelta, stabilityDelta, progressDelta, outcomeTone }`, and `gemini-3.5-flash-lite` narrates the immediate outcome in one concise sentence.
- **Deterministic fallback:** If any call fails, times out (~4 seconds), hits its quota cap, or returns invalid JSON, the game silently falls back to local deterministic logic (`Standard scenario` badge) so gameplay never breaks offline.
- **Safety:** AI never returns executable code, resource names, formulas, therapy, diagnosis, or high-stakes financial/legal/medical advice.

## Scoring
All scoring and ending selection happen deterministically in `src/game/engine.ts`:
- **Resources (0–100):** `TIME`, `ENERGY`, and `STABILITY` are clamped to `[0, 100]` after each turn's immediate effects and triggered delayed echoes.
- **Difficulty scaling:** `easy` adds `+10` starting resources and scales negative deltas by `0.85×`; `hard` subtracts `10` starting resources and scales negative deltas by `1.15×`; `normal` uses base values.
- **Critical-state rule:** Reaching `0` in any resource does **not** abruptly end the run before Turn 10 — it logs a critical warning and applies mild spillover pressure (`-4` to `STABILITY` when `TIME`/`ENERGY` hits `0`; `-4` to `ENERGY` when `STABILITY` hits `0`).
- **Delayed Consequences ("Echoes"):** Certain choices queue future effects (`+ Echo Queued · Turn N`) that trigger deterministically on their target turn with a toast banner and resource/progress impact.
- **Objective Progress:** Computed as achieved progress / intended progress (percentage, capped at `100%` for display) from the scenario's progress rules.
- **Hidden Behavioural Tags:** Cumulative counts of `grind`, `avoidance`, `boundary`, and `risk` stay hidden during the run and reveal your dominant decision pattern at the ending.
- **Emotional Journey & Endings:** An internal deterministic emotional-state score captures Start, Turn 5 midpoint, and Finish alongside your chosen desired emotion (`closer`, `away`, or `unexpected`). Six ending archetypes (*The Unexpected Comeback*, *The Burnout Machine*, *The Perfectionist Trap*, *The Relentless Builder*, *The Boundary Setter*, *The Strategic Survivor*) are chosen from final resources, dominant tag, objective progress, critical turns, and emotional alignment.

## How Scenarios & Logic Are Checked
- **Template invariants:** Each scenario template defines 10 turns with exactly 3 distinct actions per turn, bounded resource deltas, and explicit delayed-effect targets.
- **Schema validation:** API responses from `POST /api/personalise` are strictly validated before merging narrative fields into the selected template; invalid payloads trigger the deterministic fallback.
- **Type & build checks:** `npm run typecheck` and `npm run build` run strict TypeScript checking (`strict`, `noUnusedLocals`, `noUnusedParameters`) before bundling.
- **Manual/E2E verification:** Full 10-turn playthroughs across categories and strategies, plus explicit checks for API timeout/invalid-JSON fallback, resource clamping, delayed echo triggers, and ending variety.

## Free Models Used & Rate Caps
Server-side in-memory caps enforced in `api/_rateLimit.ts` (sliding 60s window for RPM/TPM, UTC day window for RPD; falls back deterministically when hit):
- **`gemini-decision-2`** (`v1beta` classification & wildcard move scoring): `200 RPM` · `10K RPD` · `50K TPM`
- **`gemini-embedding-2`** (semantic cosine-similarity category matcher, anchor vectors cached per warm instance): `100 RPM` · `1K RPD` · `30K TPM`
- **`gemini-3.5-flash-lite`** (`GEMINI_MODEL`, narrative personalisation & wildcard narration): `14 RPM` · `500 RPD` · `250K TPM`
- **Fallback:** Fully deterministic local templates and wildcard heuristics — zero model calls required to play.

*(Note: in-memory serverless rate limits apply per warm instance; pair with Google AI Studio dashboard quotas for global hard caps.)*

## Known Limits
- **Current build (Phase 4 complete):** Full-bleed Gothic Obsidian & Molten Gold UI with `Cinzel Decorative` / `VT323` / `EB Garamond` typography, animated Gothic arched-window day/night scene with category-specific props & flick easter egg, **all 5 playable 10-turn scenarios** (*The Empty Storefront*, *Three Exams, 48 Hours*, *The Thin Margin*, *The Unsaid Thing*, *Too Many Fires*), delayed echoes, hidden tag reveal, emotional journey, 6 ending archetypes, `localStorage` recent-run history, 3-model Gemini pipeline (`gemini-embedding-2`, `gemini-decision-2`, `gemini-3.5-flash-lite`) with rate caps, and optional wildcard moves.
- Narrative personalisation covers surface text only; core mechanics, resource deltas, and turn count are fixed per scenario template.
- No accounts, cloud sync, multiplayer, or database — recent runs are stored locally in the browser via `localStorage`.
- Not therapy, diagnosis, or professional financial/legal/medical advice.

## Local Development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` (for local API route testing, use `vercel dev`; with plain `npm run dev`, the game automatically runs on the deterministic fallback).
