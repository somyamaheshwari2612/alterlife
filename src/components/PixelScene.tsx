import { useRef, useState, type CSSProperties } from 'react';
import { toRomanAct, type Resources, type ScenarioCategory } from '../types/game';

interface PixelSceneProps {
  category?: ScenarioCategory;
  turn?: number;
  maxTurns?: number;
  actNumber?: number;
  subtitle?: string;
  resources?: Resources;
  bubbleEmoji?: string;
  bubbleText?: string;
  isAlert?: boolean;
}

interface TimeOfDayConfig {
  label: string;
  windowGradient: string;
  emberGlow: string;
  starOpacity: number;
  candleStrong: boolean;
}

function getTimeOfDay(turn: number): TimeOfDayConfig {
  if (turn <= 2) {
    return {
      label: turn === 1 ? 'DAWN' : 'MORNING',
      windowGradient:
        'linear-gradient(180deg, #1b1111 0%, #4d261d 52%, #b06e32 100%)',
      emberGlow: 'rgba(180, 96, 40, 0.32)',
      starOpacity: 0.25,
      candleStrong: true,
    };
  }
  if (turn <= 4) {
    return {
      label: turn === 3 ? 'MIDDAY' : 'AFTERNOON',
      windowGradient:
        'linear-gradient(180deg, #4b5c63 0%, #8b9a99 54%, #dfd2b8 100%)',
      emberGlow: 'rgba(212, 175, 90, 0.22)',
      starOpacity: 0,
      candleStrong: false,
    };
  }
  if (turn <= 6) {
    return {
      label: turn === 5 ? 'GOLDEN HOUR' : 'SUNSET',
      windowGradient:
        'linear-gradient(180deg, #240c0f 0%, #6b1d20 50%, #c96832 100%)',
      emberGlow: 'rgba(158, 27, 36, 0.42)',
      starOpacity: 0.4,
      candleStrong: true,
    };
  }
  if (turn <= 9) {
    return {
      label: turn === 9 ? 'MIDNIGHT' : 'NIGHT',
      windowGradient:
        'linear-gradient(180deg, #070506 0%, #1a080b 55%, #2a080c 100%)',
      emberGlow: 'rgba(42, 8, 12, 0.9)',
      starOpacity: 1,
      candleStrong: true,
    };
  }
  return {
    label: 'FIRST LIGHT',
    windowGradient:
      'linear-gradient(180deg, #16100f 0%, #4f251e 50%, #d49b4a 100%)',
    emberGlow: 'rgba(212, 175, 90, 0.32)',
    starOpacity: 0.35,
    candleStrong: true,
  };
}

const FLICK_REACTIONS = [
  { emoji: '😳', text: 'Whoa!' },
  { emoji: '🌀', text: 'Hey!' },
  { emoji: '💨', text: 'Boop!' },
  { emoji: '😵', text: 'Easy!' },
];

