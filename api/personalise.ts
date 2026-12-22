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

async function classifyWithDecision2(
  apiKey: string,
  problemText: string,
  signal: AbortSignal,
): Promise<{ category: ScenarioCategory; pressureScore: number } | null> {
  try {
    const decisionUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-decision-2:generateContent?key=${encodeURIComponent(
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
                text: `Classify this real-life situation into one category (${ALLOWED_CATEGORIES.join(
                  ', ',
                )}) and score initial pressure/volatility from 0 to 100.\nSituation: "${problemText}"`,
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
    // 1. Optional fast classification via gemini-decision-2
    const decision = await classifyWithDecision2(
      apiKey,
      problemText,
      controller.signal,
    );
    const selectedCategory: ScenarioCategory =
      decision?.category ?? detectCategoryFallback(problemText);
    const pressureScore = decision?.pressureScore ?? 55;

    // 2. Narrative personalisation via GEMINI_MODEL (default gemini-3.5-flash-lite)
    const prompt = [
      'You are personalising a 10-turn interactive fiction simulation called ALTER//LIFE.',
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
