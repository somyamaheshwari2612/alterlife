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

function getSceneBubble(gameState: GameState): {
  emoji: string;
  text: string;
  isAlert: boolean;
} {
  const { time, energy, stability } = gameState.resources;
  const last = gameState.lastFeedback;

  if (last && last.triggeredEchoes.length > 0) {
    return { emoji: '🌀', text: 'Earlier echo hit!', isAlert: false };
  }
  if (last && last.criticalWarnings.length > 0) {
    return { emoji: '‼️', text: 'Critical pressure!', isAlert: true };
  }
  if (time <= 20) {
    return { emoji: '⏰', text: 'Clock running out', isAlert: true };
  }
  if (energy <= 20) {
    return { emoji: '🪫', text: 'Running on fumes', isAlert: true };
  }
  if (stability <= 20) {
    return { emoji: '‼️', text: 'Hold steady...', isAlert: true };
  }
  if (last) {
    if (last.progressDelta >= 12) {
      return { emoji: '✨', text: 'Real momentum!', isAlert: false };
    }
    if (last.appliedDelta.energy > 0 || last.appliedDelta.stability >= 6) {
      return { emoji: '🌿', text: 'Breathing room', isAlert: false };
    }
    if (
      last.appliedDelta.stability < 0 ||
      last.appliedDelta.energy <= -10
    ) {
      return { emoji: '😓', text: 'That took a toll', isAlert: false };
    }
    return { emoji: '💭', text: 'Keep moving', isAlert: false };
  }

  const snippet = gameState.setup.problemText.trim();
  const shortProblem =
    snippet.length > 26 ? `${snippet.slice(0, 24).trimEnd()}…` : snippet;

  const emotionEmoji: Record<string, string> = {
    Restless: '⚡',
    Overwhelmed: '‼️',
    Stuck: '🧩',
    Anxious: '😰',
    Tired: '😴',
    Resourceful: '🛠️',
    Focused: '🎯',
    Calm: '🌿',
    Confident: '🔥',
    Steady: '⚖️',
  };

  return {
    emoji: emotionEmoji[gameState.setup.currentEmotion] ?? '💭',
    text: shortProblem,
    isAlert: gameState.setup.currentEmotion === 'Overwhelmed',
  };
}

export function GameView({
  gameState,
  onChooseAction,
  onBackToStart,
}: GameViewProps) {
  const event = getCurrentEvent(gameState);
  const bubble = getSceneBubble(gameState);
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
          <div className="flex flex-wrap items-center gap-3 text-xs text-silver-dim">
            {gameState.pendingEchoes.length > 0 && (
              <span className="border border-gold/50 bg-gold/10 px-2 py-0.5 font-pixel text-[9px] text-gold-bright">
                ◎ {gameState.pendingEchoes.length} Echo
                {gameState.pendingEchoes.length === 1 ? '' : 'es'} Queued
                {' · '}T
                {gameState.pendingEchoes
                  .map((e) => e.targetTurn)
                  .sort((a, b) => a - b)
                  .join(', T')}
              </span>
            )}
            <span>
              {gameState.scenario.objectiveLabel}:{' '}
              <span className="font-semibold text-gold-bright">
                {progressPercent}%
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Scene area */}
      <PixelScene
        category={gameState.scenario.category}
        turn={gameState.turn}
        resources={gameState.resources}
        bubbleEmoji={bubble.emoji}
        bubbleText={bubble.text}
        isAlert={bubble.isAlert}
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
              {gameState.lastFeedback.queuedEcho && (
                <span className="border border-teal/70 bg-teal/15 px-2 py-0.5 font-pixel text-[9px] text-teal">
                  + Echo Queued · Turn{' '}
                  {gameState.lastFeedback.queuedEcho.targetTurn}
                </span>
              )}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-silver">
            {gameState.lastFeedback.outcomeText}
          </p>

          {/* Triggered delayed echo toasts */}
          {gameState.lastFeedback.triggeredEchoes.length > 0 && (
            <div className="space-y-1.5 border-t border-teal/40 pt-2">
              {gameState.lastFeedback.triggeredEchoes.map((echo) => (
                <div
                  key={echo.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-teal/60 bg-void/80 px-3 py-2"
                >
                  <p className="text-xs text-teal">
                    <span className="mr-1.5 font-pixel text-[9px] uppercase text-gold-bright">
                      Echo
                    </span>
                    {echo.message}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <DeltaPill label="TIME" value={echo.appliedDelta.time} />
                    <DeltaPill
                      label="ENERGY"
                      value={echo.appliedDelta.energy}
                    />
                    <DeltaPill
                      label="STABILITY"
                      value={echo.appliedDelta.stability}
                    />
                    {echo.progressDelta > 0 && (
                      <span className="border border-gold/60 bg-gold/15 px-2 py-0.5 font-pixel text-[9px] text-gold-bright">
                        OBJ +{echo.progressDelta}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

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
