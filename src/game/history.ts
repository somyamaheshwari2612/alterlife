import type { EmotionAlignment, ScenarioCategory } from '../types/game';

const STORAGE_KEY = 'alterlife_recent_runs_v1';
const MAX_RUNS = 8;

export interface SavedRunEntry {
  id: string;
  timestamp: string;
  category: ScenarioCategory;
  scenarioTitle: string;
  endingTitle: string;
  progressPercent: number;
  alignment: EmotionAlignment;
  difficulty: string;
}

export function loadRecentRuns(): SavedRunEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SavedRunEntry => {
        if (!item || typeof item !== 'object') return false;
        const r = item as Record<string, unknown>;
        return (
          typeof r.id === 'string' &&
          typeof r.scenarioTitle === 'string' &&
          typeof r.endingTitle === 'string' &&
          typeof r.progressPercent === 'number'
        );
      })
      .slice(0, MAX_RUNS);
  } catch {
    return [];
  }
}

export function saveRecentRun(entry: SavedRunEntry): SavedRunEntry[] {
  const existing = loadRecentRuns();
  const next = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(
    0,
    MAX_RUNS,
  );
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
  return next;
}
