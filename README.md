# ALTER//LIFE

A 2D pixel-art, 10-turn situation simulator that turns a real-life problem into a short, replayable game. Built for **Larpathon (December 22, 2026)**.

## What It Does
Describe a situation, pick how you feel now, how you want to feel, and a difficulty level — or click an instant-demo chip to jump straight into Turn 1. You play through 10 turns with a living pixel-art scene, managing three resources (**TIME**, **ENERGY**, **STABILITY**) by choosing one of three text-based actions per turn. Every run ends with an ending archetype and an emotional journey summary (Start → Turn 5 → Finish vs. desired feeling). You can replay the same scenario with a different strategy, with recent runs saved locally in `localStorage`.

## Our Twist
- **AI personalises narrative. JavaScript owns the game.** Instead of letting an LLM invent mechanics or judge choices turn by turn, **one** API call at game start personalises names, titles, and event flavour onto a deterministic scenario template.
- **Hidden behavioural tags & delayed echoes.** Choices quietly track `grind`, `avoidance`, `boundary`, and `risk`, and some actions queue **echoes** that fire turns later—changing your trajectory in ways that connect directly back to earlier decisions.
- **No forced happy ending.** You can hit the objective completely burned out, or miss it while finding stability—the run lets you judge what "winning" looks like.

## AI Mode
- **Endpoint:** `POST /api/personalise` (Vercel serverless function, server-side API key only—never exposed to the browser).
- **Single call at start:** Classifies the input into one of five allowed categories (`business`, `academic`, `financial`, `relationship`, `overwhelm`) and returns validated structured JSON containing only narrative fields (`category`, `scenarioTitle`, `protagonistName`, `introLine`, `emotionShiftLabel`, and 10 turn title/description overrides).
- **Deterministic fallback:** If the request fails, times out (~4 seconds), returns invalid JSON, or is rate-limited, the game silently falls back to the built-in template for the detected category (defaulting to `overwhelm`). Gameplay never blocks.
- **Safety:** The AI never returns executable code, resource formulas, action effects, therapy, diagnosis, or high-stakes financial/legal/medical advice.

## Scoring
All scoring and ending selection happen deterministically in `src/game/`:
- **Resources (0–100):** `TIME`, `ENERGY`, and `STABILITY` are clamped to `[0, 100]` after each turn's immediate effects and any triggered delayed echoes.
- **Objective Progress:** Computed as achieved progress / intended progress (percentage) from the scenario's progress rules.
- **Hidden Behavioural Tags:** Cumulative counts of `grind`, `avoidance`, `boundary`, and `risk` determine your dominant decision pattern (revealed only at the ending).
- **Emotional Journey:** An internal deterministic emotional-state track records Start, Turn 5 midpoint, and Finish alongside your chosen desired emotion to show whether you moved closer, moved away, or landed somewhere unexpected.
- **Ending Archetype:** Selected by a testable ruleset combining final resources, dominant hidden tag, objective progress, and emotional shift.

## How Scenarios & Logic Are Checked
- **Template invariants:** Each scenario template defines 10 turns with exactly 3 distinct actions per turn, bounded resource deltas, and explicit delayed-effect targets.
- **Schema validation:** API responses from `POST /api/personalise` are strictly validated before merging narrative fields into the selected template; invalid payloads trigger the deterministic fallback.
- **Type & build checks:** `npm run typecheck` and `npm run build` run strict TypeScript checking (`strict`, `noUnusedLocals`, `noUnusedParameters`) before bundling.
- **Manual/E2E verification:** Full 10-turn playthroughs across categories and strategies, plus explicit checks for API timeout/invalid-JSON fallback, resource clamping, delayed echo triggers, and ending variety.

## Free Models Used
- **Personalisation (Phase 3):** Google Gemini API free tier (`GEMINI_MODEL`, default `gemini-2.5-flash`), configured server-side via environment variables.
- **Fallback:** Fully deterministic local templates — zero model calls required to play.

## Known Limits
- Currently in active development (Phase 0 scaffolded; deterministic engine, echoes, API personalisation, and full pixel-art scenes follow in Phases 1–4).
- Narrative personalisation covers surface text only; core mechanics, resource deltas, and turn count are fixed per scenario template.
- No accounts, cloud sync, multiplayer, or database — run history is stored locally in the browser via `localStorage`.
- Not therapy, diagnosis, or professional financial/legal/medical advice.

## Local Development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` once Phase 3's `POST /api/personalise` endpoint is added.
