# ALTER//LIFE --- Antigravity Build Specification

**Larpathon \| December 22, 2026 \| Six-hour sprint**

## 0. Product definition

Build **ALTER//LIFE**, a 2D pixel-art situation simulator that turns a
player's real-life problem into a short, replayable game.

The player describes a situation, chooses how they feel now and how they
would like to feel, and selects a difficulty. The game maps their input
onto one of a small set of predefined scenario templates. AI
personalises the names, nouns, short narrative details and event
descriptions; it does **not** invent a new game world or control
gameplay.

The player then completes a 10-turn run. Each turn presents an event and
three text-based action options. Actions change resources, hidden
behavioural tags and future events. The game ends with an outcome
archetype and an emotional journey summary. Players can replay the same
scenario and try a different strategy.

### Important interpretation of the visual/game format

**Yes: this is a 2D pixel-art game with text-based choices.**

It is not a platformer, top-down movement game, real-time action game,
or chat interface. The player does not need to move a character around
with keyboard controls. The 2D pixel-art scene provides the game's
atmosphere and changes by scenario/turn; the main interaction is
choosing among three clearly presented action cards/buttons.

Think: a small indie pixel-art simulation with a living scene, resource
HUD, event panel, and consequential choice cards.

## 1. Core player experience

1.  Player opens the landing screen.
2.  Player enters a real problem or chooses an instant-demo prompt.
3.  Player chooses current emotion, desired emotion, and difficulty.
4.  On Start, the app makes **one** personalisation API call.
5.  A predefined scenario template is selected and personalised.
6.  Player enters a 10-turn simulation.
7.  Each turn:
    -   Show the current event in a short, readable paragraph.
    -   Show current resources: TIME, ENERGY, STABILITY.
    -   Present exactly three actions.
    -   Player selects one action.
    -   Apply deterministic effects in JavaScript.
    -   Show immediate feedback and any queued delayed consequence.
8.  At the end, calculate the ending archetype and show the emotional
    journey.
9.  Player can replay the scenario with a different strategy or return
    to the start.

## 2. Visual direction

### Visual Direction & Strict Color Palette (NO generic purple AI gradients)
- **Aesthetic:** Gothic indie pixel-art — dark obsidian stone, tarnished gold plaque borders, deep crimson velvet accents, and warm parchment text. Do NOT use neon purple, indigo, or cyan SaaS/cyberpunk gradients.
- **Background:** `#090708` (warm near-black obsidian)
- **Panels/Cards:** `#130F10` with `2px solid #8C6A32` (tarnished gold pixel border) and subtle corner notch/shadow.
- **Primary Accent (Important Actions / Unlocks / Echoes):** `#D4AF5A` (molten gold)
- **Danger Accent (Low Resources / High Risk / Warnings):** `#9E1B24` (blood-red velvet) with `#C92A35` active glow
- **Text:** `#E6DCC8` (warm parchment primary), `#9B9286` (warm silver muted)
- **Typography:** Crisp pixel/serif-display font for headers & ending archetypes + ultra-legible monospace/sans for event text and action descriptions.
- **Pixel-art scene:** Simple layered 2D silhouettes (gothic arch window, flickering candle/hourglass, floating gold dust/ember particles) using strictly obsidian, antique gold, and deep crimson.

### Main gameplay layout

-   **Top HUD:** game title, Turn X/10, difficulty.
-   **Resource strip:** TIME, ENERGY, STABILITY with numeric values and
    bars.
-   **Scene area:** 2D pixel-art environment with a small set of
    scenario-specific visual details.
-   **Event panel:** event title and concise narrative.
-   **Action area:** exactly three selectable action cards/buttons.
-   **Feedback layer:** concise result text, resource deltas, and
    delayed-effect badges/toasts.
-   **Progress indicator:** current turn and optional small timeline of
    completed turns.

On smaller screens, stack these areas vertically and keep the three
actions easy to tap.

## 3. Personalisation and API boundary

