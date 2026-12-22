import type { GameState } from '../types/game';
import { buildRunSummary } from '../game/engine';

interface EndingViewProps {
  gameState: GameState;
  onReplay: () => void;
  onNewRun: () => void;
}

export function EndingView({
  gameState,
  onReplay,
  onNewRun,
}: EndingViewProps) {
  const summary = buildRunSummary(gameState);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-4 py-8 sm:px-6">
      <section className="space-y-6 border-2 border-gold bg-abyss p-6 pixel-border-gold">
        <div>
          <p className="mb-2 font-pixel text-[10px] uppercase text-gold">
            {gameState.scenario.title} · Final Summary
          </p>
          <h1 className="font-pixel text-xl text-silver sm:text-2xl">
            {summary.endingTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-silver-dim">
            {summary.endingSummary}
          </p>
        </div>

        {/* Objective progress */}
        <div className="space-y-2 border-2 border-line bg-void/70 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-silver-dim">
              {summary.objectiveLabel}
            </span>
            <span className="font-pixel text-xs text-gold-bright">
              {summary.progressPercent}% ({summary.progress}/
              {summary.intendedProgress})
            </span>
          </div>
          <div className="h-3 w-full border border-line bg-abyss">
            <div
              className="h-full bg-gold transition-all"
              style={{ width: `${summary.progressPercent}%` }}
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

        {/* Turn recap */}
        <div className="space-y-2">
          <p className="font-pixel text-[10px] uppercase text-silver-dim">
            Decision Log ({summary.history.length} turns)
          </p>
          <div className="max-h-48 space-y-1.5 overflow-y-auto border border-line bg-void/60 p-3 text-xs">
            {summary.history.map((item) => (
              <div
                key={item.turn}
                className="flex items-center justify-between gap-3 border-b border-line/50 pb-1 last:border-b-0 last:pb-0"
              >
                <span className="text-silver">
                  <span className="mr-2 font-pixel text-[9px] text-gold">
                    T{item.turn}
                  </span>
                  {item.actionLabel}
                </span>
                <span className="shrink-0 text-[11px] text-silver-dim">
                  OBJ +{item.progressDelta}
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

        <div className="flex flex-wrap gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={onReplay}
            className="cursor-pointer border-2 border-gold bg-gold px-4 py-2 font-pixel text-[10px] uppercase text-void hover:bg-gold-bright"
          >
            Replay with a different strategy
          </button>
          <button
            type="button"
            onClick={onNewRun}
            className="cursor-pointer border-2 border-line bg-plum px-4 py-2 font-pixel text-[10px] uppercase text-silver hover:border-silver"
          >
            Back to start
          </button>
        </div>
      </section>
    </main>
  );
}
