import type {
  BehaviourTag,
  GameState,
  ScenarioAction,
  ScenarioEvent,
} from '../types/game';

const DELIMITER = '---CHOICES_JSON---';
const ALLOWED_TAGS: BehaviourTag[] = ['grind', 'avoidance', 'boundary', 'risk'];

export interface ChatTurnMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

interface RawChoice {
  label?: unknown;
  desc?: unknown;
  time?: unknown;
  energy?: unknown;
  stability?: unknown;
  tag?: unknown;
  echo?: unknown;
}

interface RawChoicesPayload {
  title?: unknown;
  choices?: unknown;
}

function stripDashes(value: string): string {
  return value.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',').trim();
}

function clampDelta(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(-16, Math.min(14, Math.round(value)));
}

function isValidChoiceText(label: unknown, desc: unknown): boolean {
  if (typeof label !== 'string' || typeof desc !== 'string') return false;
  const l = label.trim();
  const d = desc.trim();
  if (l.length < 3 || d.length < 8) return false;
  if (/^option\s*\d+$/i.test(l)) return false;
  if (/take this path and accept the tradeoff/i.test(d)) return false;
  return true;
}

function parseChoicesJson(
  jsonText: string,
  turnNumber: number,
  maxTurns: number,
  narrative: string,
  fallbackEvent: ScenarioEvent,
): ScenarioEvent | null {
  try {
    const cleaned = jsonText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned) as RawChoicesPayload;
    const rawList = Array.isArray(parsed.choices) ? parsed.choices : [];

    const title =
      typeof parsed.title === 'string' && parsed.title.trim().length >= 3
        ? stripDashes(parsed.title).slice(0, 64)
        : fallbackEvent.title;

    // Strictly validate each slot; if a slot is missing/empty/generic, backfill ONLY
    // that slot with a real context-aware choice from the active category template.
    const usedFallbackIds = new Set<string>();
    const actions: ScenarioAction[] = [0, 1, 2].map((idx) => {
      const rawItem = rawList[idx];
      const item = (rawItem && typeof rawItem === 'object'
        ? rawItem
        : {}) as RawChoice;

      if (!isValidChoiceText(item.label, item.desc)) {
        const candidate =
          fallbackEvent.actions.find((a) => !usedFallbackIds.has(a.id)) ??
          fallbackEvent.actions[idx];
        usedFallbackIds.add(candidate.id);
        return {
          ...candidate,
          id: `fallback-t${turnNumber}-c${idx}-${candidate.id}`,
        };
      }

      const label = stripDashes(item.label as string).slice(0, 72);
      const desc = stripDashes(item.desc as string).slice(0, 180);
      const time = clampDelta(item.time, -7);
      const energy = clampDelta(item.energy, -5);
      const stability = clampDelta(item.stability, 2);
      const tag =
        typeof item.tag === 'string' &&
        ALLOWED_TAGS.includes(item.tag as BehaviourTag)
          ? (item.tag as BehaviourTag)
          : ALLOWED_TAGS[idx % ALLOWED_TAGS.length];
      const echoText =
        typeof item.echo === 'string' && item.echo.trim().length > 3
          ? stripDashes(item.echo).slice(0, 160)
          : null;

      // Progress delta derived deterministically in JS from tag & resource investment
      const effort = Math.max(0, -time) + Math.max(0, -energy);
      const baseProgress =
        tag === 'risk'
          ? 12
          : tag === 'grind'
            ? 11
            : tag === 'boundary'
              ? 7
              : 3;
      const progressDelta = Math.max(
        2,
        Math.min(18, Math.round(baseProgress + Math.min(5, effort * 0.25))),
      );

      const outcomeText =
        tag === 'boundary'
          ? `You chose "${label}". Steadier footing carried you into the next turn.`
          : tag === 'risk'
            ? `You took the gamble: "${label}". Something shifted immediately.`
            : tag === 'grind'
              ? `You pushed through with "${label}", spending real reserves to move forward.`
              : `You leaned into "${label}", easing pressure for now at a quiet cost.`;

      return {
        id: `live-t${turnNumber}-c${idx}`,
        label,
        description: desc,
        outcomeText,
        delta: { time, energy, stability },
        progressDelta,
        tags: { [tag]: 1 },
        ...(echoText && turnNumber < maxTurns
          ? {
              delayedEffect: {
                targetTurn: Math.min(maxTurns, turnNumber + 2),
                label: 'Echo',
                message: `From Turn ${turnNumber}: ${echoText}`,
                delta: {
                  stability: tag === 'grind' ? -4 : 5,
                  energy: tag === 'grind' ? -5 : 0,
                },
                progressDelta: tag === 'risk' || tag === 'boundary' ? 7 : 0,
              },
            }
          : {}),
      };
    });

    return {
      turn: turnNumber,
      title,
      description: stripDashes(narrative),
      actions: actions as [ScenarioAction, ScenarioAction, ScenarioAction],
    };
  } catch (err) {
    console.warn('[next-turn] Failed to parse streamed CHOICES_JSON:', err);
    return null;
  }
}

