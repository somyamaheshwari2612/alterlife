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
  isBrightDay: boolean;
  starOpacity: number;
  celestialType: 'sun' | 'moon';
  celestialClass: string;
  celestialTop: string;
  celestialLeft: string;
  cloudColor: string;
  buildingTint: string;
  windowGlow: string;
  streetlampOn: boolean;
  ambientOverlay: string;
}

function getTimeOfDay(turn: number): TimeOfDayConfig {
  switch (turn) {
    case 1:
      return {
        label: 'DAWN',
        skyGradient:
          'linear-gradient(180deg, #161110 0%, #3d211b 42%, #8c4427 74%, #d49648 100%)',
        isNight: false,
        isBrightDay: false,
        starOpacity: 0.35,
        celestialType: 'sun',
        celestialClass: 'bg-gold-bright shadow-[0_0_32px_rgba(232,202,122,0.8)]',
        celestialTop: '54%',
        celestialLeft: '14%',
        cloudColor: 'rgba(244, 198, 134, 0.42)',
        buildingTint: '#1a1110',
        windowGlow: 'rgba(232, 202, 122, 0.8)',
        streetlampOn: true,
        ambientOverlay: 'rgba(212, 140, 72, 0.08)',
      };
    case 2:
      return {
        label: 'MORNING',
        skyGradient:
          'linear-gradient(180deg, #4b5d69 0%, #7d8b8c 48%, #c7b89c 82%, #e8c78a 100%)',
        isNight: false,
        isBrightDay: true,
        starOpacity: 0,
        celestialType: 'sun',
        celestialClass: 'bg-[#fff2c2] shadow-[0_0_38px_rgba(255,232,158,0.85)]',
        celestialTop: '30%',
        celestialLeft: '28%',
        cloudColor: 'rgba(250, 244, 232, 0.62)',
        buildingTint: '#2b2421',
        windowGlow: 'rgba(230, 220, 200, 0.35)',
        streetlampOn: false,
        ambientOverlay: 'rgba(255, 236, 190, 0.08)',
      };
    case 3:
    case 4:
      return {
        label: turn === 3 ? 'MIDDAY' : 'AFTERNOON',
        skyGradient:
          turn === 3
            ? 'linear-gradient(180deg, #5d7480 0%, #94a6a8 46%, #d0ccc0 78%, #e6dcc8 100%)'
            : 'linear-gradient(180deg, #525f66 0%, #8b8f8b 46%, #cbbca3 80%, #e4bd85 100%)',
        isNight: false,
        isBrightDay: true,
        starOpacity: 0,
        celestialType: 'sun',
        celestialClass: 'bg-[#fff5d1] shadow-[0_0_44px_rgba(255,240,180,0.9)]',
        celestialTop: turn === 3 ? '10%' : '20%',
        celestialLeft: turn === 3 ? '52%' : '68%',
        cloudColor: 'rgba(255, 250, 240, 0.72)',
        buildingTint: turn === 3 ? '#342e2a' : '#2c2320',
        windowGlow: 'rgba(255, 245, 220, 0.25)',
        streetlampOn: false,
        ambientOverlay: 'rgba(255, 248, 220, 0.07)',
      };
    case 5:
    case 6:
      return {
        label: turn === 5 ? 'GOLDEN HOUR' : 'SUNSET',
        skyGradient:
          turn === 5
            ? 'linear-gradient(180deg, #2b1a14 0%, #6e2d20 42%, #b8622a 76%, #e8b058 100%)'
            : 'linear-gradient(180deg, #1b0d0e 0%, #4d161b 45%, #992e22 76%, #cf7a32 100%)',
        isNight: false,
        isBrightDay: false,
        starOpacity: turn === 5 ? 0.15 : 0.45,
        celestialType: 'sun',
        celestialClass:
          turn === 5
            ? 'bg-gold-bright shadow-[0_0_38px_rgba(232,186,90,0.85)]'
            : 'bg-crimson-bright shadow-[0_0_36px_rgba(201,60,53,0.85)]',
        celestialTop: turn === 5 ? '36%' : '52%',
        celestialLeft: turn === 5 ? '76%' : '82%',
        cloudColor: 'rgba(240, 148, 108, 0.42)',
        buildingTint: '#1a0f10',
        windowGlow: 'rgba(232, 202, 122, 0.85)',
        streetlampOn: turn === 6,
        ambientOverlay: 'rgba(201, 70, 53, 0.09)',
      };
    case 7:
    case 8:
      return {
        label: turn === 7 ? 'DUSK NIGHT' : 'NIGHT',
        skyGradient:
          'linear-gradient(180deg, #060506 0%, #100c0d 48%, #1d1617 82%, #130e10 100%)',
        isNight: true,
        isBrightDay: false,
        starOpacity: 1,
        celestialType: 'moon',
        celestialClass: 'bg-silver shadow-[0_0_28px_rgba(230,220,200,0.5)]',
        celestialTop: turn === 7 ? '22%' : '12%',
        celestialLeft: turn === 7 ? '74%' : '62%',
        cloudColor: 'rgba(155, 146, 134, 0.16)',
        buildingTint: '#0b0809',
        windowGlow: 'rgba(232, 202, 122, 0.95)',
        streetlampOn: true,
        ambientOverlay: 'rgba(9, 7, 8, 0.2)',
      };
    case 9:
      return {
        label: 'MIDNIGHT',
        skyGradient:
          'linear-gradient(180deg, #040304 0%, #0e0709 55%, #240f14 88%, #090708 100%)',
        isNight: true,
        isBrightDay: false,
        starOpacity: 0.95,
        celestialType: 'moon',
        celestialClass:
          'bg-[#e8d5cc] shadow-[0_0_30px_rgba(201,42,53,0.45)]',
        celestialTop: '24%',
        celestialLeft: '32%',
        cloudColor: 'rgba(158, 70, 76, 0.14)',
        buildingTint: '#070506',
        windowGlow: 'rgba(212, 175, 90, 0.9)',
        streetlampOn: true,
        ambientOverlay: 'rgba(158, 27, 36, 0.08)',
      };
    default:
      return {
        label: 'FIRST LIGHT',
        skyGradient:
          'linear-gradient(180deg, #171211 0%, #3d211b 44%, #8f4528 74%, #e2a854 100%)',
        isNight: false,
        isBrightDay: false,
        starOpacity: 0.35,
        celestialType: 'sun',
        celestialClass: 'bg-gold-bright shadow-[0_0_34px_rgba(232,202,122,0.8)]',
        celestialTop: '48%',
        celestialLeft: '20%',
        cloudColor: 'rgba(245, 206, 152, 0.4)',
        buildingTint: '#171010',
        windowGlow: 'rgba(232, 202, 122, 0.85)',
        streetlampOn: true,
        ambientOverlay: 'rgba(212, 175, 90, 0.08)',
      };
  }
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
            className={`pointer-events-none mb-1 flex max-w-[138px] items-center gap-1 whitespace-nowrap border px-1.5 py-0.5 text-[10px] leading-none shadow-[2px_2px_0_rgba(0,0,0,0.65)] sm:max-w-[190px] ${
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
            <rect x="3" y="1" width="6" height="2" fill="#d4af5a" />
            <rect x="2" y="2" width="8" height="3" fill="#261c1f" />
            {/* Face */}
            <rect x="3" y="3" width="6" height="3" fill="#e6dcc8" />
            {/* Glowing eye / visor */}
            <rect
              x="7"
              y="4"
              width="2"
              height="1"
              fill={lowEnergy ? '#c92a35' : '#5e7a62'}
            />
            {/* Scarf */}
            <rect x="2" y="6" width="8" height="1" fill="#9e1b24" />
            <rect x="1" y="7" width="2" height="2" fill="#9e1b24" />
            {/* Jacket torso */}
            <rect x="3" y="7" width="6" height="5" fill="#2b211f" />
            <rect x="6" y="7" width="2" height="4" fill="#3f312c" />
            {/* Tiny lantern / phone glow */}
            <rect
              x="9"
              y="8"
              width="1"
              height="2"
              fill={lowEnergy ? '#9b9286' : '#e8ca7a'}
            />
            {/* Legs */}
            <rect x="3" y="12" width="2" height="3" fill="#130f10" />
            <rect x="7" y="12" width="2" height="3" fill="#130f10" />
            {/* Boots */}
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
    <div className="relative h-36 w-full overflow-hidden border-2 border-line bg-abyss pixel-grid sm:h-48 lg:h-52">
      {/* Dynamic day/night sky */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: tod.skyGradient }}
      />

      {/* Ambient tint for dramatic time-of-day shift */}
      <div
        className="pointer-events-none absolute inset-0 transition-colors duration-700"
        style={{ backgroundColor: tod.ambientOverlay }}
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

      {/* Sun or Crescent Moon moving across the sky */}
      <div
        className={`absolute h-9 w-9 transition-all duration-700 sm:h-11 sm:w-11 ${tod.celestialClass}`}
        style={{ top: tod.celestialTop, left: tod.celestialLeft }}
      >
        {tod.celestialType === 'moon' && (
          <div className="absolute right-0 top-0 h-7 w-4 bg-[#0b090a]/95 sm:h-9 sm:w-5" />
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
            <rect x="0" y="0" width="2" height="1" fill="#090708" />
            <rect x="2" y="1" width="3" height="1" fill="#090708" />
            <rect x="5" y="0" width="2" height="1" fill="#090708" />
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
      <div className="absolute bottom-0 left-0 right-0 h-8 border-t-2 border-line bg-[#090708]">
        <div className="absolute left-0 right-0 top-3 flex justify-around opacity-35">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-1 w-6 bg-line" />
          ))}
        </div>
      </div>

      {/* Streetlamp with glowing light cone at dusk/night */}
      <div className="pointer-events-none absolute bottom-8 right-[14%] flex flex-col items-center sm:right-[18%]">
        <div
          className={`relative h-2 w-4 transition-all duration-500 ${
            tod.streetlampOn
              ? 'bg-gold-bright shadow-[0_0_22px_rgba(232,202,122,0.95)]'
              : 'bg-silver-dim/50'
          }`}
        >
          {tod.streetlampOn && (
            <div
              className="absolute left-1/2 top-2 h-14 w-16 -translate-x-1/2"
              style={{
                background:
                  'linear-gradient(180deg, rgba(232,202,122,0.28) 0%, rgba(232,202,122,0.03) 100%)',
                clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
              }}
            />
          )}
        </div>
        <div className="h-12 w-1 bg-line sm:h-14" />
      </div>

      {/* Focal pixel prop (living storefront / terminal) */}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center">
        <div className="h-16 w-28 border-2 border-gold/80 bg-[#1c1517] p-2 shadow-[0_0_24px_rgba(212,175,90,0.22)]">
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
      <div className="absolute left-2 top-2 flex flex-wrap items-center gap-1.5 sm:left-3 sm:top-3 sm:gap-2">
        <span className="border border-line bg-void/85 px-1.5 py-0.5 font-pixel text-[8px] uppercase tracking-wider text-gold sm:px-2 sm:py-1 sm:text-[9px]">
          {category}
        </span>
        <span className="border border-line bg-void/85 px-1.5 py-0.5 font-pixel text-[8px] text-silver-dim sm:px-2 sm:py-1 sm:text-[9px]">
          T{turn}/10
        </span>
        <span
          className={`border px-1.5 py-0.5 font-pixel text-[8px] sm:px-2 sm:py-1 sm:text-[9px] ${
            tod.isBrightDay
              ? 'border-gold-bright/80 bg-void/85 text-gold-bright'
              : 'border-line bg-void/85 text-silver'
          }`}
        >
          {tod.label}
        </span>
      </div>

      {subtitle && (
        <div className="absolute bottom-2 right-3 hidden bg-void/85 px-2 py-0.5 text-[11px] text-silver-dim sm:block">
          {subtitle}
        </div>
      )}
    </div>
  );
}
