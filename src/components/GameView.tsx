import { useState } from 'react';
import {
  adjustDescriptionForResources,
  getCurrentEvent,
} from '../game/engine';
import {
  toRomanAct,
  TURNS_PER_ACT,
  type GameState,
  type Resources,
} from '../types/game';
import { PixelScene } from './PixelScene';

interface GameViewProps {
  gameState: GameState;
  onChooseAction: (actionId: string) => void;
  onWildcardMove?: (customAction: string) => void;
  isWildcardLoading?: boolean;
  isStreamingTurn?: boolean;
  streamingNarrative?: string;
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
      className={`border px-2 py-0.5 font-pixel text-xs font-medium leading-none ${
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
  healthyClass,
  isStability = false,
}: {
  label: string;
  value: number;
  healthyClass: string;
  isStability?: boolean;
}) {
  const isCritical = isStability ? value <= 35 : value <= 20;
  const barClass = isStability
    ? value <= 35
      ? 'bg-crimson-bright'
      : value <= 40
        ? 'bg-gold-deep'
        : 'bg-teal'
    : isCritical
      ? 'bg-crimson-bright'
      : healthyClass;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between font-pixel text-xs font-medium leading-none sm:text-[13px]">
        <span className={isCritical ? 'text-crimson-bright' : 'text-[#B5AA9A]'}>
          {label}
        </span>
        <span className={isCritical ? 'text-crimson-bright' : 'text-silver'}>
          {value}
          <span className="text-silver-dim/70">/100</span>
        </span>
      </div>
      <div className="h-2 w-full border border-line/70 bg-void">
        <div
          className={`h-full transition-all duration-300 ${barClass}`}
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
  onWildcardMove,
  isWildcardLoading = false,
  isStreamingTurn = false,
  streamingNarrative = '',
  onBackToStart,
}: GameViewProps) {
  const [wildcardOpen, setWildcardOpen] = useState(false);
  const [wildcardText, setWildcardText] = useState('');
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const event = getCurrentEvent(gameState);
  const bubble = getSceneBubble(gameState);
  const progressPercent = Math.min(
    100,
    Math.round(
      (gameState.progress / gameState.scenario.intendedProgress) * 100,
    ),
  );

  function submitWildcard(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = wildcardText.trim();
    if (!cleaned || !onWildcardMove || isWildcardLoading) return;
    onWildcardMove(cleaned);
    setWildcardText('');
    setWildcardOpen(false);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-2.5 px-4 py-3 sm:px-6 lg:px-8">
      {/* Top HUD */}
      <header className="flex flex-wrap items-center justify-between gap-2 border border-line bg-abyss px-3 py-2 sm:px-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="font-heading text-sm font-semibold tracking-[0.12em] text-silver sm:text-base">
            ALTER <span className="text-gold">LIFE</span>
          </span>
          <span className="hidden font-body text-sm italic text-[#D6CBB8] sm:inline">
            {gameState.scenario.title}
          </span>
          <span className="border border-line/70 bg-plum px-2 py-0.5 font-pixel text-xs uppercase tracking-wider text-[#B5AA9A]">
            {gameState.setup.difficulty === 'easy'
              ? 'Chill'
              : gameState.setup.difficulty === 'hard'
                ? 'Chaotic'
                : 'Balanced'}
          </span>
          <span
            className={`hidden border px-2 py-0.5 font-pixel text-xs uppercase tracking-wider sm:inline ${
              gameState.isStandardScenario
                ? 'border-line/60 bg-void text-[#B5AA9A]'
                : 'border-gold/60 bg-gold/10 text-gold-bright'
            }`}
          >
            {gameState.isStandardScenario ? 'Standard scenario' : 'Personalised'}
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="font-pixel text-[13px] font-semibold text-gold sm:text-sm">
            ACT {toRomanAct(gameState.actNumber)} · T{gameState.turn}/
            {gameState.maxTurns}
          </span>
          <button
            type="button"
            onClick={onBackToStart}
            className="cursor-pointer border border-line/70 px-2.5 py-0.5 font-pixel text-xs text-[#B5AA9A] hover:border-silver hover:text-silver"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Non-blocking fallback notice */}
      {gameState.isStandardScenario &&
        gameState.fallbackReason &&
        !noticeDismissed && (
          <div className="flex items-center justify-between gap-3 border border-line/60 bg-abyss/90 px-3 py-1.5 font-pixel text-xs text-[#D6CBB8]">
            <span>
              <span className="mr-1.5 text-gold">○</span>
              AI paused ({gameState.fallbackReason}): playing local scenario
            </span>
            <button
              type="button"
              aria-label="Dismiss notice"
              onClick={() => setNoticeDismissed(true)}
              className="cursor-pointer px-1 text-silver-dim hover:text-silver"
            >
              ×
            </button>
          </div>
        )}

      {/* Resource strip */}
      <section className="space-y-2 border border-line bg-abyss/90 px-3 py-2.5">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <ResourceBar
            label="TIME"
            value={gameState.resources.time}
            healthyClass="bg-gold"
          />
          <ResourceBar
            label="ENERGY"
            value={gameState.resources.energy}
            healthyClass="bg-gold-deep"
          />
          <ResourceBar
            label="STABILITY"
            value={gameState.resources.stability}
            healthyClass="bg-teal"
            isStability
          />
        </div>

        {/* Turn timeline + objective progress (shows current Act's 10 turns) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-2">
          <div className="flex items-center gap-1" aria-label="Turn progress">
            {Array.from({ length: TURNS_PER_ACT }, (_, idx) => {
              const stepInAct = idx + 1;
              const currentInAct = ((gameState.turn - 1) % TURNS_PER_ACT) + 1;
              const done = stepInAct < currentInAct;
              const current = stepInAct === currentInAct;
              return (
                <span
                  key={stepInAct}
                  className={`h-2 w-2.5 border transition sm:w-4 ${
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
              <span className="border border-gold/50 bg-gold/10 px-2 py-0.5 font-pixel text-sm leading-none text-gold-bright">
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
        maxTurns={gameState.maxTurns}
        actNumber={gameState.actNumber}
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
                <span className="border border-teal/70 bg-teal/15 px-2 py-0.5 font-pixel text-sm leading-none text-teal">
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
      <section className="border border-line bg-abyss px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="mb-0.5 font-pixel text-xs font-medium uppercase tracking-wider text-gold">
            Event {event.turn} of {gameState.maxTurns}
          </p>
          {isStreamingTurn && (
            <span className="font-pixel text-[11px] uppercase tracking-wider text-gold-bright anim-screen-pulse">
              Live AI · streaming...
            </span>
          )}
        </div>
        <h2 className="font-heading text-lg font-semibold tracking-[0.06em] text-silver sm:text-xl">
          {isStreamingTurn ? 'Weaving Next Turn' : event.title}
        </h2>
        <p className="mt-1.5 font-body text-[16px] leading-[1.6] text-[#D6CBB8]">
          {isStreamingTurn && streamingNarrative
            ? streamingNarrative.replace(/\s*[—–]\s*/g, ', ').replace(/,\s*,/g, ',')
            : gameState.isStandardScenario
              ? adjustDescriptionForResources(
                  event.description,
                  gameState.resources,
                )
              : event.description}
        </p>
      </section>

      {/* Action cards (always 3; show obsidian skeleton slots while streaming) */}
      <section className="grid gap-2.5 sm:grid-cols-3">
        {isStreamingTurn
          ? [0, 1, 2].map((slot) => (
              <div
                key={`skeleton-${slot}`}
                aria-hidden="true"
                className="flex min-h-[104px] flex-col justify-between border border-line/45 bg-abyss/80 p-3.5 animate-pulse"
              >
                <div className="space-y-2.5">
                  <div className="h-2.5 w-16 bg-line/40" />
                  <div className="h-3.5 w-3/4 bg-gold/25" />
                  <div className="h-2.5 w-full bg-silver-dim/20" />
                  <div className="h-2.5 w-5/6 bg-silver-dim/15" />
                </div>
                <div className="mt-3 flex gap-2 border-t border-line/30 pt-2">
                  <div className="h-2.5 w-14 bg-line/30" />
                  <div className="h-2.5 w-14 bg-line/30" />
                </div>
              </div>
            ))
          : event.actions.map((action, index) => (
              <button
                key={action.id}
                type="button"
                disabled={isWildcardLoading}
                onClick={() => onChooseAction(action.id)}
                className="group flex min-h-[76px] cursor-pointer flex-col justify-between border border-line bg-plum p-3 text-left transition hover:border-gold hover:bg-plum-soft active:translate-y-0.5 disabled:cursor-wait disabled:opacity-55 sm:p-3.5"
              >
                <div>
                  <p className="mb-1 font-pixel text-xs uppercase text-[#B5AA9A] group-hover:text-gold">
                    OPTION 0{index + 1}
                  </p>
                  <p className="font-body text-[15px] font-semibold leading-snug text-gold-bright">
                    {action.label}
                  </p>
                  <p className="mt-1 font-body text-[13px] leading-[1.5] text-[#D6CBB8]">
                    {action.description}
                  </p>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 border-t border-line/50 pt-1.5 font-pixel text-xs">
                  {renderActionHints(action.delta)}
                </div>
              </button>
            ))}
      </section>

      {/* Optional Wildcard custom move */}
      {onWildcardMove && (
        <section className="flex flex-col items-center">
          {!wildcardOpen ? (
            <button
              type="button"
              onClick={() => setWildcardOpen(true)}
              disabled={isWildcardLoading}
              className="cursor-pointer text-[11px] tracking-wider text-silver-dim underline decoration-line/60 underline-offset-4 transition hover:text-gold-bright hover:decoration-gold disabled:opacity-50"
            >
              Or write your own move (Wildcard)
            </button>
          ) : (
            <form
              onSubmit={submitWildcard}
              className="flex w-full flex-col gap-2 border border-line bg-abyss p-3 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={wildcardText}
                onChange={(e) => setWildcardText(e.target.value)}
                disabled={isWildcardLoading}
                maxLength={140}
                placeholder="Type a custom move for this turn..."
                className="flex-1 border border-line/70 bg-void px-3 py-2 text-xs text-silver placeholder:text-silver-dim/60 focus:border-gold focus:outline-none sm:text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isWildcardLoading || !wildcardText.trim()}
                  className="min-h-[38px] flex-1 cursor-pointer border border-gold bg-gold/15 px-3 py-1.5 font-pixel text-[9px] uppercase text-gold-bright transition hover:bg-gold hover:text-void disabled:opacity-50 sm:flex-none"
                >
                  {isWildcardLoading ? 'Scoring...' : 'Play move'}
                </button>
                <button
                  type="button"
                  onClick={() => setWildcardOpen(false)}
                  disabled={isWildcardLoading}
                  className="min-h-[38px] cursor-pointer border border-line/70 px-3 py-1.5 text-xs text-silver-dim hover:text-silver"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}
    </main>
  );
}
