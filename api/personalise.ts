declare const process: { env: Record<string, string | undefined> };

// Self-contained per-instance rate caps (avoids ESM extensionless import errors on Vercel)
const MODEL_QUOTAS: Record<string, { rpm: number; rpd: number; tpm: number }> = {
  'gemini-embedding-2': { rpm: 100, rpd: 1_000, tpm: 30_000 },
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

const ALLOWED_CATEGORIES = [
  'business',
  'academic',
  'financial',
  'relationship',
  'overwhelm',
] as const;

type ScenarioCategory = (typeof ALLOWED_CATEGORIES)[number];

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function detectCategoryFallback(problemText: string): ScenarioCategory {
  const lower = problemText.toLowerCase();
  if (
    /exam|study|class|course|grade|college|university|homework|thesis|quiz|test/.test(
      lower,
    )
  ) {
    return 'academic';
  }
  if (/money|rent|debt|budget|salary|afford|broke|bill|loan|cost|pay/.test(lower)) {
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

const CATEGORY_ANCHORS: Record<ScenarioCategory, string> = {
  business:
    'Launching a project, startup, product, finding first users or customers, marketing, quiet launch, sales, clients.',
  academic:
    'Exams, deadlines, studying, university grades, thesis, coursework, assignments, academic pressure.',
  financial:
    'Money stress, rent, debt, bills, budget, savings, salary, unexpected costs, affording essentials.',
  relationship:
    'Conflict with a friend, partner, family member, roommate, co-founder, trust, communication, social tension.',
  overwhelm:
    'Too many competing responsibilities at once, burnout, curfew vs sprint, schedule overload, feeling pulled in every direction.',
};

let cachedCategoryVectors: Partial<Record<ScenarioCategory, number[]>> | null =
  null;

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return -1;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return -1;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function embedText(
  apiKey: string,
  text: string,
  signal: AbortSignal,
): Promise<number[] | null> {
  const embedModel = 'gemini-embedding-2';
  const quota = consumeModelQuota(embedModel, estimateTokens(text) + 16);
  if (!quota.allowed) {
    console.error('[personalise] embedding quota blocked:', quota.reason);
    return null;
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${embedModel}:embedContent?key=${encodeURIComponent(
        apiKey,
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          model: `models/${embedModel}`,
          content: { parts: [{ text }] },
        }),
      },
    );
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      console.error(
        '[personalise] embedding HTTP error:',
        res.status,
        errBody.slice(0, 200),
      );
      return null;
    }
    const data = (await res.json()) as {
      embedding?: { values?: number[] };
    };
    const values = data.embedding?.values;
    return Array.isArray(values) && values.length > 0 ? values : null;
  } catch (err) {
    console.error('[personalise] embedding failed:', err);
    return null;
  }
}

async function matchCategoryWithEmbeddings(
  apiKey: string,
  problemText: string,
  signal: AbortSignal,
): Promise<ScenarioCategory | null> {
  try {
    const anchorEntries = !cachedCategoryVectors
      ? await Promise.all(
          ALLOWED_CATEGORIES.map(async (category) => ({
            category,
            vec: await embedText(apiKey, CATEGORY_ANCHORS[category], signal),
          })),
        )
      : [];

    const queryVec = await embedText(apiKey, problemText, signal);
    if (!queryVec) return null;

    if (!cachedCategoryVectors) {
      const nextCache: Partial<Record<ScenarioCategory, number[]>> = {};
      for (const { category, vec } of anchorEntries) {
        if (vec) nextCache[category] = vec;
      }
      if (Object.keys(nextCache).length === ALLOWED_CATEGORIES.length) {
        cachedCategoryVectors = nextCache;
      } else {
        let bestCat: ScenarioCategory | null = null;
        let bestScore = -2;
        for (const category of ALLOWED_CATEGORIES) {
          const vec = nextCache[category];
          if (!vec) continue;
          const score = cosineSimilarity(queryVec, vec);
          if (score > bestScore) {
            bestScore = score;
            bestCat = category;
          }
        }
        return bestCat;
      }
    }

    let bestCat: ScenarioCategory | null = null;
    let bestScore = -2;
    for (const category of ALLOWED_CATEGORIES) {
      const vec = cachedCategoryVectors[category];
      if (!vec) continue;
      const score = cosineSimilarity(queryVec, vec);
      if (score > bestScore) {
        bestScore = score;
        bestCat = category;
      }
    }
    return bestCat;
  } catch (err) {
    console.error('[personalise] semantic match failed:', err);
    return null;
  }
}

function stripDashes(value: string): string {
  return value.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',').trim();
}

function buildModelChain(preferred: string): string[] {
  const chain = [preferred, 'gemini-3.1-flash-lite'];
  return Array.from(new Set(chain.filter(Boolean)));
}