### One call at game start

Implement `POST /api/personalise` as a server-side endpoint. Use the
configured Gemini model through an environment variable. Do not hardcode
API keys or expose them to the browser.

Input: - `problemText` - `currentEmotion` - `desiredEmotion` -
`difficulty`

Output should be validated structured JSON with this shape:

``` json
{
  "category": "business",
  "scenarioTitle": "The Empty Storefront",
  "protagonistName": "Player",
  "introLine": "Your project is ready, but the visitors have not arrived.",
  "emotionShiftLabel": "From restless to resourceful",
  "personalizedEvents": [
    {
      "turn": 1,
      "title": "A Quiet Launch",
      "description": "Nobody has visited your project today."
    }
  ]
}
```

Allowed categories: `business`, `academic`, `financial`, `relationship`,
`overwhelm`.

The AI should: - Classify the player's problem into one allowed
category. - Select the matching predefined scenario template. -
Personalise the scenario title, protagonist name if
supplied/appropriate, intro, and short event descriptions using details
from the player's input. - Return exactly 10 event personalisations, one
for each turn, where possible. - Keep content concise, safe, respectful,
and playable. - Avoid inventing factual claims about the player's real
life. - Never provide therapy, diagnosis, or high-stakes
financial/legal/medical advice. This is a game, not professional
advice. - Never return executable code, arbitrary mechanics, resource
names, action effects, or game logic.

### Deterministic fallback

If the API call fails, times out after approximately 4 seconds, returns
invalid JSON, or is rate-limited: - Silently use the predefined
JavaScript template for the detected category. - Do not show a blocking
error screen. - Let the player start immediately. - Optionally show a
subtle "Standard scenario" label, but do not make the fallback feel
broken.

Use a safe default category (`overwhelm`) if category detection is
unavailable.

### Important implementation rule

**AI personalises narrative. JavaScript owns the game.**

All resource changes, action effects, event scheduling, unlocks,
endings, and scoring must be deterministic and validated locally. Do not
make an AI call on every turn or for judging choices.

## 4. Instant Demo

Place three one-click example chips directly below the problem input.
Clicking a chip fills the problem text and sensible current/desired
emotion defaults. The player can still edit them.

Suggested examples: 1. "Nobody is visiting my project." 2. "Three exams
in 48 hours." 3. "Hostel curfew versus a hackathon sprint."

Include a prominent **Try an instant scenario** / **Play demo** path so
a judge can reach Turn 1 quickly. Do not force a long form or account
creation.

## 5. Game systems

### Core resources

Use three resources, each with a clear range (suggested 0--100): -
**TIME:** remaining opportunity / time pressure. - **ENERGY:** capacity
to keep acting. - **STABILITY:** ability to handle pressure and
setbacks.

Clamp values to their valid range. Make resource changes visible
immediately after an action. Zero values should have meaningful
consequences, but avoid making a run end unexpectedly before the 10-turn
structure can demonstrate itself. Define a clear failure/critical-state
rule.

### Three actions per turn

Every turn must offer exactly three choices. Each action should have: -
Label - Short explanation - Immediate resource effects - Optional hidden
behavioural tag - Optional delayed effect - Optional unlock condition or
requirement

Choices must be meaningfully different. Avoid one obviously correct
action on every turn.

### Hidden behavioural tags

Track at least: - `grind` - `avoidance` - `boundary` - `risk`

Actions can increment one or more tags. Keep these hidden during the
run; reveal the dominant pattern in the ending summary. Use tags as one
input to ending selection, not as the sole determinant.

### Delayed consequences ("echoes")

When an action schedules a future effect: - Show a small visible badge
on the result/action feedback: `+ Echo Queued` or
`Delayed Effect: Turn N`. - Store the source turn, source action, target
turn, and effect. - When it triggers, show a brief toast such as:
`From Turn 2: Your earlier choice paid off.` - Apply the effect through
deterministic JavaScript. - Make delayed effects understandable and
visibly connected to the earlier decision. - Do not queue so many
effects that the player cannot follow them.

