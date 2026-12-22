declare const process: { env: Record<string, string | undefined> };

// Self-contained per-instance rate caps (avoids ESM extensionless import errors on Vercel)
const MODEL_QUOTAS: Record<string, { rpm: number; rpd: number; tpm: number }> = {
  'gemini-3.5-flash-lite': { rpm: 14, rpd: 500, tpm: 250_000 },
  'gemini-3.1-flash-lite': { rpm: 14, rpd: 500, tpm: 250_000 },
};

const usageByModel = new Map<
  string,
  { minuteLog: Array<{ ts: number; tokens: number }>; dayKey: string; dayCount: number }
>();

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function consumeModelQuota(
  model: string,
  estimatedTokens: number,
): { allowed: boolean; reason?: string } {
  const quota = MODEL_QUOTAS[model];
  if (!quota) return { allowed: true };

  const now = Date.now();
  const dayKey = new Date(now).toISOString().slice(0, 10);
  const cutoff = now - 60_000;
  let state = usageByModel.get(model);
  if (!state) {
    state = { minuteLog: [], dayKey, dayCount: 0 };
    usageByModel.set(model, state);
  }
  if (state.dayKey !== dayKey) {
    state.dayKey = dayKey;
    state.dayCount = 0;
  }
  state.minuteLog = state.minuteLog.filter((e) => e.ts > cutoff);
  const currentTpm = state.minuteLog.reduce((s, e) => s + e.tokens, 0);
  const charge = Math.max(1, Math.round(estimatedTokens));

  if (state.minuteLog.length + 1 > quota.rpm) {
    return { allowed: false, reason: `${model} RPM cap reached (${quota.rpm})` };
  }
  if (state.dayCount + 1 > quota.rpd) {
    return { allowed: false, reason: `${model} RPD cap reached (${quota.rpd})` };
  }
  if (currentTpm + charge > quota.tpm) {
    return { allowed: false, reason: `${model} TPM cap reached (${quota.tpm})` };
  }
  state.minuteLog.push({ ts: now, tokens: charge });
  state.dayCount += 1;
  return { allowed: true };
}

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

type OutcomeTone = 'positive' | 'mixed' | 'costly';

interface WildcardScore {
  timeDelta: number;
  energyDelta: number;
  stabilityDelta: number;
  progressDelta: number;
  outcomeTone: OutcomeTone;
  outcomeText: string;
}

function stripDashes(value: string): string {
  return value.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',').trim();
}

function clampDelta(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(-18, Math.min(14, Math.round(value)));
}

function buildModelChain(preferred: string): string[] {
  return Array.from(new Set([preferred, 'gemini-3.1-flash-lite'].filter(Boolean)));
}

function fallbackScore(customAction: string): WildcardScore {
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
        'Reaching out directly felt exposed, but it opened a real thread to pull on next.',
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
  };
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike,
) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = (req.body && typeof req.body === 'object'
    ? req.body
    : {}) as Record<string, unknown>;
  const customAction =
    typeof body.customAction === 'string'
      ? body.customAction.trim().slice(0, 160)
      : '';
  const eventTitle =
    typeof body.eventTitle === 'string' ? body.eventTitle.trim().slice(0, 80) : '';
  const eventDescription =
    typeof body.eventDescription === 'string'
      ? body.eventDescription.trim().slice(0, 260)
      : '';

  if (!customAction) {
    res.status(400).json({ error: 'customAction is required' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const preferredModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const fallback = fallbackScore(customAction);

  if (!apiKey) {
    console.error('[wildcard] GEMINI_API_KEY missing — using local fallback');
    res.status(200).json(fallback);
    return;
  }

  const prompt = [
    'Score and narrate this custom player move in a 10-turn situation simulator.',
    `Current event: "${eventTitle}": ${eventDescription}`,
    `Player custom move: "${customAction}"`,
    'Voice rules:',
    '- Sound like a sharp, relatable 20-year-old: short sentence, dry humor, natural phrasing. Zero dramatic or poetic fluff.',
    '- STRICT PUNCTUATION: Never use em dashes or en dashes. Use periods, commas, colons, or parentheses only.',
    '- Return resource deltas between -16 and +12, progressDelta between 0 and 16, and outcomeTone (positive, mixed, costly).',
    '- outcomeText: ONE concise sentence (max 24 words), no therapy or advice.',
  ].join('\n');

  // Single structured JSON call with automatic model fallback chain:
  // gemini-3.5-flash-lite -> gemini-3.1-flash-lite -> local fallback
  // (Skips gemini-decision-2 :generateContent to avoid 404.)
  for (const model of buildModelChain(preferredModel)) {
    const quota = consumeModelQuota(model, estimateTokens(prompt) + 180);
    if (!quota.allowed) {
      console.error('[wildcard] quota blocked for', model, quota.reason);
      continue;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model,
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: 'OBJECT',
                properties: {
                  timeDelta: { type: 'NUMBER' },
                  energyDelta: { type: 'NUMBER' },
                  stabilityDelta: { type: 'NUMBER' },
                  progressDelta: { type: 'NUMBER' },
                  outcomeTone: {
                    type: 'STRING',
                    enum: ['positive', 'mixed', 'costly'],
                  },
                  outcomeText: { type: 'STRING' },
                },
                required: [
                  'timeDelta',
                  'energyDelta',
                  'stabilityDelta',
                  'progressDelta',
                  'outcomeTone',
                  'outcomeText',
                ],
              },
              temperature: 0.4,
            },
          }),
        },
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        console.error(
          `[wildcard] HTTP ${response.status} for ${model}:`,
          errText.slice(0, 220),
        );
        if (response.status === 503 || response.status === 429 || response.status >= 500) {
          continue;
        }
        break;
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const result: WildcardScore = {
        timeDelta: clampDelta(parsed.timeDelta, fallback.timeDelta),
        energyDelta: clampDelta(parsed.energyDelta, fallback.energyDelta),
        stabilityDelta: clampDelta(
          parsed.stabilityDelta,
          fallback.stabilityDelta,
        ),
        progressDelta: Math.max(
          0,
          Math.min(16, Math.round(Number(parsed.progressDelta ?? 8))),
        ),
        outcomeTone:
          parsed.outcomeTone === 'positive' ||
          parsed.outcomeTone === 'costly' ||
          parsed.outcomeTone === 'mixed'
            ? parsed.outcomeTone
            : fallback.outcomeTone,
        outcomeText:
          typeof parsed.outcomeText === 'string' && parsed.outcomeText.trim()
            ? stripDashes(parsed.outcomeText).slice(0, 220)
            : fallback.outcomeText,
      };

      res.status(200).json(result);
      return;
    } catch (err) {
      console.error(`[wildcard] failed for ${model}:`, err);
    } finally {
      clearTimeout(timeout);
    }
  }

  res.status(200).json(fallback);
}
