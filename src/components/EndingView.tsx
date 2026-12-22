import { useState } from 'react';
import type { SavedRunEntry } from '../game/history';
import {
  downloadRealityCheckCard,
  shareRealityCheckCard,
} from '../game/shareCard';
import {
  MAX_TOTAL_TURNS,
  toRomanAct,
  type BehaviourTag,
  type GameState,
} from '../types/game';
import { buildRunSummary } from '../game/engine';

interface EndingViewProps {
  gameState: GameState;
  recentRuns?: SavedRunEntry[];
  onContinueNextAct?: () => void;
  onReplay: () => void;
  onNewRun: () => void;
}

const TONE_CLASSES = {
  gold: 'border-gold text-gold-bright',
  crimson: 'border-crimson-bright text-crimson-bright',
  teal: 'border-teal text-teal',
  silver: 'border-silver text-silver',
} as const;

const ALIGNMENT_CLASSES = {
  closer: 'border-teal/60 bg-teal/15 text-teal',
  away: 'border-crimson/60 bg-crimson/15 text-crimson-bright',
  unexpected: 'border-gold/60 bg-gold/15 text-gold-bright',
} as const;

const TAG_ORDER: BehaviourTag[] = ['grind', 'avoidance', 'boundary', 'risk'];

const HUMAN_TAG_LABELS: Record<BehaviourTag, string> = {
  grind: 'Hustle',
  avoidance: 'Procrastinating',
  boundary: 'Setting Limits',
  risk: 'Taking Risks',
};

function describePlayStyle(counts: Record<BehaviourTag, number>): string {
  const parts: string[] = [];
  if ((counts.grind ?? 0) >= 2) parts.push('pushed hard');
  if ((counts.boundary ?? 0) >= 2) parts.push('protected your peace');
  if ((counts.risk ?? 0) >= 2) parts.push('took a few big swings');
  if ((counts.avoidance ?? 0) >= 2) parts.push('stalled when things got awkward');

  if (parts.length === 0) return 'You mixed your approach and adapted as things came up.';
  if (parts.length === 1) return `Mostly, you ${parts[0]}.`;
  if (parts.length === 2) return `You ${parts[0]} and ${parts[1]}.`;
  return `You ${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}.`;
}

function formatLogProgress(delta: number): string {
  if (delta >= 14) return 'Big win';
  if (delta >= 8) return 'Steady step';
  if (delta > 0) return `Progress +${delta}`;
  return 'Reset';
}

function formatPlainEcho(message: string, sourceTurn: number, triggeredTurn: number): string {
  const cleaned = message.replace(/^From Turn \d+:\s*/i, '').trim();
  return `Back on Turn ${sourceTurn}, your choice caused: ${cleaned} (hit on Turn ${triggeredTurn}).`;
}

