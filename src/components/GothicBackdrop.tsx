import { useState } from 'react';

interface GothicDoorProps {
  id: number;
  phrase: string;
  isOpen: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onToggle: () => void;
  className?: string;
}

function GothicDoor({
  id,
  phrase,
  isOpen,
  onEnter,
  onLeave,
  onToggle,
  className = '',
}: GothicDoorProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Gothic doorway ${id}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      className={`pointer-events-auto relative cursor-pointer select-none overflow-hidden border-2 transition-colors duration-500 ${
        isOpen ? 'border-gold/75' : 'border-line/40 hover:border-gold/60'
      } ${className}`}
      style={{
        width: 'clamp(108px, 10.5vw, 156px)',
        borderTopLeftRadius: '999px',
        borderTopRightRadius: '999px',
        perspective: '900px',
        backgroundColor: '#0a0708',
      }}
    >
      {/* Revealed interior warm parchment / bone-white backlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isOpen ? 1 : 0,
          background:
            'radial-gradient(circle at 50% 60%, rgba(246, 238, 220, 0.38), rgba(212, 175, 90, 0.14) 45%, transparent 75%)',
        }}
      />

      {/* Cryptic phrase centered in the revealed light */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center transition-all duration-700"
        style={{
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? 'translateY(0px)' : 'translateY(6px)',
        }}
      >
        <p
          className="whitespace-pre-line font-body text-[13px] italic leading-snug text-[#F5EFE4]"
          style={{
            textShadow: '0 0 14px rgba(246, 238, 220, 0.45)',
          }}
        >
          {phrase}
        </p>
      </div>

      {/* Double-panel gothic wooden/obsidian doors */}
      <div className="pointer-events-none absolute inset-0 flex">
        {/* Left door panel */}
        <div
          className="relative h-full w-1/2 border-r border-line/45 bg-[#120b0c]"
          style={{
            transformOrigin: 'left center',
            transform: isOpen ? 'rotateY(-72deg)' : 'rotateY(0deg)',
            transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
            boxShadow: 'inset -6px 0 18px rgba(0,0,0,0.65)',
          }}
        >
          {/* Carved gothic panel lines */}
          <div className="absolute inset-x-2 bottom-8 top-24 border border-line/25" />
          <div className="absolute inset-x-2 top-[56%] h-px bg-line/30" />
          {/* Tiny tarnished brass ring handle */}
          <div className="absolute right-1.5 top-[58%] h-2.5 w-1.5 rounded-full border border-gold/55 bg-gold/20" />
        </div>

        {/* Right door panel */}
        <div
          className="relative h-full w-1/2 border-l border-line/45 bg-[#120b0c]"
          style={{
            transformOrigin: 'right center',
            transform: isOpen ? 'rotateY(72deg)' : 'rotateY(0deg)',
            transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
            boxShadow: 'inset 6px 0 18px rgba(0,0,0,0.65)',
          }}
        >
          <div className="absolute inset-x-2 bottom-8 top-24 border border-line/25" />
          <div className="absolute inset-x-2 top-[56%] h-px bg-line/30" />
          <div className="absolute left-1.5 top-[58%] h-2.5 w-1.5 rounded-full border border-gold/55 bg-gold/20" />
        </div>
      </div>

      {/* Subtle gothic pointed inner tracery overlay at top of frame */}
      <div className="pointer-events-none absolute left-1/2 top-4 h-3 w-3 -translate-x-1/2 rotate-45 border border-line/45 bg-[#1c0c0f]/70" />
    </div>
  );
}

