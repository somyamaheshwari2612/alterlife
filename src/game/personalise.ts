import type {
  PlayerSetupInput,
  ScenarioCategory,
  ScenarioTemplate,
} from '../types/game';

export const ALLOWED_CATEGORIES: ScenarioCategory[] = [
  'business',
  'academic',
  'financial',
  'relationship',
  'overwhelm',
];

export interface PersonalizedEventOverride {
  turn: number;
  title: string;
  description: string;
}

export interface PersonalisationPayload {
  category: ScenarioCategory;
  scenarioTitle: string;
  protagonistName: string;
  introLine: string;
  emotionShiftLabel: string;
  pressureScore?: number; // 0..100 optional signal from gemini-decision-2
  personalizedEvents: PersonalizedEventOverride[];
}

export interface WildcardResponse {
  timeDelta: number;
  energyDelta: number;
  stabilityDelta: number;
  progressDelta: number;
  outcomeTone: 'positive' | 'mixed' | 'costly';
  outcomeText: string;
  usedFallback: boolean;
}

export function detectCategoryFallback(problemText: string): ScenarioCategory {
  const lower = problemText.toLowerCase();
  if (
    /exam|study|class|course|grade|college|university|homework|thesis|quiz|test/.test(
      lower,
    )
  ) {
    return 'academic';
  }
  if (
    /money|rent|debt|budget|salary|afford|broke|bill|loan|cost|pay/.test(lower)
  ) {
    return 'financial';
  }
  if (
    /friend|partner|relationship|family|parent|roommate|conflict|fight|argument|team|co-?founder|crush|breakup/.test(
      lower,
    )
  ) {
    return 'relationship';
  }
  if (
    /project|launch|startup|customer|user|visitor|product|store|client|sale|business|app|build|marketing/.test(
      lower,
    )
  ) {
    return 'business';
  }
  return 'overwhelm';
}

function stripDashes(value: string): string {
  return value.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',').trim();
}

function clampString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = stripDashes(value);
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export function validatePersonalisationPayload(
  raw: unknown,
): PersonalisationPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;

  const category = data.category;
  if (
    typeof category !== 'string' ||
    !ALLOWED_CATEGORIES.includes(category as ScenarioCategory)
  ) {
    return null;
  }

  const scenarioTitle = clampString(data.scenarioTitle, 80);
  const protagonistName = clampString(data.protagonistName, 40) ?? 'Player';
  const introLine = clampString(data.introLine, 220);
  const emotionShiftLabel = clampString(data.emotionShiftLabel, 80);
  if (!scenarioTitle || !introLine || !emotionShiftLabel) {
    return null;
  }

  const eventsRaw = data.personalizedEvents;
  if (!Array.isArray(eventsRaw) || eventsRaw.length === 0) {
    return null;
  }

  const personalizedEvents: PersonalizedEventOverride[] = [];
  for (const item of eventsRaw) {
    if (!item || typeof item !== 'object') continue;
    const ev = item as Record<string, unknown>;
    const turn = typeof ev.turn === 'number' ? Math.round(ev.turn) : -1;
    const title = clampString(ev.title, 70);
    const description = clampString(ev.description, 260);
    if (turn >= 1 && turn <= 10 && title && description) {
      personalizedEvents.push({ turn, title, description });
    }
  }

  if (personalizedEvents.length === 0) {
    return null;
  }

  const pressureScore =
    typeof data.pressureScore === 'number' && Number.isFinite(data.pressureScore)
      ? Math.max(0, Math.min(100, Math.round(data.pressureScore)))
      : undefined;

  return {
    category: category as ScenarioCategory,
    scenarioTitle,
    protagonistName,
    introLine,
    emotionShiftLabel,
    pressureScore,
    personalizedEvents,
  };
}

/**
 * Merges ONLY validated narrative fields onto a deterministic template.
 * Never mutates resources, action effects, tags, echoes, or turn count.
 */
export function applyPersonalisationToTemplate(
  template: ScenarioTemplate,
  payload: PersonalisationPayload,
): ScenarioTemplate {
  const byTurn = new Map<number, PersonalizedEventOverride>();
  for (const item of payload.personalizedEvents) {
    byTurn.set(item.turn, item);
  }

  return {
    ...template,
    title: payload.scenarioTitle,
    introLine: payload.introLine,
    events: template.events.map((event) => {
      const override = byTurn.get(event.turn);
      if (!override) return event;
      return {
        ...event,
        title: override.title,
        description: override.description,
      };
    }),
  };
}

