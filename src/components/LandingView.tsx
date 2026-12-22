import { useState } from 'react';
import {
  EMOTION_OPTIONS,
  INSTANT_DEMO_PRESETS,
  type Difficulty,
  type InstantDemoPreset,
  type PlayerSetupInput,
} from '../types/game';
import { PixelScene } from './PixelScene';

interface LandingViewProps {
  onStart: (input: PlayerSetupInput) => void;
}

export function LandingView({ onStart }: LandingViewProps) {
  const [problemText, setProblemText] = useState('');
  const [currentEmotion, setCurrentEmotion] = useState('Restless');
  const [desiredEmotion, setDesiredEmotion] = useState('Resourceful');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');

  function applyPreset(preset: InstantDemoPreset) {
    setProblemText(preset.problemText);
    setCurrentEmotion(preset.currentEmotion);
    setDesiredEmotion(preset.desiredEmotion);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = problemText.trim() || INSTANT_DEMO_PRESETS[0].problemText;
    onStart({
      problemText: cleaned,
      currentEmotion,
      desiredEmotion,
      difficulty,
    });
  }

  function handleQuickDemo() {
    const preset = INSTANT_DEMO_PRESETS[0];
    onStart({
      problemText: preset.problemText,
      currentEmotion: preset.currentEmotion,
      desiredEmotion: preset.desiredEmotion,
      difficulty: 'normal',
    });
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 font-pixel text-[10px] uppercase tracking-[0.2em] text-gold">
            Larpathon · 10-Turn Situation Simulator
          </p>
          <h1 className="font-pixel text-2xl tracking-wide text-silver sm:text-4xl">
            ALTER<span className="text-gold">//</span>LIFE
          </h1>
        </div>
        <button
          type="button"
          onClick={handleQuickDemo}
          className="cursor-pointer border-2 border-gold bg-gold/15 px-4 py-2 font-pixel text-[10px] uppercase text-gold-bright transition hover:bg-gold hover:text-void"
        >
          Play demo →
        </button>
      </header>

      <section className="overflow-hidden border-2 border-line bg-abyss/90 pixel-border">
        <PixelScene
          category="business"
          turn={1}
          subtitle="Phase 0 skeleton · live scene preview"
        />

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          <div>
            <label
              htmlFor="problem"
              className="mb-2 block text-sm font-semibold text-silver"
            >
              What real-life situation are you stuck in?
            </label>
            <textarea
              id="problem"
              rows={2}
              value={problemText}
              onChange={(e) => setProblemText(e.target.value)}
              placeholder="e.g. Nobody is visiting my project, or three exams in 48 hours..."
              className="w-full resize-none border-2 border-line bg-void px-3.5 py-2.5 text-sm text-silver placeholder:text-silver-dim/60 focus:border-gold focus:outline-none"
            />

            <div className="mt-2.5 flex flex-wrap gap-2">
              {INSTANT_DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="cursor-pointer border border-line bg-plum px-2.5 py-1 text-xs text-silver-dim transition hover:border-gold/70 hover:text-gold-bright"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-silver-dim">
                Feeling now
              </span>
              <select
                value={currentEmotion}
                onChange={(e) => setCurrentEmotion(e.target.value)}
                className="w-full border-2 border-line bg-void px-3 py-2 text-sm text-silver focus:border-gold focus:outline-none"
              >
                {EMOTION_OPTIONS.map((emotion) => (
                  <option key={emotion} value={emotion}>
                    {emotion}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-silver-dim">
                Want to feel
              </span>
              <select
                value={desiredEmotion}
                onChange={(e) => setDesiredEmotion(e.target.value)}
                className="w-full border-2 border-line bg-void px-3 py-2 text-sm text-silver focus:border-gold focus:outline-none"
              >
                {EMOTION_OPTIONS.map((emotion) => (
                  <option key={emotion} value={emotion}>
                    {emotion}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-silver-dim">
                Difficulty
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['easy', 'normal', 'hard'] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`cursor-pointer border-2 px-2 py-2 text-xs font-semibold uppercase transition ${
                      difficulty === level
                        ? 'border-gold bg-gold/20 text-gold-bright'
                        : 'border-line bg-void text-silver-dim hover:border-silver-dim'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs text-silver-dim">
              10 turns · 3 choices/turn · deterministic engine (offline-ready)
            </p>
            <button
              type="submit"
              className="cursor-pointer border-2 border-gold bg-gold px-5 py-2.5 font-pixel text-xs uppercase text-void transition hover:bg-gold-bright"
            >
              Start run →
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