export function GothicBackdrop() {
  const [openDoorId, setOpenDoorId] = useState<number | null>(null);

  return (
    <div className="pointer-events-none fixed inset-0 z-[5] flex items-center justify-center overflow-hidden bg-void">
      {/* Full-width subtle stone wall texture & faint top vignette */}
      <div
        className="pointer-events-none absolute inset-0 pixel-grid opacity-70"
        style={{
          background:
            'linear-gradient(180deg, #070506 0%, #0e0a0b 48%, #150e0e 86%, #0b0809 100%)',
        }}
      />

      {/* Left flanking interactive gothic doorways (Doors 1 & 2) */}
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[30vw] items-end justify-start overflow-hidden md:flex">
        <div className="pointer-events-none h-full w-6 shrink-0 border-r border-line/35 bg-[#0c0809]" />
        <div className="pointer-events-none relative flex h-full flex-1 items-end justify-evenly pb-14 pr-4">
          <GothicDoor
            id={1}
            phrase={'The hour you\nlost.'}
            isOpen={openDoorId === 1}
            onEnter={() => setOpenDoorId(1)}
            onLeave={() => setOpenDoorId((prev) => (prev === 1 ? null : prev))}
            onToggle={() => setOpenDoorId((prev) => (prev === 1 ? null : 1))}
            className="h-[66vh] opacity-90"
          />
          <div className="pointer-events-none h-full w-3 border-x border-line/25 bg-[#0d090a]" />
          <GothicDoor
            id={2}
            phrase={'What you\nkept quiet.'}
            isOpen={openDoorId === 2}
            onEnter={() => setOpenDoorId(2)}
            onLeave={() => setOpenDoorId((prev) => (prev === 2 ? null : prev))}
            onToggle={() => setOpenDoorId((prev) => (prev === 2 ? null : 2))}
            className="hidden h-[72vh] opacity-95 lg:block"
          />
        </div>
      </div>

      {/* Right flanking interactive gothic doorways (Doors 3 & 4) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[30vw] items-end justify-end overflow-hidden md:flex">
        <div className="pointer-events-none relative flex h-full flex-1 items-end justify-evenly pb-14 pl-4">
          <GothicDoor
            id={3}
            phrase={'The safer\nlie.'}
            isOpen={openDoorId === 3}
            onEnter={() => setOpenDoorId(3)}
            onLeave={() => setOpenDoorId((prev) => (prev === 3 ? null : prev))}
            onToggle={() => setOpenDoorId((prev) => (prev === 3 ? null : 3))}
            className="hidden h-[72vh] opacity-95 lg:block"
          />
          <div className="pointer-events-none h-full w-3 border-x border-line/25 bg-[#0d090a]" />
          <GothicDoor
            id={4}
            phrase={'Who you\nalmost were.'}
            isOpen={openDoorId === 4}
            onEnter={() => setOpenDoorId(4)}
            onLeave={() => setOpenDoorId((prev) => (prev === 4 ? null : prev))}
            onToggle={() => setOpenDoorId((prev) => (prev === 4 ? null : 4))}
            className="h-[66vh] opacity-90"
          />
        </div>
        <div className="pointer-events-none h-full w-6 shrink-0 border-l border-line/35 bg-[#0c0809]" />
      </div>

      {/* Subtle radial crimson ember glow behind the central gothic window */}
      <div
        className="pointer-events-none absolute left-1/2 top-[44%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 8, 12, 0.94) 0%, rgba(42, 8, 12, 0.44) 38%, rgba(9, 7, 8, 0) 72%)',
        }}
      />

      {/* Full-width carved bronze architectural trim lines */}
      <div className="pointer-events-none absolute inset-x-0 top-5 border-t border-line/30" />
      <div className="pointer-events-none absolute inset-x-0 bottom-14 border-t border-line/45 bg-abyss/50" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-[#0b0809]/85" />

      {/* Fine bronze corner brackets framing the viewport */}
      <div className="pointer-events-none absolute left-4 top-4 h-7 w-7 border-l-2 border-t-2 border-line/60" />
      <div className="pointer-events-none absolute right-4 top-4 h-7 w-7 border-r-2 border-t-2 border-line/60" />
      <div className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 border-b-2 border-l-2 border-line/60" />
      <div className="pointer-events-none absolute bottom-4 right-4 h-7 w-7 border-b-2 border-r-2 border-line/60" />

      {/* Unified center gothic arch frame with tightly anchored candle & hourglass */}
      <div className="pointer-events-none relative flex items-end justify-center pb-2">
        <div className="-mr-4 mb-1 hidden flex-col items-center opacity-85 sm:flex">
          <div className="anim-screen-pulse h-6 w-6 rounded-full bg-[#d4af5a]/25 blur-sm" />
          <svg width="28" height="84" viewBox="0 0 20 60" className="pixelated -mt-4">
            <rect x="9" y="2" width="2" height="2" fill="#e8ca7a" className="anim-twinkle" />
            <rect x="8" y="4" width="4" height="4" fill="#d4af5a" className="anim-screen-pulse" />
            <rect x="9" y="5" width="2" height="3" fill="#fff3cf" />
            <rect x="9" y="8" width="2" height="2" fill="#090708" />
            <rect x="6" y="10" width="8" height="22" fill="#e6dcc8" opacity="0.85" />
            <rect x="7" y="10" width="2" height="10" fill="#c29b48" opacity="0.45" />
            <rect x="12" y="13" width="2" height="6" fill="#e6dcc8" />
            <rect x="3" y="32" width="14" height="3" fill="#8c6a32" />
            <rect x="6" y="35" width="8" height="3" fill="#c29b48" />
            <rect x="9" y="38" width="2" height="16" fill="#8c6a32" />
            <rect x="4" y="54" width="12" height="3" fill="#8c6a32" />
          </svg>
        </div>

        <svg
          viewBox="0 0 240 360"
          className="pixelated h-[82vh] w-auto max-w-[84vw] opacity-60"
          fill="none"
        >
          <path
            d="M120 12 L180 56 L212 128 L212 348 L28 348 L28 128 L60 56 Z"
            fill="#100a0b"
            stroke="#8c6a32"
            strokeWidth="3"
            strokeOpacity="0.55"
          />
          <path
            d="M120 32 L168 68 L194 132 L194 334 L46 334 L46 132 L72 68 Z"
            fill="#1a080b"
          />
          <rect x="118" y="34" width="4" height="300" fill="#8c6a32" opacity="0.32" />
          <rect x="78" y="132" width="3" height="202" fill="#8c6a32" opacity="0.25" />
          <rect x="159" y="132" width="3" height="202" fill="#8c6a32" opacity="0.25" />
          <rect x="46" y="162" width="148" height="3" fill="#090708" />
          <rect x="46" y="232" width="148" height="3" fill="#090708" />
          <rect x="46" y="302" width="148" height="3" fill="#090708" />
          <polygon
            points="120,66 138,94 120,122 102,94"
            fill="#2a080c"
            stroke="#d4af5a"
            strokeWidth="2"
            strokeOpacity="0.4"
          />
          <rect x="118" y="92" width="4" height="4" fill="#d4af5a" opacity="0.75" />
          <rect
            x="10"
            y="344"
            width="220"
            height="8"
            fill="#130f10"
            stroke="#8c6a32"
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />
        </svg>

        <div className="-ml-4 mb-1 hidden flex-col items-center opacity-80 sm:flex">
          <div className="anim-hourglass-flip">
            <svg
              width="32"
              height="70"
              viewBox="0 0 22 48"
              className="pixelated"
              shapeRendering="crispEdges"
            >
              {/* Bronze frame */}
              <rect x="2" y="2" width="18" height="3" fill="#8c6a32" />
              <rect x="2" y="43" width="18" height="3" fill="#8c6a32" />
              <rect x="3" y="5" width="2" height="38" fill="#8c6a32" opacity="0.65" />
              <rect x="17" y="5" width="2" height="38" fill="#8c6a32" opacity="0.65" />
              {/* Glass bulbs */}
              <polygon
                points="6,6 16,6 12,23 10,23"
                fill="#130f10"
                stroke="#c29b48"
                strokeWidth="1"
                strokeOpacity="0.45"
              />
              <polygon
                points="10,25 12,25 16,42 6,42"
                fill="#130f10"
                stroke="#c29b48"
                strokeWidth="1"
                strokeOpacity="0.45"
              />
              {/* Top sand draining down */}
              <polygon
                points="7,10 15,10 12,22 10,22"
                fill="#9e1b24"
                className="anim-hourglass-top"
              />
              {/* Thin falling sand stream */}
              <rect
                x="10.5"
                y="22"
                width="1.2"
                height="19"
                fill="#d4af5a"
                className="anim-hourglass-stream"
              />
              {/* Bottom sand filling upward */}
              <polygon
                points="7,41 15,41 12,30 10,30"
                fill="#d4af5a"
                className="anim-hourglass-bottom"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Floating gold dust motes distributed evenly edge-to-edge */}
      <div className="pointer-events-none absolute left-[10%] top-[30%] h-1 w-1 bg-gold/65 anim-mote" style={{ animationDelay: '0.4s' }} />
      <div className="pointer-events-none absolute left-[18%] top-[24%] h-1 w-1 bg-gold/75 anim-mote" style={{ animationDelay: '0s' }} />
      <div className="pointer-events-none absolute left-[26%] top-[66%] h-1 w-1 bg-gold-bright/70 anim-mote" style={{ animationDelay: '1.2s' }} />
      <div className="pointer-events-none absolute left-[44%] top-[18%] h-1 w-1 bg-gold/55 anim-mote" style={{ animationDelay: '2.6s' }} />
      <div className="pointer-events-none absolute left-[66%] top-[26%] h-1 w-1 bg-gold-bright/65 anim-mote" style={{ animationDelay: '0.8s' }} />
      <div className="pointer-events-none absolute left-[74%] top-[64%] h-1 w-1 bg-gold/75 anim-mote" style={{ animationDelay: '1.9s' }} />
      <div className="pointer-events-none absolute left-[84%] top-[36%] h-1 w-1 bg-silver/50 anim-mote" style={{ animationDelay: '3.1s' }} />
      <div className="pointer-events-none absolute left-[91%] top-[54%] h-1 w-1 bg-gold/65 anim-mote" style={{ animationDelay: '1.5s' }} />
      <div className="pointer-events-none absolute left-[22%] top-[46%] h-1 w-1 bg-crimson-bright/60 anim-mote" style={{ animationDelay: '2.1s' }} />

      {/* Ultra-light scanlines for crisp indie texture */}
      <div className="pointer-events-none absolute inset-0 scanlines opacity-35" />
    </div>
  );
}
