import { useState } from 'react';
import type { SavedRunEntry } from '../game/history';
import {
  EMOTION_OPTIONS,
  INSTANT_DEMO_PRESETS,
  type Difficulty,
  type InstantDemoPreset,
  type PlayerSetupInput,
} from '../types/game';
import { GothicBackdrop } from './GothicBackdrop';

interface LandingViewProps {
  onStart: (input: PlayerSetupInput) => void;
  isLoading?: boolean;
  recentRuns?: SavedRunEntry[];
}

const DIFFICULTY_OPTIONS: Array<{ value: Difficulty; label: string }> = [
  { value: 'easy', label: 'Chill' },
  { value: 'normal', label: 'Balanced' },
  { value: 'hard', label: 'Chaotic' },
];

export function LandingView({
  onStart,
  isLoading = false,
  recentRuns = [],
}: LandingViewProps) {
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
    if (isLoading) return;
    const cleaned = problemText.trim() || INSTANT_DEMO_PRESETS[0].problemText;
    onStart({
      problemText: cleaned,
      currentEmotion,
      desiredEmotion,
      difficulty,
    });
  }

  function handleQuickDemo() {
    if (isLoading) return;
    const preset = INSTANT_DEMO_PRESETS[0];
    onStart({
      problemText: preset.problemText,
      currentEmotion: preset.currentEmotion,
      desiredEmotion: preset.desiredEmotion,
      difficulty: 'normal',
    });
  }

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <GothicBackdrop />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
        {/* Eyebrow */}
        <p className="mb-3 font-pixel text-xs uppercase tracking-[0.22em] text-gold/90 sm:text-[13px]">
          Larpathon · 10-Turn Interactive Simulation
        </p>

        {/* Display title (Cinzel Decorative reserved ONLY here and ending archetype headings) */}
        <h1 className="font-display text-4xl font-bold tracking-[0.08em] text-silver drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-6xl">
          ALTER <span className="text-gold">LIFE</span>
        </h1>

        {/* Thin molten-gold divider */}
        <div className="my-4 flex w-48 items-center justify-center gap-2 sm:w-64">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold" />
        </div>

        {/* Subtitle */}
        <p className="mb-7 max-w-md font-body text-[16px] italic leading-[1.6] tracking-wide text-[#D6CBB8] sm:text-lg">
          Enter with a problem. Leave with a story.
        </p>

        {/* Open centered form */}
        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {/* Sleek translucent obsidian input plaque */}
          <div className="space-y-3">
            <textarea
              id="problem"
              rows={2}
              value={problemText}
              onChange={(e) => setProblemText(e.target.value)}
              disabled={isLoading}
              placeholder="Describe the real-life situation you're facing..."
              className="w-full resize-none border border-line bg-abyss/90 px-4 py-3.5 text-center font-body text-[16px] leading-[1.5] text-[#E6DCC8] shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-sm transition placeholder:text-[#9A9082] focus:border-gold focus:outline-none disabled:opacity-60"
            />

            {/* Compact pill chips for instant demos */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {INSTANT_DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => applyPreset(preset)}
                  className="cursor-pointer rounded-full border border-[#6E5528] bg-abyss/85 px-3.5 py-1.5 font-body text-[13px] text-[#D6CBB8] backdrop-blur-sm transition hover:border-gold hover:text-gold-bright disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Minimal inline selectors */}
          <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:gap-5">
            <div className="flex items-center gap-2">
              <select
                aria-label="Feeling now"
                value={currentEmotion}
                onChange={(e) => setCurrentEmotion(e.target.value)}
                disabled={isLoading}
                className="cursor-pointer border-b border-line bg-transparent px-1 py-1 font-body text-[13px] font-medium text-[#E6DCC8] transition focus:border-gold focus:outline-none"
              >
                {EMOTION_OPTIONS.map((emotion) => (
                  <option key={emotion} value={emotion} className="bg-abyss text-[#E6DCC8]">
                    {emotion}
                  </option>
                ))}
              </select>
              <span className="text-[13px] text-gold" aria-hidden="true">
                →
              </span>
              <select
                aria-label="Want to feel"
                value={desiredEmotion}
                onChange={(e) => setDesiredEmotion(e.target.value)}
                disabled={isLoading}
                className="cursor-pointer border-b border-line bg-transparent px-1 py-1 font-body text-[13px] font-medium text-gold-bright transition focus:border-gold focus:outline-none"
              >
                {EMOTION_OPTIONS.map((emotion) => (
                  <option key={emotion} value={emotion} className="bg-abyss text-[#E6DCC8]">
                    {emotion}
                  </option>
                ))}
              </select>
            </div>

            <span className="hidden h-4 w-px bg-line/60 sm:inline-block" />

            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Simulation pace"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setDifficulty(opt.value)}
                  className={`cursor-pointer border px-2.5 py-1 font-pixel text-[13px] font-medium uppercase tracking-wider transition ${
                    difficulty === opt.value
                      ? 'border-gold bg-gold/15 text-gold-bright'
                      : 'border-[#6E5528] bg-transparent text-[#B5AA9A] hover:border-line hover:text-[#E6DCC8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Refined molten-gold bordered CTA with crimson-gold hover glow */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[48px] w-full cursor-pointer border-2 border-gold bg-abyss/90 px-9 py-3 font-heading text-[13px] font-semibold uppercase tracking-[0.18em] text-gold-bright shadow-[0_0_24px_rgba(212,175,90,0.16)] transition duration-300 hover:border-gold-bright hover:bg-crimson/25 hover:text-silver hover:shadow-[0_0_28px_rgba(201,42,53,0.4),0_0_14px_rgba(212,175,90,0.35)] disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:text-sm"
            >
              {isLoading ? 'Weaving your story...' : 'Begin simulation →'}
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleQuickDemo}
              className="cursor-pointer py-1 font-pixel text-[13px] tracking-wide text-[#B5AA9A] underline decoration-line/60 underline-offset-4 transition hover:text-gold-bright hover:decoration-gold"
            >
              Skip setup · instant demo
            </button>
          </div>
        </form>

        {recentRuns.length > 0 && (
          <div className="mt-6 w-full max-w-2xl border-t border-line/40 pt-3">
            <p className="mb-2 font-pixel text-xs uppercase tracking-[0.18em] text-silver-dim">
              Recent Chronicles
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {recentRuns.slice(0, 3).map((run) => (
                <div
                  key={run.id}
                  className="flex items-center gap-2 border border-line/50 bg-abyss/80 px-2.5 py-1 text-xs text-silver-dim"
                >
                  <span className="font-body text-silver">{run.endingTitle}</span>
                  <span className="font-pixel text-xs text-gold">
                    {run.progressPercent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