export function EndingView({
  gameState,
  recentRuns = [],
  onContinueNextAct,
  onReplay,
  onNewRun,
}: EndingViewProps) {
  const [shareStatus, setShareStatus] = useState<'idle' | 'working' | 'saved'>(
    'idle',
  );
  const [downloading, setDownloading] = useState(false);
  const canContinue =
    gameState.turn === gameState.maxTurns &&
    gameState.maxTurns < MAX_TOTAL_TURNS &&
    Boolean(onContinueNextAct);
  const isGrandFinale = gameState.maxTurns >= MAX_TOTAL_TURNS;
  const summary = buildRunSummary(gameState);

  async function handleShareToFriends() {
    if (shareStatus === 'working') return;
    setShareStatus('working');
    try {
      const outcome = await shareRealityCheckCard(gameState, summary);
      if (outcome === 'fallback') {
        setShareStatus('saved');
        window.setTimeout(() => setShareStatus('idle'), 2800);
      } else {
        setShareStatus('idle');
      }
    } catch {
      setShareStatus('idle');
    }
  }

  async function handleDownloadCard() {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadRealityCheckCard(gameState, summary);
    } finally {
      setDownloading(false);
    }
  }
  const { emotionalJourney } = summary;
  const maxTagCount = Math.max(
    1,
    ...TAG_ORDER.map((tag) => summary.tagCounts[tag] ?? 0),
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center px-4 py-6 sm:px-6 lg:px-8">
      <section
        className={`space-y-5 border-2 bg-abyss p-4 pixel-border-gold sm:space-y-6 sm:p-6 ${
          TONE_CLASSES[summary.ending.tone].split(' ')[0]
        }`}
      >
        {/* Archetype headline */}
        <div>
          <p className="mb-2 font-pixel text-xs uppercase tracking-[0.14em] text-gold">
            {gameState.scenario.title} · ACT {toRomanAct(gameState.actNumber)}{' '}
            Ending
          </p>
          {isGrandFinale && (
            <div className="mb-2 inline-block border border-gold bg-gold/15 px-2.5 py-1 font-pixel text-xs uppercase tracking-wider text-gold-bright">
              FINALE · 50/50 TURNS REACHED
            </div>
          )}
          <h1
            className={`font-display text-2xl font-bold tracking-[0.06em] sm:text-3xl ${
              TONE_CLASSES[summary.ending.tone].split(' ')[1]
            }`}
          >
            {summary.ending.title}
          </h1>
          <p className="mt-3 font-body text-base leading-relaxed text-silver-dim sm:text-lg">
            {summary.ending.description}
          </p>
        </div>

        {/* Objective progress (clamped cleanly to 100%, no 120/100 overflow) */}
        <div className="space-y-2 border-2 border-line bg-void/70 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-silver-dim">
              {summary.objectiveLabel}
            </span>
            <span className="font-pixel text-xs text-gold-bright">
              {Math.min(100, summary.progressPercent)}%
            </span>
          </div>
          <div className="h-3 w-full border border-line bg-abyss">
            <div
              className="h-full bg-gold transition-all"
              style={{ width: `${Math.min(100, summary.progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Final resources */}
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'TIME', value: summary.finalResources.time },
            { label: 'ENERGY', value: summary.finalResources.energy },
            { label: 'STABILITY', value: summary.finalResources.stability },
          ].map((res) => (
            <div
              key={res.label}
              className="border border-line bg-plum/60 px-3 py-2.5"
            >
              <p className="font-pixel text-[9px] text-silver-dim">
                {res.label}
              </p>
              <p className="mt-1 font-pixel text-base text-silver">
                {res.value}
                <span className="text-[10px] text-silver-dim">/100</span>
              </p>
            </div>
          ))}
        </div>

        {/* Emotional Journey */}
        <div className="space-y-3 border-2 border-line bg-void/65 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-pixel text-[10px] uppercase text-gold">
              Emotional Journey
            </p>
            <span
              className={`border px-2 py-0.5 font-pixel text-[9px] uppercase ${
                ALIGNMENT_CLASSES[emotionalJourney.alignment]
              }`}
            >
              {emotionalJourney.alignmentLabel}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div className="border border-line bg-abyss px-3 py-2">
              <p className="font-pixel text-[8px] uppercase text-silver-dim">
                Start
              </p>
              <p className="mt-1 text-sm font-semibold text-silver">
                {emotionalJourney.start}
              </p>
            </div>
            <div className="border border-line bg-abyss px-3 py-2">
              <p className="font-pixel text-[8px] uppercase text-silver-dim">
                Turn 5
              </p>
              <p className="mt-1 text-sm font-semibold text-gold-bright">
                {emotionalJourney.midpoint.label}
              </p>
            </div>
            <div className="border border-line bg-abyss px-3 py-2">
              <p className="font-pixel text-[8px] uppercase text-silver-dim">
                Finish
              </p>
              <p className="mt-1 text-sm font-semibold text-teal">
                {emotionalJourney.finish.label}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-silver-dim">
            Desired state:{' '}
            <span className="font-semibold text-silver">
              {emotionalJourney.desired}
            </span>
            . {emotionalJourney.reflection}
          </p>
        </div>

        {/* How You Handled It + That Decision Came Back */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2.5 border border-line bg-plum/50 p-4">
            <p className="font-pixel text-xs uppercase text-silver-dim">
              How You Handled It
            </p>
            <p className="font-body text-[15px] leading-snug text-gold-bright">
              {describePlayStyle(summary.tagCounts)}
            </p>
            <div className="space-y-1.5 pt-1">
              {TAG_ORDER.map((tag) => {
                const count = summary.tagCounts[tag] ?? 0;
                const width = Math.round((count / maxTagCount) * 100);
                return (
                  <div key={tag} className="flex items-center gap-2 text-xs">
                    <span className="w-28 shrink-0 font-body text-[#D6CBB8]">
                      {HUMAN_TAG_LABELS[tag]}
                    </span>
                    <div className="h-2 flex-1 border border-line bg-void">
                      <div
                        className={`h-full ${
                          tag === summary.dominantTag
                            ? 'bg-gold'
                            : 'bg-silver-dim/60'
                        }`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                    <span className="w-4 text-right font-pixel text-silver">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border border-line bg-plum/50 p-4">
            <p className="font-pixel text-xs uppercase text-silver-dim">
              That Decision Came Back
            </p>
            {summary.notableEcho ? (
              <>
                <p className="font-body text-[15px] font-semibold text-teal">
                  Turn {summary.notableEcho.sourceTurn} → Turn{' '}
                  {summary.notableEcho.triggeredTurn}
                </p>
                <p className="font-body text-[14px] leading-relaxed text-[#D6CBB8]">
                  {formatPlainEcho(
                    summary.notableEcho.message,
                    summary.notableEcho.sourceTurn,
                    summary.notableEcho.triggeredTurn,
                  )}
                </p>
              </>
            ) : (
              <p className="font-body text-[14px] leading-relaxed text-[#B5AA9A]">
                None of your earlier choices circled back on this run. Taking
                bigger early moves usually leaves more ripples later.
              </p>
            )}
          </div>
        </div>

        {/* Turn recap */}
        <div className="space-y-2">
          <p className="font-pixel text-xs uppercase text-silver-dim">
            What You Did ({summary.history.length} turns)
          </p>
          <div className="max-h-40 space-y-1.5 overflow-y-auto border border-line bg-void/60 p-3 text-xs">
            {summary.history.map((item) => (
              <div
                key={item.turn}
                className="flex items-center justify-between gap-3 border-b border-line/50 pb-1 last:border-b-0 last:pb-0"
              >
                <span className="font-body text-[13px] text-silver">
                  <span className="mr-2 font-pixel text-xs text-gold">
                    T{item.turn}
                  </span>
                  {item.actionLabel}
                </span>
                <span className="shrink-0 font-pixel text-[11px] text-[#D6CBB8]">
                  {formatLogProgress(item.progressDelta)}
                </span>
              </div>
            ))}
          </div>
          {summary.criticalTurns > 0 && (
            <p className="text-xs text-crimson-bright">
              Critical resource warnings hit on {summary.criticalTurns} turn
              {summary.criticalTurns === 1 ? '' : 's'}.
            </p>
          )}
        </div>

        {recentRuns.length > 1 && (
          <div className="space-y-2 border-t border-line/60 pt-4">
            <p className="font-pixel text-sm uppercase text-silver-dim">
              Recent Runs ({recentRuns.length})
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {recentRuns.slice(0, 4).map((run) => (
                <div
                  key={run.id}
                  className="flex items-center justify-between gap-2 border border-line/50 bg-void/60 px-3 py-1.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-body text-sm text-silver">
                      {run.endingTitle}
                    </p>
                    <p className="truncate text-[11px] text-silver-dim">
                      {run.scenarioTitle} · {run.difficulty}
                    </p>
                  </div>
                  <span className="shrink-0 font-pixel text-sm text-gold-bright">
                    {run.progressPercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shareable Reality Check Card actions */}
        <div className="flex flex-col gap-2.5 border-t border-line/60 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={handleShareToFriends}
            disabled={shareStatus === 'working'}
            className="min-h-[42px] w-full cursor-pointer border border-gold bg-gold/15 px-5 py-2 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-gold-bright transition hover:bg-gold hover:text-void disabled:opacity-60 sm:w-auto"
          >
            {shareStatus === 'working'
              ? 'Preparing Card...'
              : shareStatus === 'saved'
                ? 'Saved PNG + Link Copied!'
                : 'Share to Friends'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={downloading}
            className="min-h-[42px] w-full cursor-pointer border border-[#6E5528] bg-transparent px-4 py-2 font-pixel text-xs uppercase tracking-wider text-[#B5AA9A] transition hover:border-gold hover:text-gold-bright disabled:opacity-60 sm:w-auto"
          >
            {downloading ? 'Saving...' : 'Download Card'}
          </button>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-line pt-4 sm:flex-row sm:flex-wrap sm:gap-3">
          {canContinue && onContinueNextAct && (
            <button
              type="button"
              onClick={onContinueNextAct}
              className="min-h-[46px] w-full cursor-pointer border-2 border-gold bg-gold/20 px-5 py-2.5 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-gold-bright transition hover:bg-gold hover:text-void sm:w-auto sm:text-sm"
            >
              Start Day {gameState.actNumber + 1} · Same Story (+10 turns) →
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="min-h-[46px] w-full cursor-pointer border border-line bg-plum px-4 py-2 font-pixel text-xs uppercase tracking-wider text-silver transition hover:border-gold hover:text-gold-bright sm:w-auto"
          >
            Replay from Start
          </button>
          <button
            type="button"
            onClick={onNewRun}
            className="min-h-[46px] w-full cursor-pointer border border-line/70 bg-transparent px-4 py-2 font-pixel text-xs uppercase tracking-wider text-[#B5AA9A] transition hover:border-silver hover:text-silver sm:w-auto"
          >
            Back to start
          </button>
        </div>
      </section>
    </main>
  );
}
