export type CappedModel =
  | 'gemini-decision-2'
  | 'gemini-embedding-2'
  | 'gemini-3.5-flash-lite';

export interface ModelQuota {
  rpm: number; // Requests per minute
  rpd: number; // Requests per UTC day
  tpm: number; // Estimated tokens per minute
}

export const MODEL_QUOTAS: Record<CappedModel, ModelQuota> = {
  'gemini-decision-2': {
    rpm: 200,
    rpd: 10_000,
    tpm: 50_000,
  },
  'gemini-embedding-2': {
    rpm: 100,
    rpd: 1_000,
    tpm: 30_000,
  },
  'gemini-3.5-flash-lite': {
    rpm: 14,
    rpd: 500,
    tpm: 250_000,
  },
};

interface UsageEntry {
  ts: number;
  tokens: number;
}

interface ModelUsageState {
  minuteLog: UsageEntry[];
  dayKey: string;
  dayCount: number;
}

const usageByModel = new Map<string, ModelUsageState>();

function getUtcDayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

function getQuotaForModel(model: string): ModelQuota | null {
  if (model in MODEL_QUOTAS) {
    return MODEL_QUOTAS[model as CappedModel];
  }
  // Safe fallback for custom/aliased flash-lite model names
  if (model.includes('flash-lite')) {
    return MODEL_QUOTAS['gemini-3.5-flash-lite'];
  }
  if (model.includes('decision')) {
    return MODEL_QUOTAS['gemini-decision-2'];
  }
  if (model.includes('embedding')) {
    return MODEL_QUOTAS['gemini-embedding-2'];
  }
  return null;
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function consumeModelQuota(
  model: string,
  estimatedTokens: number,
): { allowed: boolean; reason?: string } {
  const quota = getQuotaForModel(model);
  if (!quota) {
    return { allowed: true };
  }

  const now = Date.now();
  const dayKey = getUtcDayKey(now);
  const minuteCutoff = now - 60_000;

  let state = usageByModel.get(model);
  if (!state) {
    state = { minuteLog: [], dayKey, dayCount: 0 };
    usageByModel.set(model, state);
  }

  if (state.dayKey !== dayKey) {
    state.dayKey = dayKey;
    state.dayCount = 0;
  }

  state.minuteLog = state.minuteLog.filter((entry) => entry.ts > minuteCutoff);

  const currentRpm = state.minuteLog.length;
  const currentTpm = state.minuteLog.reduce(
    (sum, entry) => sum + entry.tokens,
    0,
  );
  const tokensToCharge = Math.max(1, Math.round(estimatedTokens));

  if (currentRpm + 1 > quota.rpm) {
    return { allowed: false, reason: `${model} RPM cap reached (${quota.rpm})` };
  }
  if (state.dayCount + 1 > quota.rpd) {
    return { allowed: false, reason: `${model} RPD cap reached (${quota.rpd})` };
  }
  if (currentTpm + tokensToCharge > quota.tpm) {
    return { allowed: false, reason: `${model} TPM cap reached (${quota.tpm})` };
  }

  state.minuteLog.push({ ts: now, tokens: tokensToCharge });
  state.dayCount += 1;
  return { allowed: true };
}