### Unlocks

Include a small number of unlockable opportunities/actions. Unlocks
should result from player decisions or reaching a milestone. Keep the
system simple and explain newly unlocked options when they appear. Do
not build a large upgrade tree.

## 6. Emotional journey

At setup, record: - Current emotion - Desired emotion

During the run, update an internal emotional-state score or compact
emotional state using deterministic rules tied to actions/events. Do not
claim to read the player's actual emotions.

At the ending, show: - Starting emotion - Midpoint snapshot (around Turn
5) - Ending emotion/state - Desired emotion - Whether the player moved
closer to the desired state, moved away, or ended somewhere unexpected -
A short, non-judgmental reflection based on the player's choices

The game must not force a happy ending. A player may achieve the
scenario objective but finish depleted; another may miss the objective
but gain stability or confidence. Let the player interpret whether the
run was successful.

## 7. Endings

Create multiple ending archetypes selected by a simple, testable
JavaScript ruleset using: - Final resource levels - Dominant hidden
behavioural tag - Scenario objective progress - Whether the emotional
state moved toward the desired feeling

Example archetypes (adapt wording to the scenario): - The Relentless
Builder - The Strategic Survivor - The Perfectionist Trap - The Burnout
Machine - The Boundary Setter - The Unexpected Comeback

Avoid hardcoding business-only ending names for every category. Use
category-neutral names where needed, or provide category-specific
labels.

Ending screen should include: - Ending title and short description -
Objective progress percentage: achieved progress / intended progress -
Resource summary - Emotional journey visual: Start → Turn 5 → Finish,
alongside desired emotion - Dominant decision pattern - At least one
notable delayed consequence - **Replay with a different strategy**
button

## 8. Scenario templates

Build a small set of predefined templates. Prioritise these five
categories: 1. Business / finding customers 2. Academic pressure 3.
Financial pressure 4. Relationship or social conflict 5. Overwhelm /
competing responsibilities

Each template should define: - Scenario environment and visual theme -
10 base events - Three actions per event - Resource effects - Hidden tag
effects - A few delayed effects - Objective/progress rules - Potential
unlocks - Ending labels or category-specific flavour

Do not try to make five deeply different games. Reuse one robust
simulation engine and vary the template data, narrative, scene details
and action labels. If time becomes tight, finish two polished templates
(business and academic) plus safe fallbacks for the other categories.

## 9. Replayability

For the MVP: - Replay the same scenario with a fresh run state. -
Preserve the player's initial inputs so they can retry quickly. - Use a
different strategy to produce different resource trajectories and
endings. - Vary a small number of event details or event order only if
it does not compromise scenario logic. - Save recent runs locally with
LocalStorage. No login or database.

Do not add multiplayer, social feeds, leaderboards, or a complex
progression economy.

## 10. Suggested technical structure

Use the existing project conventions if a repository already exists.
Otherwise: - React + Vite - Tailwind CSS or existing styling system - A
small deterministic game engine module, separate from UI components -
Scenario templates as data objects - Server-side API route for Gemini
personalisation (use the hosting platform's supported serverless route
structure) - LocalStorage for run history

Suggested separation: - `components/` --- landing, HUD, scene, event
panel, action cards, ending screen - `game/` --- state transitions,
resource calculations, tag tracking, delayed effects, ending rules -
`scenarios/` --- predefined category templates and fallback data -
`api/` --- personalisation endpoint - `types/` --- shared input/output
types and validation

Use the repository's actual framework and deployment constraints. Do not
introduce unnecessary dependencies.

## 11. Build phases --- follow in order

### Phase 0 --- Project setup and skeleton

-   Create/verify the public GitHub repository.
-   Initialise the app and ensure it runs.
-   Create the landing screen and basic route/view transitions.
-   Confirm deployment configuration early. **Exit condition:** app
    starts locally and the landing screen renders.

