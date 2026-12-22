import { consumeModelQuota, estimateTokens } from './_rateLimit';

declare const process: { env: Record<string, string | undefined> };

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
  if (!quota.allowed) return null;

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
    if (!res.ok) return null;
    const data = (await res.json()) as {
      embedding?: { values?: number[] };
    };
    const values = data.embedding?.values;
    return Array.isArray(values) && values.length > 0 ? values : null;
  } catch {
    return null;
  }
}

async function matchCategoryWithEmbeddings(
  apiKey: string,
  problemText: string,
  signal: AbortSignal,
): Promise<ScenarioCategory | null> {
  try {
    const queryVec = await embedText(apiKey, problemText, signal);
    if (!queryVec) return null;

    if (!cachedCategoryVectors) {
      const nextCache: Partial<Record<ScenarioCategory, number[]>> = {};
      for (const category of ALLOWED_CATEGORIES) {
        const vec = await embedText(apiKey, CATEGORY_ANCHORS[category], signal);
        if (vec) {
          nextCache[category] = vec;
        }
      }
      if (Object.keys(nextCache).length === ALLOWED_CATEGORIES.length) {
        cachedCategoryVectors = nextCache;
      } else {
        // Use whatever vectors succeeded for this request without locking partial cache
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
  } catch {
    return null;
  }
}

async function classifyWithDecision2(
  apiKey: string,
  problemText: string,
  signal: AbortSignal,
): Promise<{ category: ScenarioCategory; pressureScore: number } | null> {
  const decisionModel = 'gemini-decision-2';
  const promptText = `Classify this real-life situation into one category (${ALLOWED_CATEGORIES.join(
    ', ',
  )}) and score initial pressure/volatility from 0 to 100.\nSituation: "${problemText}"`;

  const quotaCheck = consumeModelQuota(
    decisionModel,
    estimateTokens(promptText) + 120,
  );
  if (!quotaCheck.allowed) {
    return null;
  }

  try {
    const decisionUrl = `https://generativelanguage.googleapis.com/v1beta/models/${decisionModel}:generateContent?key=${encodeURIComponent(
      apiKey,
    )}`;

    const res = await fetch(decisionUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: promptText,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              category: {
                type: 'STRING',
                enum: [...ALLOWED_CATEGORIES],
              },
              pressureScore: {
                type: 'NUMBER',
              },
            },
            required: ['category', 'pressureScore'],
          },
          temperature: 0.1,
        },
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    const parsed = JSON.parse(text) as {
      category?: string;
      pressureScore?: number;
    };
    if (
      !parsed.category ||
      !ALLOWED_CATEGORIES.includes(parsed.category as ScenarioCategory)
    ) {
      return null;
    }

    const pressure =
      typeof parsed.pressureScore === 'number' && Number.isFinite(parsed.pressureScore)
        ? Math.max(0, Math.min(100, Math.round(parsed.pressureScore)))
        : 55;

    return {
      category: parsed.category as ScenarioCategory,
      pressureScore: pressure,
    };
  } catch {
    return null;
  }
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

  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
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
    res.status(400).json({ error: 'problemText is required' });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3900);

  try {
    // 1. Semantic match via gemini-embedding-2 (cosine similarity, cached anchor vectors)
    const semanticCategory = await matchCategoryWithEmbeddings(
      apiKey,
      problemText,
      controller.signal,
    );

    // 2. Calibrated category & pressure scoring via gemini-decision-2
    const decision = await classifyWithDecision2(
      apiKey,
      problemText,
      controller.signal,
    );
    const selectedCategory: ScenarioCategory =
      decision?.category ??
      semanticCategory ??
      detectCategoryFallback(problemText);
    const pressureScore = decision?.pressureScore ?? 55;

    // 3. Narrative personalisation via GEMINI_MODEL (default gemini-3.5-flash-lite)
    const prompt = [
      'You are personalising a 10-turn interactive fiction simulation called ALTER LIFE.',
      'Return ONLY structured JSON matching the schema.',
      'Rules:',
      '- Never invent resource names, game mechanics, formulas, or executable code.',
      '- Never give therapy, diagnosis, or financial/legal/medical advice.',
      '- Do not fabricate claims about the player’s real life beyond what they wrote.',
      '- Keep every title crisp (2–5 words) and every event description concise (1–2 sentences).',
      '- Use a moody, grounded indie-game tone.',
      `Player problem: "${problemText}"`,
      `Detected category: "${selectedCategory}"`,
      `Initial pressure score: ${pressureScore}/100`,
      `Starting emotion: "${currentEmotion}"`,
      `Desired emotion: "${desiredEmotion}"`,
      `Pace/difficulty: "${difficulty}"`,
      'Generate all 10 turns (turn 1 through turn 10).',
    ].join('\n');

    const modelQuota = consumeModelQuota(model, estimateTokens(prompt) + 900);
    if (!modelQuota.allowed) {
      res.status(429).json({ error: modelQuota.reason ?? 'Rate limit reached' });
      return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url, {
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
              category: { type: 'STRING', enum: [...ALLOWED_CATEGORIES] },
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

    if (!response.ok) {
      res.status(502).json({ error: 'Upstream Gemini request failed' });
      return;
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      res.status(502).json({ error: 'Empty Gemini response' });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const validEvents = Array.isArray(parsed.personalizedEvents)
      ? parsed.personalizedEvents.slice(0, 10)
      : [];

    if (
      typeof parsed.scenarioTitle !== 'string' ||
      typeof parsed.introLine !== 'string' ||
      typeof parsed.emotionShiftLabel !== 'string' ||
      validEvents.length === 0
    ) {
      res.status(502).json({ error: 'Invalid structured payload' });
      return;
    }

    res.status(200).json({
      category: ALLOWED_CATEGORIES.includes(parsed.category as ScenarioCategory)
        ? parsed.category
        : selectedCategory,
      scenarioTitle: parsed.scenarioTitle,
      protagonistName:
        typeof parsed.protagonistName === 'string'
          ? parsed.protagonistName
          : 'Player',
      introLine: parsed.introLine,
      emotionShiftLabel: parsed.emotionShiftLabel,
      pressureScore,
      personalizedEvents: validEvents,
    });
  } catch {
    res.status(504).json({ error: 'Personalisation timed out or failed' });
  } finally {
    clearTimeout(timeout);
  }
}
