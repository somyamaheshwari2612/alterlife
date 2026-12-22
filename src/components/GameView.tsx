import { getCurrentEvent } from '../game/engine';
import { TOTAL_TURNS, type GameState, type Resources } from '../types/game';
import { PixelScene } from './PixelScene';

interface GameViewProps {
  gameState: GameState;
  onChooseAction: (actionId: string) => void;
  onBackToStart: () => void;
}

function formatDelta(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}

function DeltaPill({ label, value }: { label: string; value: number }) {
  if (value === 0) return null;
  const isPositive = value > 0;
  return (
    <span
      className={`border px-2 py-0.5 font-pixel text-[9px] ${
        isPositive
          ? 'border-teal/60 bg-teal/15 text-teal'
          : 'border-crimson/60 bg-crimson/15 text-crimson-bright'
      }`}
    >
      {label} {formatDelta(value)}
    </span>
  );
}

function ResourceBar({
  label,
  value,
  barClass,
}: {
  label: string;
  value: number;
  barClass: string;
}) {
  const isCritical = value <= 20;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between font-pixel text-[10px]">
        <span className={isCritical ? 'text-crimson-bright' : 'text-silver-dim'}>
          {label}
        </span>
        <span className={isCritical ? 'text-crimson-bright' : 'text-silver'}>
          {value}
          <span className="text-silver-dim/60">/100</span>
        </span>
      </div>
      <div className="h-2.5 w-full border border-line bg-void">
        <div
          className={`h-full transition-all duration-300 ${
            isCritical ? 'bg-crimson-bright' : barClass
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function renderActionHints(delta: Partial<Resources>) {
  const entries: Array<[string, number | undefined]> = [
    ['TIME', delta.time],
    ['ENERGY', delta.energy],
    ['STABILITY', delta.stability],
  ];
  return entries
    .filter((entry): entry is [string, number] => Boolean(entry[1]))
    .map(([label, value]) => (
      <span
        key={label}
        className={`text-[10px] font-medium ${
          value > 0 ? 'text-teal' : 'text-silver-dim'
        }`}
      >
        {label.slice(0, 4)} {formatDelta(value)}
      </span>
    ));
}

export function GameView({
  gameState,
  onChooseAction,
  onBackToStart,
}: GameViewProps) {
  const event = getCurrentEvent(gameState);
  const progressPercent = Math.min(
    100,
    Math.round(
      (gameState.progress / gameState.scenario.intendedProgress) * 100,
    ),
  );

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-6 sm:px-6">
      {/* Top HUD */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-2 border-line bg-abyss px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-pixel text-sm text-silver">
            ALTER<span className="text-gold">//</span>LIFE
          </span>
          <span className="text-xs font-medium text-silver-dim">
            {gameState.scenario.title}
          </span>
          <span className="border border-line bg-plum px-2 py-0.5 text-[10px] uppercase text-silver-dim">
            {gameState.setup.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-pixel text-xs text-gold">
            Turn {gameState.turn}/{TOTAL_TURNS}
          </span>
          <button
            type="button"
            onClick={onBackToStart}
            className="cursor-pointer border border-line px-2.5 py-1 text-xs text-silver-dim hover:border-silver hover:text-silver"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Resource strip */}
      <section className="space-y-3 border-2 border-line bg-abyss/90 p-3.5">
        <div className="grid gap-3 sm:grid-cols-3">
          <ResourceBar
            label="TIME"
            value={gameState.resources.time}
            barClass="bg-gold"
          />
          <ResourceBar
            label="ENERGY"
            value={gameState.resources.energy}
            barClass="bg-teal"
          />
          <ResourceBar
            label="STABILITY"
            value={gameState.resources.stability}
            barClass="bg-crimson-bright"
          />
        </div>

        {/* Turn timeline + objective progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-2.5">
          <div className="flex items-center gap-1" aria-label="Turn progress">
            {Array.from({ length: TOTAL_TURNS }, (_, idx) => {
              const step = idx + 1;
              const done = step < gameState.turn;
              const current = step === gameState.turn;
              return (
                <span
                  key={step}
                  className={`h-2 w-4 border transition ${
                    current
                      ? 'border-gold-bright bg-gold'
                      : done
                        ? 'border-gold/60 bg-gold/40'
                        : 'border-line bg-void'
                  }`}
                />
              );
            })}
          </div>
          <div className="text-xs text-silver-dim">
            {gameState.scenario.objectiveLabel}:{' '}
            <span className="font-semibold text-gold-bright">
              {progressPercent}%
            </span>
          </div>
        </div>
      </section>

      {/* Scene area */}
      <PixelScene
        category={gameState.scenario.category}
        turn={gameState.turn}
        subtitle={`Goal: ${gameState.setup.desiredEmotion}`}
      />

      {/* Immediate feedback layer */}
      {gameState.lastFeedback && (
        <section className="space-y-2 border-2 border-gold/50 bg-plum/70 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[9px] uppercase text-gold">
              Turn {gameState.lastFeedback.turn} Result ·{' '}
              {gameState.lastFeedback.actionLabel}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <DeltaPill label="TIME" value={gameState.lastFeedback.appliedDelta.time} />
              <DeltaPill
                label="ENERGY"
                value={gameState.lastFeedback.appliedDelta.energy}
              />
              <DeltaPill
                label="STABILITY"
                value={gameState.lastFeedback.appliedDelta.stability}
              />
              {gameState.lastFeedback.progressDelta > 0 && (
                <span className="border border-gold/60 bg-gold/15 px-2 py-0.5 font-pixel text-[9px] text-gold-bright">
                  OBJ +{gameState.lastFeedback.progressDelta}
                </span>
              )}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-silver">
            {gameState.lastFeedback.outcomeText}
          </p>
          {gameState.lastFeedback.criticalWarnings.length > 0 && (
            <div className="space-y-1 border-t border-crimson/40 pt-2">
              {gameState.lastFeedback.criticalWarnings.map((warning) => (
                <p
                  key={warning}
                  className="text-xs font-medium text-crimson-bright"
                >
                  ⚠ {warning}
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Event panel */}
      <section className="border-2 border-line bg-abyss p-5 pixel-border">
        <p className="mb-1 font-pixel text-[10px] uppercase text-gold">
          Event {event.turn} of {TOTAL_TURNS}
        </p>
        <h2 className="text-xl font-bold text-silver">{event.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-silver-dim">
          {event.description}
        </p>
      </section>

      {/* Action cards (always exactly 3) */}
      <section className="grid gap-3 sm:grid-cols-3">
        {event.actions.map((action, index) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onChooseAction(action.id)}
            className="group flex cursor-pointer flex-col justify-between border-2 border-line bg-plum p-4 text-left transition hover:border-gold hover:bg-plum-soft active:translate-y-0.5"
          >
            <div>
              <p className="mb-1.5 font-pixel text-[9px] text-silver-dim group-hover:text-gold">
                OPTION 0{index + 1}
              </p>
              <p className="text-sm font-bold text-gold-bright">
                {action.label}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-silver-dim">
                {action.description}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-1 border-t border-line/70 pt-2">
              {renderActionHints(action.delta)}
            </div>
          </button>
        ))}
      </section>
    </main>
  );
}