function PixelCharacter({
  lowEnergy,
  bubbleEmoji,
  bubbleText,
  isAlert,
}: {
  lowEnergy: boolean;
  bubbleEmoji?: string;
  bubbleText?: string;
  isAlert?: boolean;
}) {
  const [flickState, setFlickState] = useState<{
    active: boolean;
    dir: 1 | -1;
    reaction: { emoji: string; text: string };
    count: number;
  }>({
    active: false,
    dir: 1,
    reaction: FLICK_REACTIONS[0],
    count: 0,
  });
  const cooldownRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  function triggerFlick(clientX?: number, rect?: DOMRect) {
    const now = Date.now();
    if (now < cooldownRef.current) return;
    cooldownRef.current = now + 760;

    let dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
    if (clientX !== undefined && rect) {
      const center = rect.left + rect.width / 2;
      dir = clientX <= center ? 1 : -1;
    }

    const nextCount = flickState.count + 1;
    const reaction = FLICK_REACTIONS[nextCount % FLICK_REACTIONS.length];

    setFlickState({ active: true, dir, reaction, count: nextCount });
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFlickState((prev) => ({ ...prev, active: false }));
    }, 720);
  }

  const activeEmoji = flickState.active ? flickState.reaction.emoji : bubbleEmoji;
  const activeText = flickState.active ? flickState.reaction.text : bubbleText;
  const flickStyle = flickState.active
    ? ({
        '--flick-x': `${flickState.dir * 64}px`,
        '--flick-rot': `${flickState.dir * 26}deg`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      className={`absolute bottom-5 z-10 flex flex-col items-center ${
        lowEnergy ? 'anim-hero-patrol-slow' : 'anim-hero-patrol'
      }`}
    >
      <div
        className={`flex flex-col items-center ${
          flickState.active ? 'anim-hero-flick' : ''
        }`}
        style={flickStyle}
      >
        {(activeEmoji || activeText) && (
          <div
            className={`pointer-events-none mb-1 flex max-w-[138px] items-center gap-1 whitespace-nowrap border px-1.5 py-0.5 text-[10px] leading-none shadow-[2px_2px_0_rgba(0,0,0,0.7)] sm:max-w-[190px] ${
              isAlert || flickState.active
                ? 'border-crimson-bright bg-void/95 text-crimson-bright'
                : 'border-gold/70 bg-void/90 text-silver'
            }`}
          >
            {activeEmoji && (
              <span className="shrink-0 text-[11px]" aria-hidden="true">
                {activeEmoji}
              </span>
            )}
            {activeText && (
              <span className="truncate font-medium">{activeText}</span>
            )}
          </div>
        )}
        <div
          className={`cursor-flick p-0.5 ${
            lowEnergy ? 'anim-hero-face-slow' : 'anim-hero-face'
          }`}
          onMouseEnter={(e) =>
            triggerFlick(e.clientX, e.currentTarget.getBoundingClientRect())
          }
          onClick={(e) =>
            triggerFlick(e.clientX, e.currentTarget.getBoundingClientRect())
          }
          title="Flick!"
        >
          <svg
            width="24"
            height="32"
            viewBox="0 0 12 16"
            className={`pixelated ${lowEnergy ? 'opacity-85' : 'anim-hero-bob'}`}
            aria-hidden="true"
          >
            <rect x="3" y="1" width="6" height="2" fill="#d4af5a" />
            <rect x="2" y="2" width="8" height="3" fill="#261c1f" />
            <rect x="3" y="3" width="6" height="3" fill="#e6dcc8" />
            <rect
              x="7"
              y="4"
              width="2"
              height="1"
              fill={lowEnergy ? '#c92a35' : '#5e7a62'}
            />
            <rect x="2" y="6" width="8" height="1" fill="#9e1b24" />
            <rect x="1" y="7" width="2" height="2" fill="#9e1b24" />
            <rect x="3" y="7" width="6" height="5" fill="#2b211f" />
            <rect x="6" y="7" width="2" height="4" fill="#3f312c" />
            <rect
              x="9"
              y="8"
              width="1"
              height="2"
              fill={lowEnergy ? '#9b9286' : '#e8ca7a'}
            />
            <rect x="3" y="12" width="2" height="3" fill="#130f10" />
            <rect x="7" y="12" width="2" height="3" fill="#130f10" />
            <rect x="3" y="15" width="3" height="1" fill="#c29b48" />
            <rect x="7" y="15" width="3" height="1" fill="#c29b48" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function PixelScene({
  category = 'business',
  turn = 1,
  maxTurns = 10,
  actNumber = 1,
  subtitle,
  resources,
  bubbleEmoji,
  bubbleText,
  isAlert = false,
}: PixelSceneProps) {
  const actTurn = ((turn - 1) % 10) + 1;
  const tod = getTimeOfDay(actTurn);
  const lowEnergy = resources
    ? resources.energy <= 35 || resources.stability <= 35
    : false;

  return (
    <div className="relative h-32 w-full overflow-hidden border border-line bg-void pixel-grid sm:h-36">
      {/* Subtle radial ember glow behind the central gothic arch */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${tod.emberGlow} 0%, rgba(9, 7, 8, 0) 72%)`,
        }}
      />

      {/* Recessed gothic stone wall pillars */}
      <div className="pointer-events-none absolute inset-y-0 left-[12%] hidden w-2 bg-abyss/80 border-r border-line/25 sm:block" />
      <div className="pointer-events-none absolute inset-y-0 right-[12%] hidden w-2 bg-abyss/80 border-l border-line/25 sm:block" />

      {/* Central pixel-art arched gothic window */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 items-end justify-center">
        {/* Candle anchored to left of arch */}
        <svg
          width="18"
          height="52"
          viewBox="0 0 20 60"
          className="pixelated mr-3 hidden sm:block"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="2"
            width="2"
            height="2"
            fill="#e8ca7a"
            className={tod.candleStrong ? 'anim-twinkle' : 'opacity-40'}
          />
          <rect
            x="8"
            y="4"
            width="4"
            height="4"
            fill="#d4af5a"
            className={tod.candleStrong ? 'anim-screen-pulse' : 'opacity-50'}
          />
          <rect x="6" y="10" width="8" height="24" fill="#e6dcc8" opacity="0.85" />
          <rect x="3" y="34" width="14" height="3" fill="#8c6a32" />
          <rect x="8" y="37" width="4" height="17" fill="#8c6a32" />
          <rect x="4" y="54" width="12" height="3" fill="#8c6a32" />
        </svg>

        {/* Window frame showing live sky gradient */}
        <div
          className="relative h-24 w-40 overflow-hidden border-2 border-line/70 shadow-[0_0_24px_rgba(42,8,12,0.55)] transition-all duration-700 sm:h-28 sm:w-52"
          style={{
            background: tod.windowGradient,
            borderTopLeftRadius: '999px',
            borderTopRightRadius: '999px',
          }}
        >
          {/* Twinkling stars visible through the gothic window at night */}
          <div
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: tod.starOpacity }}
          >
            <span className="absolute left-[22%] top-[24%] h-1 w-1 bg-silver anim-twinkle" />
            <span
              className="absolute left-[68%] top-[18%] h-1 w-1 bg-gold-bright anim-twinkle"
              style={{ animationDelay: '0.9s' }}
            />
            <span
              className="absolute left-[46%] top-[36%] h-1 w-1 bg-silver/80 anim-twinkle"
              style={{ animationDelay: '1.6s' }}
            />
          </div>

          {/* Stone muntins / gothic tracery */}
          <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-void/85" />
          <div className="absolute inset-x-0 top-[52%] h-1 bg-void/85" />
          <div className="absolute left-1/2 top-[22%] h-3 w-3 -translate-x-1/2 rotate-45 border border-gold/60 bg-crimson/40" />
        </div>

        {/* Hourglass anchored to right of arch */}
        <svg
          width="20"
          height="42"
          viewBox="0 0 22 48"
          className="pixelated ml-3 hidden sm:block"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="18" height="3" fill="#8c6a32" />
          <rect x="2" y="43" width="18" height="3" fill="#8c6a32" />
          <rect x="3" y="5" width="2" height="38" fill="#8c6a32" opacity="0.7" />
          <rect x="17" y="5" width="2" height="38" fill="#8c6a32" opacity="0.7" />
          <polygon points="7,12 15,12 12,22 10,22" fill="#9e1b24" opacity="0.9" />
          <rect
            x="10.5"
            y="22"
            width="1"
            height="14"
            fill="#d4af5a"
            className="anim-twinkle"
          />
          <polygon points="8,41 14,41 12,35 10,35" fill="#d4af5a" opacity="0.85" />
        </svg>
      </div>

      {/* Stone floor / sill */}
      <div className="absolute bottom-0 left-0 right-0 h-5 border-t border-line/70 bg-abyss" />

      {/* Subtle category-specific Gothic prop on the right stone sill */}
      <div
        className="pointer-events-none absolute bottom-5 right-[8%] hidden items-end gap-1.5 opacity-75 sm:flex"
        aria-hidden="true"
      >
        {category === 'academic' && (
          <svg width="26" height="18" viewBox="0 0 13 9" className="pixelated">
            <rect x="1" y="6" width="11" height="3" fill="#8c6a32" />
            <rect x="2" y="7" width="9" height="1" fill="#e6dcc8" />
            <rect x="2" y="3" width="9" height="3" fill="#9e1b24" />
            <rect x="3" y="4" width="7" height="1" fill="#e6dcc8" />
            <rect x="3" y="0" width="7" height="3" fill="#5e7a62" />
          </svg>
        )}
        {category === 'financial' && (
          <svg width="22" height="18" viewBox="0 0 11 9" className="pixelated">
            <rect x="1" y="6" width="4" height="3" fill="#c29b48" />
            <rect x="1" y="5" width="4" height="1" fill="#e8ca7a" />
            <rect x="6" y="3" width="4" height="6" fill="#d4af5a" />
            <rect x="6" y="2" width="4" height="1" fill="#e8ca7a" />
          </svg>
        )}
        {category === 'relationship' && (
          <svg width="16" height="22" viewBox="0 0 8 11" className="pixelated">
            <rect x="3" y="5" width="2" height="6" fill="#5e7a62" />
            <rect x="1" y="7" width="2" height="1" fill="#5e7a62" />
            <rect x="2" y="1" width="4" height="4" fill="#9e1b24" />
            <rect x="3" y="2" width="2" height="2" fill="#c92a35" />
          </svg>
        )}
        {category === 'overwhelm' && (
          <svg width="20" height="22" viewBox="0 0 10 11" className="pixelated">
            <rect x="2" y="1" width="6" height="1" fill="#8c6a32" />
            <rect x="2" y="9" width="6" height="1" fill="#8c6a32" />
            <rect x="3" y="2" width="4" height="3" fill="#c92a35" />
            <rect x="4" y="5" width="2" height="2" fill="#d4af5a" />
            <rect x="3" y="7" width="4" height="2" fill="#e8ca7a" />
          </svg>
        )}
        {category === 'business' && (
          <svg width="24" height="18" viewBox="0 0 12 9" className="pixelated">
            <rect x="1" y="1" width="10" height="7" fill="#130f10" stroke="#8c6a32" strokeWidth="1" />
            <rect x="2" y="2" width="6" height="1" fill="#d4af5a" />
            <rect x="2" y="4" width="8" height="1" fill="#e6dcc8" opacity="0.7" />
            <rect x="2" y="6" width="4" height="1" fill="#9e1b24" />
          </svg>
        )}
      </div>

      {/* Autonomous pixel character patrolling the stone floor */}
      <PixelCharacter
        lowEnergy={lowEnergy}
        bubbleEmoji={bubbleEmoji}
        bubbleText={bubbleText}
        isAlert={isAlert}
      />

      {/* Sparse floating gold embers */}
      <div className="pointer-events-none absolute inset-0">
        <span
          className="absolute bottom-8 left-[22%] h-1 w-1 bg-gold anim-mote"
          style={{ animationDelay: '0s' }}
        />
        <span
          className="absolute bottom-10 left-[74%] h-1 w-1 bg-gold-bright anim-mote"
          style={{ animationDelay: '1.3s' }}
        />
        <span
          className="absolute bottom-12 left-[60%] h-1 w-1 bg-crimson-bright/80 anim-mote"
          style={{ animationDelay: '2.1s' }}
        />
      </div>

      {/* Subtle scanline overlay */}
      <div className="pointer-events-none absolute inset-0 scanlines opacity-40" />

      {/* Corner status chips */}
      <div className="absolute left-2 top-2 flex flex-wrap items-center gap-1.5">
        <span className="border border-line/70 bg-void/90 px-2 py-0.5 font-pixel text-xs font-medium uppercase tracking-wider text-gold">
          {category}
        </span>
        <span className="border border-line/70 bg-void/90 px-2 py-0.5 font-pixel text-xs font-medium text-[#B5AA9A]">
          ACT {toRomanAct(actNumber)} · T{turn}/{maxTurns}
        </span>
        <span className="border border-line/70 bg-void/90 px-2 py-0.5 font-pixel text-xs font-medium text-silver">
          {tod.label}
        </span>
      </div>

      {subtitle && (
        <div className="absolute bottom-1 right-2.5 hidden bg-void/85 px-1.5 py-0.5 text-[10px] text-silver-dim sm:block">
          {subtitle}
        </div>
      )}
    </div>
  );
}
