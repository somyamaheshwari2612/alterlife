import type { PlayerSetupInput } from '../types/game';

interface EndingViewProps {
  setup: PlayerSetupInput;
  onReplay: () => void;
  onNewRun: () => void;
}

export function EndingView({ setup, onReplay, onNewRun }: EndingViewProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-4 py-8 sm:px-6">
      <section className="space-y-5 border-2 border-gold bg-abyss p-6 pixel-border-gold">
        <div>
          <p className="mb-2 font-pixel text-[10px] uppercase text-gold">
            Phase 0 Skeleton · Ending View
          </p>
          <h1 className="font-pixel text-xl text-silver sm:text-2xl">
            Run Complete
          </h1>
          <p className="mt-2 text-sm text-silver-dim">
            Emotional shift preview: {setup.currentEmotion} → Turn 5 → Finish
            (goal: {setup.desiredEmotion}). Full ending archetypes, hidden
            behavioural tags, delayed echoes, and objective progress land in
            Phases 1–2.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={onReplay}
            className="cursor-pointer border-2 border-gold bg-gold px-4 py-2 font-pixel text-[10px] uppercase text-void hover:bg-gold-bright"
          >
            Replay scenario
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
