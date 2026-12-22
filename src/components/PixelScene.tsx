import { useRef, useState, type CSSProperties } from 'react';
import type { Resources, ScenarioCategory } from '../types/game';

interface PixelSceneProps {
  category?: ScenarioCategory;
  turn?: number;
  subtitle?: string;
  resources?: Resources;
  bubbleEmoji?: string;
  bubbleText?: string;
  isAlert?: boolean;
}

interface TimeOfDayConfig {
  label: string;
  skyGradient: string;
  isNight: boolean;
  starOpacity: number;
  celestialType: 'sun' | 'moon';
  celestialClass: string;
  celestialTop: string;
  celestialRight: string;
  cloudColor: string;
  buildingTint: string;
  windowGlow: string;
}

function getTimeOfDay(turn: number): TimeOfDayConfig {
  if (turn <= 2) {
    return {
      label: 'DAWN',
      skyGradient:
        'linear-gradient(180deg, #160e2c 0%, #2d1b4d 48%, #6d354f 78%, #b86a3a 100%)',
      isNight: false,
      starOpacity: 0.35,
      celestialType: 'sun',
      celestialClass: 'bg-gold shadow-[0_0_28px_rgba(245,185,66,0.55)]',
      celestialTop: '42%',
      celestialRight: '18%',
      cloudColor: 'rgba(235, 178, 130, 0.3)',
      buildingTint: '#170f28',
      windowGlow: 'rgba(255, 217, 125, 0.75)',
    };
  }
  if (turn <= 4) {
    return {
      label: 'DAY',
      skyGradient:
        'linear-gradient(180deg, #1d2147 0%, #2c3163 45%, #4d4575 78%, #7d5b7c 100%)',
      isNight: false,
      starOpacity: 0.08,
      celestialType: 'sun',
      celestialClass: 'bg-gold-bright shadow-[0_0_32px_rgba(255,217,125,0.6)]',
      celestialTop: '14%',
      celestialRight: '26%',
      cloudColor: 'rgba(215, 210, 230, 0.28)',
      buildingTint: '#18112b',
      windowGlow: 'rgba(215, 210, 230, 0.45)',
    };
  }
  if (turn <= 6) {
    return {
      label: 'DUSK',
      skyGradient:
        'linear-gradient(180deg, #140c29 0%, #31174a 45%, #75294a 76%, #c76238 100%)',
      isNight: false,
      starOpacity: 0.45,
      celestialType: 'sun',
      celestialClass: 'bg-crimson-bright shadow-[0_0_30px_rgba(255,107,120,0.55)]',
      celestialTop: '36%',
      celestialRight: '12%',
      cloudColor: 'rgba(255, 138, 118, 0.28)',
      buildingTint: '#140b24',
      windowGlow: 'rgba(255, 185, 66, 0.8)',
    };
  }
  if (turn <= 8) {
    return {
      label: 'NIGHT',
      skyGradient:
        'linear-gradient(180deg, #07040d 0%, #140b28 52%, #24133d 84%, #120c1f 100%)',
      isNight: true,
      starOpacity: 1,
      celestialType: 'moon',
      celestialClass: 'bg-gold-bright/95 shadow-[0_0_24px_rgba(245,185,66,0.35)]',
      celestialTop: '14%',
      celestialRight: '10%',
      cloudColor: 'rgba(130, 108, 175, 0.18)',
      buildingTint: '#0e071c',
      windowGlow: 'rgba(245, 185, 66, 0.9)',
    };
  }
  return {
    label: turn === 10 ? 'FIRST LIGHT' : 'MIDNIGHT',
    skyGradient:
      turn === 10
        ? 'linear-gradient(180deg, #110a24 0%, #241642 50%, #5c3152 80%, #9b5d40 100%)'
        : 'linear-gradient(180deg, #090512 0%, #190d31 55%, #2b1644 88%, #120c1f 100%)',
    isNight: turn !== 10,
    starOpacity: turn === 10 ? 0.4 : 0.9,
    celestialType: 'moon',
    celestialClass: 'bg-silver/90 shadow-[0_0_22px_rgba(215,210,230,0.3)]',
    celestialTop: turn === 10 ? '30%' : '20%',
    celestialRight: turn === 10 ? '20%' : '14%',
    cloudColor: 'rgba(180, 155, 210, 0.22)',
    buildingTint: '#110820',
    windowGlow: 'rgba(245, 185, 66, 0.85)',
  };
}