### Phase 1 --- Playable deterministic prototype (highest priority)

-   Implement one complete scenario template.
-   Implement 10 turns, exactly three choices per turn.
-   Implement TIME, ENERGY, STABILITY.
-   Implement resource changes, turn progression, objective progress and
    one ending.
-   Ensure the game is playable without any API. **Exit condition:** a
    full run can be completed from start to ending using fallback data.

### Phase 2 --- Delayed consequences and ending variety

-   Add hidden behavioural tags.
-   Add delayed effects with visible queued badges and trigger toasts.
-   Add several ending archetypes and test their selection.
-   Add the emotional journey tracking and ending visual. **Exit
    condition:** different strategies can produce visibly different runs
    and endings.

### Phase 3 --- Personalisation API

-   Add the server-side `POST /api/personalise` endpoint.
-   Add structured output and strict schema validation.
-   Add approximately four-second timeout and fallback.
-   Add three instant-demo chips.
-   Use AI output only to personalise template narrative fields. **Exit
    condition:** AI personalisation works when available, and the game
    always starts when unavailable.

### Phase 4 --- Visual polish and replay

-   Apply the 2D pixel-art visual direction.
-   Add scene variations for the available categories.
-   Add concise transitions, feedback, and restrained sound if time
    permits.
-   Add replay and LocalStorage recent-run history.
-   Test desktop and mobile layouts. **Exit condition:** the game feels
    cohesive, readable and replayable.

### Phase 5 --- Submission hardening

-   Test a full run for every supported category/fallback.
-   Test API timeout, invalid response and rate-limit fallback.
-   Check resource bounds, turn count, delayed effects and ending logic.
-   Deploy and test the public link in an incognito browser.
-   Record a 60--90-second demo showing two different inputs generating
    different personalised scenarios, a meaningful choice, a delayed
    consequence, and an ending.
-   Submit the playable link, public GitHub repo, demo video and
    two-sentence explanation.

## 12. Sprint priorities and cut rules

**Must ship:** - Playable 10-turn loop - Three choices per turn - Three
resource meters - At least one complete scenario template - Multiple
endings - Emotional journey ending screen - Public browser-playable
deployment - Reliable fallback

**High value if time allows:** - AI personalisation - Instant demo
chips - Visible delayed consequences - Two or more scenario templates -
Replay

**Cut first if behind schedule:** - Sound effects - Fancy particle
effects - Large unlock trees - Extensive run history - Extra scenario
categories beyond the core two

Never cut the playable loop, fallback, deployment, or time reserved for
submission.

## 13. Acceptance checklist

-   [ ] A new player can start a demo without writing anything.
-   [ ] A player can enter a custom problem and choose current/desired
    emotions.
-   [ ] The AI returns only allowed structured personalisation fields.
-   [ ] API failure never prevents gameplay.
-   [ ] The game has a 2D pixel-art scene and text-based action choices.
-   [ ] Every turn offers exactly three actions.
-   [ ] TIME, ENERGY and STABILITY visibly change.
-   [ ] At least one earlier decision can cause a visible later
    consequence.
-   [ ] Different strategies can lead to different endings.
-   [ ] Ending shows objective progress and emotional journey.
-   [ ] Replay starts a fresh run.
-   [ ] No API key is exposed in client code.
-   [ ] The deployed link works in a clean browser session.

## 14. Instructions to Antigravity

Work phase by phase. Do not attempt to build the entire product in one
giant pass.

At the start: 1. Inspect the existing repository and identify its
framework, scripts and deployment setup. 2. Preserve working project
structure where sensible. 3. Create a concise implementation plan based
on this specification. 4. Start Phase 0 and Phase 1 immediately.

After each phase: - Run the app and relevant checks. - Fix blocking
errors before moving on. - Keep the game playable at all times. - Report
what is complete, what is untested, and what remains. - Do not add
features outside this specification without asking.

Prioritise a complete, playable, polished core over ambitious unfinished
systems.
