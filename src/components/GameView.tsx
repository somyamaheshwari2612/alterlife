import type { PlayerSetupInput } from '../types/game';
import { PixelScene } from './PixelScene';

interface GameViewProps {
  setup: PlayerSetupInput;
  onFinishPreview: () => void;
  onBackToStart: () => void;
}

const PREVIEW_RESOURCES = [
  { label: 'TIME', value: 70, barClass: 'bg-gold' },
  { label: 'ENERGY', value: 75, barClass: 'bg-teal' },
  { label: 'STABILITY', value: 70, barClass: 'bg-crimson-bright' },
];

export function GameView({
  setup,
  onFinishPreview,
  onBackToStart,
}: GameViewProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-6 sm:px-6">
      {/* Top HUD */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-2 border-line bg-abyss px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-pixel text-sm text-silver">
            ALTER<span className="text-gold">//</span>LIFE
          </span>
          <span className="border border-line bg-plum px-2 py-0.5 text-[11px] uppercase text-silver-dim">
            {setup.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-pixel text-xs text-gold">Turn 1/10</span>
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
      <section className="grid gap-3 border-2 border-line bg-abyss/90 p-3 sm:grid-cols-3">
        {PREVIEW_RESOURCES.map((res) => (
          <div key={res.label} className="space-y-1">
            <div className="flex items-center justify-between font-pixel text-[10px]">
              <span className="text-silver-dim">{res.label}</span>
              <span className="text-silver">{res.value}</span>
            </div>
            <div className="h-2.5 w-full border border-line bg-void">
              <div
                className={`h-full transition-all ${res.barClass}`}
                style={{ width: `${res.value}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      {/* Scene area */}
      <PixelScene
        category="business"
        turn={1}
        subtitle={`From ${setup.currentEmotion.toLowerCase()} to ${setup.desiredEmotion.toLowerCase()}`}
      />

      {/* Event panel */}
      <section className="border-2 border-line bg-abyss p-5 pixel-border">
        <p className="mb-1 font-pixel text-[10px] uppercase text-gold">
          Phase 0 Skeleton · Event Panel
        </p>
        <h2 className="text-xl font-bold text-silver">A Quiet Launch</h2>
        <p className="mt-2 text-sm leading-relaxed text-silver-dim">
          Scenario seeded from:{' '}
          <span className="text-silver">"{setup.problemText}"</span>. Phase 1
          wires the deterministic 10-turn game engine, real resource deltas, and
          consequential choices into these cards.
        </p>
      </section>

      {/* Action cards */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            title: 'Push harder',
            desc: 'Placeholder action card A — wired in Phase 1.',
          },
          {
            title: 'Talk to someone',
            desc: 'Placeholder action card B — wired in Phase 1.',
          },
          {
            title: 'Step back & reset',
            desc: 'Placeholder action card C — wired in Phase 1.',
          },
        ].map((action) => (
          <button
            key={action.title}
            type="button"
            onClick={onFinishPreview}
            className="cursor-pointer border-2 border-line bg-plum p-4 text-left transition hover:border-gold hover:bg-plum-soft"
          >
            <p className="text-sm font-bold text-gold-bright">{action.title}</p>
            <p className="mt-1.5 text-xs text-silver-dim">{action.desc}</p>
          </button>
        ))}
      </section>
    </main>
  );
}
