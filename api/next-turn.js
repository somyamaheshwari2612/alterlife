import { GoogleGenAI } from '@google/genai';

const DELIMITER = '---CHOICES_JSON---';

// Self-contained per-instance rate cap for gemini-3.5-flash-lite
// (14 RPM · 500 RPD · 250K TPM)
const QUOTA = { rpm: 14, rpd: 500, tpm: 250_000 };
const rateState = {
  minuteLog: [],
  dayKey: '',
  dayCount: 0,
};

function consumeFlashLiteQuota(estimatedTokens) {
  const now = Date.now();
  const dayKey = new Date(now).toISOString().slice(0, 10);
  const cutoff = now - 60_000;

  if (rateState.dayKey !== dayKey) {
    rateState.dayKey = dayKey;
    rateState.dayCount = 0;
  }

  rateState.minuteLog = rateState.minuteLog.filter((entry) => entry.ts > cutoff);
  const currentTpm = rateState.minuteLog.reduce((sum, e) => sum + e.tokens, 0);

  if (rateState.minuteLog.length + 1 > QUOTA.rpm) {
    return { allowed: false, reason: 'rate_limited_rpm' };
  }
  if (rateState.dayCount + 1 > QUOTA.rpd) {
    return { allowed: false, reason: 'rate_limited_rpd' };
  }
  if (currentTpm + estimatedTokens > QUOTA.tpm) {
    return { allowed: false, reason: 'rate_limited_tpm' };
  }

  rateState.minuteLog.push({ ts: now, tokens: estimatedTokens });
  rateState.dayCount += 1;
  return { allowed: true };
}

function stripDashes(value) {
  return String(value).replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',');
}

function normalizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const valid = [];
  for (const item of rawHistory.slice(-10)) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'model' ? 'model' : 'user';
    if (Array.isArray(item.parts) && item.parts.length > 0) {
      const textPart = item.parts
        .map((p) => (typeof p?.text === 'string' ? p.text : ''))
        .join('')
        .trim();
      if (textPart) {
        valid.push({ role, parts: [{ text: textPart.slice(0, 1200) }] });
      }
    } else if (typeof item.text === 'string' && item.text.trim()) {
      valid.push({ role, parts: [{ text: item.text.trim().slice(0, 1200) }] });
    }
  }
  return valid;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Content-Type', 'application/json');
    res.status(405).json({ error: 'Method not allowed', debugReason: 'method_not_allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    console.error('[next-turn] GEMINI_API_KEY is missing from process.env');
    res.setHeader('Content-Type', 'application/json');
    res.status(503).json({
      error: 'GEMINI_API_KEY not configured',
      debugReason: 'missing_api_key',
    });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const problemText =
    typeof body.problemText === 'string' ? body.problemText.trim().slice(0, 400) : '';
  const currentEmotion =
    typeof body.currentEmotion === 'string' ? body.currentEmotion.trim().slice(0, 40) : 'Restless';
  const desiredEmotion =
    typeof body.desiredEmotion === 'string' ? body.desiredEmotion.trim().slice(0, 40) : 'Resourceful';
  const difficulty =
    typeof body.difficulty === 'string' ? body.difficulty.trim().slice(0, 20) : 'normal';
  const turnNumber = Math.max(1, Math.min(50, Math.round(Number(body.turnNumber) || 1)));
  const maxTurns = Math.max(10, Math.min(50, Math.round(Number(body.maxTurns) || 10)));
  const actNumber = Math.max(1, Math.min(5, Math.round(Number(body.actNumber) || 1)));
  const chapterSummary =
    typeof body.chapterSummary === 'string'
      ? body.chapterSummary.trim().slice(0, 1000)
      : '';
  const resources = body.resources && typeof body.resources === 'object' ? body.resources : { time: 75, energy: 75, stability: 70 };
  const lastChoice =
    typeof body.lastChoice === 'string' ? body.lastChoice.trim().slice(0, 200) : '';
  const queuedEchoes = Array.isArray(body.queuedEchoes) ? body.queuedEchoes : [];
  const history = normalizeHistory(body.history);

  if (!problemText) {
    res.setHeader('Content-Type', 'application/json');
    res.status(400).json({ error: 'problemText is required', debugReason: 'missing_problem_text' });
    return;
  }

  const quota = consumeFlashLiteQuota(Math.ceil((problemText.length + 1200) / 4));
  if (!quota.allowed) {
    console.error('[next-turn] quota blocked:', quota.reason);
    res.setHeader('Content-Type', 'application/json');
    res.status(429).json({
      error: 'Rate limit reached for next-turn generation',
      debugReason: quota.reason,
    });
    return;
  }

  const timeVal = Number(resources.time ?? 75);
  const energyVal = Number(resources.energy ?? 75);
  const stabilityVal = Number(resources.stability ?? 70);

  const resourceStateNote = [
    `TIME=${timeVal}/100 (${timeVal <= 30 ? 'LOW: running out of time' : timeVal >= 50 ? 'HEALTHY: decent breathing room on the clock' : 'MODERATE'})`,
    `ENERGY=${energyVal}/100 (${energyVal <= 30 ? 'LOW: genuinely tired/drained' : energyVal >= 50 ? 'HEALTHY: solid stamina, do NOT claim exhausted or out of energy' : 'MODERATE'})`,
    `STABILITY=${stabilityVal}/100 (${stabilityVal <= 30 ? 'LOW: stressed/shaky' : stabilityVal >= 50 ? 'HEALTHY: steady mindset, do NOT claim panicking or falling apart' : 'MODERATE'})`,
  ].join(' | ');

  const systemInstruction = [
    'You are the ALTER LIFE game master for a multi-act situation simulator (up to 5 Acts / 50 turns).',
    `Generate ONLY the next single turn (Day ${actNumber}, Turn ${turnNumber} of ${maxTurns}), directly responding to the player last choice, current resources, and any triggered echoes.`,
    chapterSummary
      ? `Prior chapter summary (treat this as a New Day / direct sequel to these events): ${chapterSummary}`
      : 'Opening chapter (Day 1).',
    'Resource accuracy rules (STRICT):',
    '- ONLY mention low Time, Energy, or Stability if that exact stat is <= 30.',
    '- If a stat is >= 50, describe the player as having decent breathing room for it. Never claim "no energy" or "out of time" when the stat is >= 45.',
    'Voice rules:',
    '- Write like a sharp, relatable 20-year-old actually living through the situation: short sentences, modern phrasing, dry humor, zero cringe slang overload.',
    '- No dramatic, poetic, or Shakespearean phrasing.',
    '- STRICT PUNCTUATION: Never use em dashes or en dashes. Use periods, commas, colons, or parentheses only.',
    '- Ground every detail in the player actual problem. Never repeat generic scenarios or give therapy, medical, legal, or financial advice.',
    'Output format MUST be strictly:',
    '1. Concise event description (2 short sentences, plain prose, NO markdown headers, NO JSON).',
    `2. The exact line delimiter: ${DELIMITER}`,
    '3. Raw valid JSON object (NO code fences) with this exact shape:',
    '{"title":"Short 2-5 word title","choices":[{"label":"...","desc":"Short 1-sentence tradeoff","time":-8,"energy":-6,"stability":4,"tag":"grind","echo":null},{"label":"...","desc":"...","time":-10,"energy":-5,"stability":-2,"tag":"risk","echo":"Optional delayed consequence note"},{"label":"...","desc":"...","time":-6,"energy":10,"stability":6,"tag":"boundary","echo":null}]}',
    'Rules for JSON:',
    '- You MUST return exactly 3 distinct, specific choices with creative labels and 1-line descriptions. Never leave any field empty or generic.',
    '- Keep their exact order and match each label/desc directly to its own time/energy/stability values.',
    '- time, energy, stability MUST be integers between -16 and +14.',
    '- tag MUST be one of: grind, avoidance, boundary, risk.',
    '- echo is either null or a short 5 to 12 word future consequence string.',
  ].join('\n');

  const echoSummary =
    queuedEchoes.length > 0
      ? queuedEchoes
          .map((e) => (typeof e === 'string' ? e : e?.message || e?.label || ''))
          .filter(Boolean)
          .join(' | ')
      : 'None';

  const userPrompt = [
    `Core problem: "${problemText}"`,
    `Emotion goal: ${currentEmotion} → ${desiredEmotion}`,
    `Difficulty/pace: ${difficulty}`,
    `Current turn: Day ${actNumber} · ${turnNumber}/${maxTurns}`,
    `Resources now: ${resourceStateNote}`,
    `Last choice taken: ${lastChoice || '(Opening turn: no previous choice yet)'}`,
    `Triggered echoes arriving now: ${echoSummary}`,
    `Write Turn ${turnNumber} now.`,
  ].join('\n');

  const modelChain = Array.from(
    new Set([model, 'gemini-3.1-flash-lite'].filter(Boolean)),
  );

  let wroteHeaders = false;
  let lastStatus = 502;
  let lastFallbackReason = 'Offline / API unavailable';

  for (const activeModel of modelChain) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);

    try {
      const ai = new GoogleGenAI({ apiKey });
      const chat = ai.chats.create({
        model: activeModel,
        config: {
          systemInstruction,
          temperature: 0.8,
          maxOutputTokens: 650,
        },
        history,
      });

      const stream = await chat.sendMessageStream({
        message: userPrompt,
      });

      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Transfer-Encoding', 'chunked');
      res.setHeader('X-Accel-Buffering', 'no');
      if (typeof res.flushHeaders === 'function') {
        res.flushHeaders();
      }
      wroteHeaders = true;

      for await (const chunk of stream) {
        if (controller.signal.aborted) {
          break;
        }
        const text = chunk?.text;
        if (text) {
          res.write(stripDashes(text));
        }
      }

      res.end();
      clearTimeout(timeout);
      return;
    } catch (err) {
      clearTimeout(timeout);
      console.error(`[next-turn] failed for ${activeModel}:`, err);
      const message = err instanceof Error ? err.message : String(err);
      const is503 = message.includes('503') || message.toLowerCase().includes('unavailable');
      const is429 = message.includes('429') || message.toLowerCase().includes('rate');
      const isAbort =
        err instanceof Error &&
        (err.name === 'AbortError' || message.toLowerCase().includes('abort'));

      lastStatus = isAbort ? 504 : is429 ? 429 : is503 ? 503 : 502;
      lastFallbackReason = is503
        ? 'Model high demand (503)'
        : is429
          ? 'Rate limit reached (429)'
          : isAbort
            ? 'Request timed out'
            : 'Offline / API unavailable';

      if (wroteHeaders) {
        res.end();
        return;
      }
      // Retry next model in chain if we haven't started streaming yet
    }
  }

  res.setHeader('Content-Type', 'application/json');
  res.status(lastStatus).json({
    error: lastFallbackReason,
    debugReason: lastStatus === 504 ? 'timeout' : lastStatus === 429 ? 'rate_limited' : 'gemini_error',
    fallbackReason: lastFallbackReason,
  });
}