export async function requestPersonalisation(
  setup: PlayerSetupInput,
  timeoutMs = 12_000,
): Promise<{
  category: ScenarioCategory;
  payload: PersonalisationPayload | null;
  usedFallback: boolean;
  debugReason?: string;
  fallbackReason?: string;
}> {
  const fallbackCategory = detectCategoryFallback(setup.problemText);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('/api/personalise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(setup),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as {
        debugReason?: string;
        fallbackReason?: string;
        error?: string;
      } | null;
      const reason = errBody?.debugReason ?? `http_${res.status}`;
      const fallbackReason =
        errBody?.fallbackReason ??
        (res.status === 503
          ? 'Model high demand (503)'
          : res.status === 429
            ? 'Rate limit reached (429)'
            : 'Offline / API unavailable');
      console.warn(
        '[personalise fallback]',
        reason,
        fallbackReason,
        errBody?.error ?? res.statusText,
      );
      return {
        category: fallbackCategory,
        payload: null,
        usedFallback: true,
        debugReason: reason,
        fallbackReason,
      };
    }

    const json = (await res.json()) as unknown;
    const validated = validatePersonalisationPayload(json);
    if (!validated) {
      console.warn(
        '[personalise fallback]',
        'invalid_json',
        'Client validation rejected payload',
      );
      return {
        category: fallbackCategory,
        payload: null,
        usedFallback: true,
        debugReason: 'invalid_json',
        fallbackReason: 'Invalid model response',
      };
    }

    return {
      category: validated.category,
      payload: validated,
      usedFallback: false,
    };
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === 'AbortError' || err.message.toLowerCase().includes('abort'));
    const reason = isAbort ? 'timeout' : 'network_error';
    const fallbackReason = isAbort
      ? 'Request timed out'
      : 'Offline / API unavailable';
    console.warn('[personalise fallback]', reason, err);
    return {
      category: fallbackCategory,
      payload: null,
      usedFallback: true,
      debugReason: reason,
      fallbackReason,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function buildFallbackWildcard(customAction: string): WildcardResponse {
  const lower = customAction.toLowerCase();
  if (/rest|sleep|breathe|pause|walk|break/.test(lower)) {
    return {
      timeDelta: -6,
      energyDelta: 10,
      stabilityDelta: 8,
      progressDelta: 2,
      outcomeTone: 'positive',
      outcomeText:
        'You stepped off the treadmill long enough to catch your breath and clear your head.',
      usedFallback: true,
    };
  }
  if (/ask|call|message|talk|email|dm|share|post/.test(lower)) {
    return {
      timeDelta: -7,
      energyDelta: -5,
      stabilityDelta: 3,
      progressDelta: 11,
      outcomeTone: 'positive',
      outcomeText:
        'Reaching out directly felt exposed, but it created a real thread to pull on next.',
      usedFallback: true,
    };
  }
  return {
    timeDelta: -8,
    energyDelta: -7,
    stabilityDelta: 0,
    progressDelta: 8,
    outcomeTone: 'mixed',
    outcomeText:
      'You improvised your own move. Slightly messy, definitely forward.',
    usedFallback: true,
  };
}

export async function requestWildcardOutcome(params: {
  customAction: string;
  eventTitle: string;
  eventDescription: string;
  category: ScenarioCategory;
  time: number;
  energy: number;
  stability: number;
}): Promise<WildcardResponse> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4200);

  try {
    const res = await fetch('/api/wildcard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });

    if (!res.ok) {
      return buildFallbackWildcard(params.customAction);
    }

    const data = (await res.json()) as Partial<WildcardResponse>;
    if (
      typeof data.timeDelta !== 'number' ||
      typeof data.energyDelta !== 'number' ||
      typeof data.stabilityDelta !== 'number' ||
      typeof data.outcomeText !== 'string'
    ) {
      return buildFallbackWildcard(params.customAction);
    }

    const clampDelta = (n: number) =>
      Math.max(-18, Math.min(14, Math.round(n)));

    return {
      timeDelta: clampDelta(data.timeDelta),
      energyDelta: clampDelta(data.energyDelta),
      stabilityDelta: clampDelta(data.stabilityDelta),
      progressDelta: Math.max(0, Math.min(16, Math.round(data.progressDelta ?? 8))),
      outcomeTone:
        data.outcomeTone === 'positive' ||
        data.outcomeTone === 'costly' ||
        data.outcomeTone === 'mixed'
          ? data.outcomeTone
          : 'mixed',
      outcomeText: stripDashes(data.outcomeText).slice(0, 220),
      usedFallback: false,
    };
  } catch {
    return buildFallbackWildcard(params.customAction);
  } finally {
    window.clearTimeout(timer);
  }
}