function statusToFallbackReason(status: number): string {
  if (status === 503) return 'Model high demand (503)';
  if (status === 429) return 'Rate limit reached (429)';
  if (status === 504) return 'Request timed out';
  return `API unavailable (${status})`;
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

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const preferredModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    console.error('[personalise] GEMINI_API_KEY is missing from process.env');
    res.status(503).json({
      error: 'GEMINI_API_KEY not configured',
      debugReason: 'missing_api_key',
      fallbackReason: 'API key not configured',
    });
    return;
  }

  const body = (req.body && typeof req.body === 'object'
    ? req.body
    : {}) as Record<string, unknown>;
  const problemText =
    typeof body.problemText === 'string' ? body.problemText.trim().slice(0, 400) : '';
  const currentEmotion =
    typeof body.currentEmotion === 'string'
      ? body.currentEmotion.trim().slice(0, 40)
      : 'Restless';
  const desiredEmotion =
    typeof body.desiredEmotion === 'string'
      ? body.desiredEmotion.trim().slice(0, 40)
      : 'Resourceful';
  const difficulty =
    typeof body.difficulty === 'string' ? body.difficulty.trim().slice(0, 20) : 'normal';

  if (!problemText) {
    res.status(400).json({
      error: 'problemText is required',
      debugReason: 'missing_problem_text',
      fallbackReason: 'Missing problem text',
    });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    // Semantic match via gemini-embedding-2 (falls back cleanly to keyword matcher)
    const semanticCategory = await matchCategoryWithEmbeddings(
      apiKey,
      problemText,
      controller.signal,
    );
    const hintedCategory: ScenarioCategory =
      semanticCategory ?? detectCategoryFallback(problemText);

    // Structured JSON prompt (handles classification + pressureScore + 10-turn narrative in 1 call)
    // NOTE: Skips gemini-decision-2 :generateContent (which is Decisions-API-only and returns 404).
    const prompt = [
      'You are personalising a 10-turn interactive fiction simulation called ALTER LIFE.',
      'Return ONLY structured JSON matching the schema.',
      'Voice and style rules:',
      '- Write like a sharp, relatable 20-year-old actually living through the situation: short sentences, modern phrasing, dry humor, natural (not cringe or overdoing slang).',
      '- Zero dramatic, poetic, or Shakespearean phrasing.',
      '- STRICT PUNCTUATION: Never use em dashes (—) or en dashes (–). Use periods, commas, colons, or parentheses only.',
      '- RESOURCE ACCURACY: At the start of a run, the player has healthy Time, Energy, and Stability (all >= 50). Do NOT describe them as completely drained, exhausted, broke, or out of time on early turns.',
      '- Keep every event grounded directly in the player problem details.',
      '- Classify the problem into the best allowed category and assign a pressureScore (0 to 100).',
      '- Never invent resource names, game mechanics, formulas, or executable code.',
      '- Never give therapy, diagnosis, or financial/legal/medical advice.',
      '- Do not fabricate claims about the player real life beyond what they wrote.',
      '- Keep every title crisp (2 to 5 words) and every event description concise (1 to 2 sentences).',
      `Player problem: "${problemText}"`,
      `Suggested category: "${hintedCategory}"`,
      `Starting emotion: "${currentEmotion}"`,
      `Desired emotion: "${desiredEmotion}"`,
      `Pace/difficulty: "${difficulty}"`,
      'Generate all 10 turns (turn 1 through turn 10).',
    ].join('\n');

    const modelChain = buildModelChain(preferredModel);
    let lastStatus = 502;
    let lastDebugReason = 'gemini_error';
    let lastFallbackReason = 'Offline / API unavailable';

    for (const model of modelChain) {
      const modelQuota = consumeModelQuota(model, estimateTokens(prompt) + 900);
      if (!modelQuota.allowed) {
        console.error('[personalise] quota reached for', model, modelQuota.reason);
        lastStatus = 429;
        lastDebugReason = 'rate_limited';
        lastFallbackReason = 'Rate limit reached (429)';
        continue;
      }

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model,
        )}:generateContent?key=${encodeURIComponent(apiKey)}`;

        const attemptController = new AbortController();
        const attemptTimer = setTimeout(() => attemptController.abort(), 5500);

        let response: Response;
        try {
          response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: attemptController.signal,
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                responseSchema: {
                  type: 'OBJECT',
                  properties: {
                    category: { type: 'STRING', enum: [...ALLOWED_CATEGORIES] },
                    pressureScore: { type: 'NUMBER' },
                    scenarioTitle: { type: 'STRING' },
                    protagonistName: { type: 'STRING' },
                    introLine: { type: 'STRING' },
                    emotionShiftLabel: { type: 'STRING' },
                    personalizedEvents: {
                      type: 'ARRAY',
                      items: {
                        type: 'OBJECT',
                        properties: {
                          turn: { type: 'NUMBER' },
                          title: { type: 'STRING' },
                          description: { type: 'STRING' },
                        },
                        required: ['turn', 'title', 'description'],
                      },
                    },
                  },
                  required: [
                    'category',
                    'pressureScore',
                    'scenarioTitle',
                    'protagonistName',
                    'introLine',
                    'emotionShiftLabel',
                    'personalizedEvents',
                  ],
                },
                temperature: 0.7,
              },
            }),
          });
        } finally {
          clearTimeout(attemptTimer);
        }

        if (!response.ok) {
          const errText = await response.text().catch(() => '');
          console.error(
            `[personalise] HTTP ${response.status} for model "${model}":`,
            errText.slice(0, 280),
          );
          lastStatus = response.status;
          lastDebugReason =
            response.status === 429 ? 'rate_limited' : 'gemini_error';
          lastFallbackReason = statusToFallbackReason(response.status);
          // Retry next model in chain on 503 / 429 / 5xx
          if (response.status === 503 || response.status === 429 || response.status >= 500) {
            continue;
          }
          break;
        }

        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          console.error('[personalise] empty candidate text from', model);
          lastStatus = 502;
          lastDebugReason = 'empty_response';
          lastFallbackReason = 'Empty model response';
          continue;
        }

        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(rawText) as Record<string, unknown>;
        } catch (parseErr) {
          console.error('[personalise] invalid JSON from', model, parseErr);
          lastStatus = 502;
          lastDebugReason = 'invalid_json';
          lastFallbackReason = 'Invalid model response';
          continue;
        }

        const validEvents = Array.isArray(parsed.personalizedEvents)
          ? parsed.personalizedEvents.slice(0, 10)
          : [];

        if (
          typeof parsed.scenarioTitle !== 'string' ||
          typeof parsed.introLine !== 'string' ||
          typeof parsed.emotionShiftLabel !== 'string' ||
          validEvents.length === 0
        ) {
          console.error('[personalise] schema mismatch from', model, Object.keys(parsed));
          lastStatus = 502;
          lastDebugReason = 'invalid_json';
          lastFallbackReason = 'Invalid model payload';
          continue;
        }

        const pressureScore =
          typeof parsed.pressureScore === 'number' &&
          Number.isFinite(parsed.pressureScore)
            ? Math.max(0, Math.min(100, Math.round(parsed.pressureScore)))
            : 55;

        const cleanedEvents = validEvents.map((ev) => {
          const item = (ev && typeof ev === 'object' ? ev : {}) as Record<string, unknown>;
          return {
            turn: item.turn,
            title: typeof item.title === 'string' ? stripDashes(item.title) : '',
            description:
              typeof item.description === 'string'
                ? stripDashes(item.description)
                : '',
          };
        });

        res.status(200).json({
          category: ALLOWED_CATEGORIES.includes(parsed.category as ScenarioCategory)
            ? parsed.category
            : hintedCategory,
          scenarioTitle: stripDashes(parsed.scenarioTitle),
          protagonistName:
            typeof parsed.protagonistName === 'string'
              ? stripDashes(parsed.protagonistName)
              : 'Player',
          introLine: stripDashes(parsed.introLine),
          emotionShiftLabel: stripDashes(parsed.emotionShiftLabel),
          pressureScore,
          modelUsed: model,
          personalizedEvents: cleanedEvents,
        });
        return;
      } catch (err) {
        const isAbort =
          err instanceof Error &&
          (err.name === 'AbortError' ||
            err.message.toLowerCase().includes('abort'));
        console.error(`[personalise] attempt failed for ${model}:`, err);
        lastStatus = isAbort ? 504 : 502;
        lastDebugReason = isAbort ? 'timeout' : 'gemini_error';
        lastFallbackReason = isAbort
          ? 'Request timed out'
          : 'Offline / API unavailable';
      }
    }

    res.status(lastStatus).json({
      error: lastFallbackReason,
      debugReason: lastDebugReason,
      fallbackReason: lastFallbackReason,
    });
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === 'AbortError' || err.message.toLowerCase().includes('abort'));
    console.error('[personalise] top-level error:', err);
    res.status(isAbort ? 504 : 502).json({
      error: isAbort ? 'Request timed out' : 'Offline / API unavailable',
      debugReason: isAbort ? 'timeout' : 'gemini_error',
      fallbackReason: isAbort ? 'Request timed out' : 'Offline / API unavailable',
    });
  } finally {
    clearTimeout(timeout);
  }
}
