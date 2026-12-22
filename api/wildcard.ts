import { consumeModelQuota, estimateTokens } from './_rateLimit';

declare const process: { env: Record<string, string | undefined> };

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

function clampDelta(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(-18, Math.min(14, Math.round(value)));
}

function fallbackScore(customAction: string): WildcardScore {
  const lower = customAction.toLowerCase();
  if (/rest|sleep|breathe|pause|walk|break/.test(lower)) {
    return {
      timeDelta: -6,
      energyDelta: 10,
      stabilityDelta: 8,
      progressDelta: 2,
      outcomeTone: 'positive' as const,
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
      outcomeTone: 'positive' as const,
      outcomeText:
        'Reaching out directly felt exposed, but it opened a real thread to pull on next.',
    };
  }
  return {
    timeDelta: -8,
    energyDelta: -7,
    stabilityDelta: 0,
    progressDelta: 8,
    outcomeTone: 'mixed' as const,
    outcomeText:
      'You improvised your own move — messy around the edges, yet undeniably forward.',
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

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  if (!apiKey) {
    res.status(200).json(fallbackScore(customAction));
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3900);

  try {
    // 1. Score the custom move deterministically via gemini-decision-2
    let scored = fallbackScore(customAction);
    const scorePrompt = [
      'Score this custom player move in a 10-turn situation simulator.',
      `Current event: "${eventTitle}" — ${eventDescription}`,
      `Player custom move: "${customAction}"`,
      'Return resource deltas between -16 and +12, progressDelta between 0 and 16, and outcomeTone (positive, mixed, costly).',
    ].join('\n');
    const decisionQuota = consumeModelQuota(
      'gemini-decision-2',
      estimateTokens(scorePrompt) + 120,
    );

    if (decisionQuota.allowed) {
      try {
        const scoreRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-decision-2:generateContent?key=${encodeURIComponent(
            apiKey,
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: scorePrompt,
                    },
                  ],
                },
              ],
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
                  },
                  required: [
                    'timeDelta',
                    'energyDelta',
                    'stabilityDelta',
                    'progressDelta',
                    'outcomeTone',
                  ],
                },
                temperature: 0.2,
              },
            }),
          },
        );

        if (scoreRes.ok) {
          const sData = (await scoreRes.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const sText = sData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (sText) {
            const parsed = JSON.parse(sText) as Record<string, unknown>;
            scored = {
              ...scored,
              timeDelta: clampDelta(parsed.timeDelta, scored.timeDelta),
              energyDelta: clampDelta(parsed.energyDelta, scored.energyDelta),
              stabilityDelta: clampDelta(
                parsed.stabilityDelta,
                scored.stabilityDelta,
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
                  : scored.outcomeTone,
            };
          }
        }
      } catch {
        // Keep fallback numeric scoring if Decision model unavailable
      }
    }

    // 2. Narrate the result in 1 concise sentence via GEMINI_MODEL (gemini-3.5-flash-lite)
    const narrationPrompt = [
      'Write ONE concise sentence (max 24 words) describing the immediate outcome of this player move in a moody indie situation simulator.',
      'No therapy, no advice, no JSON, plain text only.',
      `Event: ${eventTitle}`,
      `Move: ${customAction}`,
      `Tone: ${scored.outcomeTone}`,
    ].join('\n');
    const modelQuota = consumeModelQuota(
      model,
      estimateTokens(narrationPrompt) + 80,
    );

    if (modelQuota.allowed) {
      try {
        const narRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model,
          )}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: narrationPrompt,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 60,
              },
            }),
          },
        );

        if (narRes.ok) {
          const nData = (await narRes.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const nText = nData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (nText) {
            scored.outcomeText = nText.slice(0, 220);
          }
        }
      } catch {
        // Keep fallback narration if text model unavailable
      }
    }

    res.status(200).json(scored);
  } catch {
    res.status(200).json(fallbackScore(customAction));
  } finally {
    clearTimeout(timeout);
  }
}