function PixelCloud({
  top,
  color,
  className,
  delay,
}: {
  top: string;
  color: string;
  className: string;
  delay: string;
}) {
  return (
    <div
      className={`pointer-events-none absolute left-0 ${className}`}
      style={{ top, animationDelay: delay }}
    >
      <div className="relative h-3 w-16" style={{ backgroundColor: color }}>
        <div
          className="absolute -top-2 left-3 h-2 w-9"
          style={{ backgroundColor: color }}
        />
        <div
          className="absolute -bottom-1 left-2 h-1 w-12"
          style={{ backgroundColor: color, opacity: 0.7 }}
        />
      </div>
    </div>
  );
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
        '--flick-x': `${flickState.dir * 68}px`,
        '--flick-rot': `${flickState.dir * 26}deg`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      className={`absolute bottom-8 z-10 flex flex-col items-center ${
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
            className={`pointer-events-none mb-1 flex max-w-[170px] items-center gap-1 whitespace-nowrap border px-1.5 py-0.5 text-[10px] leading-none shadow-[2px_2px_0_rgba(0,0,0,0.65)] ${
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
          className={`cursor-flick p-1 ${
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
            {/* Hair / hood */}
            <rect x="3" y="1" width="6" height="2" fill="#f5b942" />
            <rect x="2" y="2" width="8" height="3" fill="#2c194a" />
            {/* Face */}
            <rect x="3" y="3" width="6" height="3" fill="#d7d2e6" />
            {/* Glowing eye / visor */}
            <rect
              x="7"
              y="4"
              width="2"
              height="1"
              fill={lowEnergy ? '#ff6b78' : '#4ecdc4'}
            />
            {/* Scarf */}
            <rect x="2" y="6" width="8" height="1" fill="#d9434f" />
            <rect x="1" y="7" width="2" height="2" fill="#d9434f" />
            {/* Jacket torso */}
            <rect x="3" y="7" width="6" height="5" fill="#3d2763" />
            <rect x="6" y="7" width="2" height="4" fill="#523582" />
            {/* Tiny lantern / phone glow */}
            <rect
              x="9"
              y="8"
              width="1"
              height="2"
              fill={lowEnergy ? '#978fae' : '#ffd97d'}
            />
            {/* Legs */}
            <rect x="3" y="12" width="2" height="3" fill="#170f28" />
            <rect x="7" y="12" width="2" height="3" fill="#170f28" />
            {/* Boots */}
            <rect x="3" y="15" width="3" height="1" fill="#f5b942" />
            <rect x="7" y="15" width="3" height="1" fill="#f5b942" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function PixelScene({
  category = 'business',
  turn = 1,
  subtitle,
  resources,
  bubbleEmoji,
  bubbleText,
  isAlert = false,
}: PixelSceneProps) {
  const tod = getTimeOfDay(turn);
  const lowEnergy = resources
    ? resources.energy <= 25 || resources.stability <= 25
    : false;

  return (
    <div className="relative h-44 w-full overflow-hidden border-2 border-line bg-abyss pixel-grid sm:h-52">
      {/* Dynamic day/night sky */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: tod.skyGradient }}
      />

      {/* Twinkling pixel stars */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ opacity: tod.starOpacity }}
      >
        <div
          className="absolute left-[10%] top-[18%] h-1 w-1 bg-silver/90 anim-twinkle"
          style={{ animationDelay: '0s' }}
        />
        <div
          className="absolute left-[22%] top-[30%] h-1 w-1 bg-silver/60 anim-twinkle"
          style={{ animationDelay: '0.8s' }}
        />
        <div
          className="absolute left-[38%] top-[14%] h-1.5 w-1.5 bg-gold/90 anim-twinkle"
          style={{ animationDelay: '1.4s' }}
        />
        <div
          className="absolute left-[54%] top-[22%] h-1 w-1 bg-silver/70 anim-twinkle"
          style={{ animationDelay: '0.4s' }}
        />
        <div
          className="absolute left-[63%] top-[28%] h-1 w-1 bg-silver/80 anim-twinkle"
          style={{ animationDelay: '1.9s' }}
        />
        <div
          className="absolute left-[78%] top-[16%] h-1 w-1 bg-silver/75 anim-twinkle"
          style={{ animationDelay: '1.1s' }}
        />
        <div
          className="absolute left-[88%] top-[32%] h-1 w-1 bg-gold/65 anim-twinkle"
          style={{ animationDelay: '2.3s' }}
        />
      </div>

      {/* Sun or Crescent Moon */}
      <div
        className={`absolute h-10 w-10 transition-all duration-700 ${tod.celestialClass}`}
        style={{ top: tod.celestialTop, right: tod.celestialRight }}
      >
        {tod.celestialType === 'moon' && (
          <div className="absolute right-0 top-0 h-8 w-5 bg-[#120a24]/90" />
        )}
      </div>

      {/* Drifting pixel clouds */}
      <PixelCloud
        top="18%"
        color={tod.cloudColor}
        className="anim-cloud-slow"
        delay="-6s"
      />
      <PixelCloud
        top="32%"
        color={tod.cloudColor}
        className="anim-cloud-fast"
        delay="-16s"
      />

      {/* Tiny pixel bird during daytime turns */}
      {!tod.isNight && (
        <div className="pointer-events-none absolute left-0 top-[24%] anim-bird">
          <svg
            width="14"
            height="6"
            viewBox="0 0 7 3"
            className="pixelated opacity-70"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="2" height="1" fill="#0b0712" />
            <rect x="2" y="1" width="3" height="1" fill="#0b0712" />
            <rect x="5" y="0" width="2" height="1" fill="#0b0712" />
          </svg>
        </div>
      )}

      {/* Distant city skyline silhouette */}
      <div className="absolute bottom-8 left-0 right-0 flex items-end justify-between gap-1 px-2 opacity-90">
        <div
          className="h-16 w-10 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        />
        <div
          className="relative h-24 w-12 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        >
          <div
            className="absolute left-2 top-3 h-2 w-2 anim-flicker"
            style={{ backgroundColor: tod.windowGlow, animationDelay: '0s' }}
          />
          <div className="absolute right-2 top-8 h-2 w-2 bg-silver/25" />
        </div>
        <div
          className="h-12 w-14 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        />
        <div
          className="relative h-28 w-16 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        >
          <div
            className="absolute left-3 top-4 h-2 w-2 anim-flicker"
            style={{ backgroundColor: tod.windowGlow, animationDelay: '1.2s' }}
          />
          <div className="absolute right-3 top-4 h-2 w-2 bg-gold/40" />
          <div className="absolute left-3 top-10 h-2 w-2 bg-crimson/70 anim-screen-pulse" />
        </div>
        <div
          className="h-20 w-12 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        />
        <div
          className="relative hidden h-24 w-14 transition-colors duration-700 sm:block"
          style={{ backgroundColor: tod.buildingTint }}
        >
          <div
            className="absolute left-3 top-5 h-2 w-2 anim-flicker"
            style={{ backgroundColor: tod.windowGlow, animationDelay: '2.1s' }}
          />
        </div>
        <div
          className="h-14 w-16 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        />
        <div
          className="relative h-22 w-12 transition-colors duration-700"
          style={{ backgroundColor: tod.buildingTint }}
        >
          <div
            className="absolute right-2 top-4 h-2 w-2 anim-flicker"
            style={{ backgroundColor: tod.windowGlow, animationDelay: '0.7s' }}
          />
        </div>
      </div>

      {/* Foreground sidewalk / street */}
      <div className="absolute bottom-0 left-0 right-0 h-8 border-t-2 border-line bg-[#0d0816]">
        <div className="absolute left-0 right-0 top-3 flex justify-around opacity-35">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-1 w-6 bg-line" />
          ))}
        </div>
      </div>

      {/* Streetlamp */}
      <div className="pointer-events-none absolute bottom-8 right-[18%] flex flex-col items-center">
        <div
          className={`h-2 w-4 ${
            tod.isNight
              ? 'bg-gold-bright shadow-[0_0_18px_rgba(245,185,66,0.7)]'
              : 'bg-gold/60'
          }`}
        />
        <div className="h-14 w-1 bg-line" />
      </div>

      {/* Focal pixel prop (living storefront / terminal) */}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center">
        <div className="h-16 w-28 border-2 border-gold/75 bg-[#1a102b] p-2 shadow-[0_0_24px_rgba(245,185,66,0.22)]">
          <div className="flex items-center justify-between">
            <div className="h-2 w-14 bg-gold/90 anim-screen-pulse" />
            <div className="h-1.5 w-1.5 bg-teal anim-twinkle" />
          </div>
          <div className="mt-2 h-1.5 w-20 bg-silver/50" />
          <div
            className="mt-1.5 h-1.5 w-12 bg-crimson-bright/80 anim-screen-pulse"
            style={{ animationDelay: '0.6s' }}
          />
        </div>
        <div className="h-2 w-32 bg-line" />
      </div>

      {/* Autonomous pixel character patrolling the street */}
      <PixelCharacter
        lowEnergy={lowEnergy}
        bubbleEmoji={bubbleEmoji}
        bubbleText={bubbleText}
        isAlert={isAlert}
      />

      {/* Subtle floating night motes / fireflies */}
      {tod.isNight && (
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute bottom-14 left-[26%] h-1 w-1 bg-gold-bright anim-mote"
            style={{ animationDelay: '0s' }}
          />
          <div
            className="absolute bottom-16 left-[64%] h-1 w-1 bg-teal anim-mote"
            style={{ animationDelay: '1.4s' }}
          />
          <div
            className="absolute bottom-12 left-[76%] h-1 w-1 bg-gold anim-mote"
            style={{ animationDelay: '2.5s' }}
          />
        </div>
      )}

      {/* Subtle scanline overlay */}
      <div className="pointer-events-none absolute inset-0 scanlines" />

      {/* Corner status chips */}
      <div className="absolute left-3 top-3 flex items-center gap-2">
        <span className="border border-line bg-void/85 px-2 py-1 font-pixel text-[9px] uppercase tracking-wider text-gold">
          {category}
        </span>
        <span className="border border-line bg-void/85 px-2 py-1 font-pixel text-[9px] text-silver-dim">
          T{turn}/10
        </span>
        <span className="border border-line bg-void/85 px-2 py-1 font-pixel text-[9px] text-silver">
          {tod.label}
        </span>
      </div>

      {subtitle && (
        <div className="absolute bottom-2 right-3 bg-void/85 px-2 py-0.5 text-[11px] text-silver-dim">
          {subtitle}
        </div>
      )}
    </div>
  );
}