export async function streamNextTurn(params: {
  gameState: GameState;
  turnNumber: number;
  lastChoice: string;
  chatHistory: ChatTurnMessage[];
  onNarrativeChunk: (partialNarrative: string) => void;
}): Promise<{ event: ScenarioEvent; rawModelTurn: string } | null> {
  const { gameState, turnNumber, lastChoice, chatHistory, onNarrativeChunk } =
    params;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 12_500);

  try {
    const res = await fetch('/api/next-turn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        problemText: gameState.setup.problemText,
        currentEmotion: gameState.setup.currentEmotion,
        desiredEmotion: gameState.setup.desiredEmotion,
        difficulty: gameState.setup.difficulty,
        actNumber: gameState.actNumber,
        maxTurns: gameState.maxTurns,
        chapterSummary: gameState.chapterSummary,
        turnNumber,
        resources: gameState.resources,
        history: chatHistory.slice(-10),
        lastChoice,
        queuedEchoes:
          gameState.lastFeedback?.triggeredEchoes?.map((e) => ({
            label: e.label,
            message: e.message,
          })) ?? [],
      }),
    });

    if (!res.ok || !res.body) {
      const errBody = (await res.json().catch(() => null)) as {
        debugReason?: string;
        error?: string;
      } | null;
      console.warn(
        '[next-turn fallback]',
        errBody?.debugReason ?? `http_${res.status}`,
        errBody?.error ?? res.statusText,
      );
      return null;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      fullText += decoder.decode(value, { stream: true });

      const delimIdx = fullText.search(/---\s*CHOICES/i);
      const visibleNarrative = stripDashes(
        delimIdx >= 0 ? fullText.slice(0, delimIdx) : fullText,
      );

      if (visibleNarrative) {
        onNarrativeChunk(visibleNarrative);
      }
    }

    fullText += decoder.decode();
    const delimIdx = fullText.indexOf(DELIMITER);
    const partialDelimIdx = fullText.search(/---\s*CHOICES/i);
    if (delimIdx < 0) {
      console.warn('[next-turn fallback] missing delimiter in streamed response');
      return null;
    }

    const narrative = stripDashes(
      fullText.slice(0, partialDelimIdx >= 0 ? partialDelimIdx : delimIdx),
    );
    const jsonPart = fullText.slice(delimIdx + DELIMITER.length).trim();

    if (!narrative) {
      console.warn('[next-turn fallback] empty narrative segment');
      return null;
    }

    const fallbackLen = gameState.scenario.events.length;
    const fallbackIdx =
      ((turnNumber - 1) % fallbackLen + fallbackLen) % fallbackLen;
    const fallbackEvent = gameState.scenario.events[fallbackIdx];

    const event = parseChoicesJson(
      jsonPart,
      turnNumber,
      gameState.maxTurns,
      narrative,
      fallbackEvent,
    );
    if (!event) {
      console.warn('[next-turn fallback] invalid choices JSON');
      return null;
    }

    return { event, rawModelTurn: fullText.trim() };
  } catch (err) {
    console.warn('[next-turn fallback]', err);
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
