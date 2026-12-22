export function GothicBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden bg-void"
      aria-hidden="true"
    >
      {/* Full-width subtle stone wall texture & faint top vignette */}
      <div
        className="absolute inset-0 pixel-grid opacity-70"
        style={{
          background:
            'linear-gradient(180deg, #070506 0%, #0e0a0b 48%, #150e0e 86%, #0b0809 100%)',
        }}
      />

      {/* Left flanking gothic gallery arches & stone pillars (fills left wing on wide screens) */}
      <div className="absolute inset-y-0 left-0 hidden w-[36vw] items-end justify-start overflow-hidden md:flex">
        {/* Outer stone pillar */}
        <div className="h-full w-6 shrink-0 border-r border-line/35 bg-[#0c0809]" />
        <div className="relative flex h-full flex-1 items-end justify-around pb-14">
          {/* Far left lancet arch */}
          <svg
            viewBox="0 0 120 260"
            className="pixelated h-[68vh] w-auto opacity-30"
            fill="none"
          >
            <path
              d="M60 10 L96 42 L110 92 L110 258 L10 258 L10 92 L24 42 Z"
              fill="#11090a"
              stroke="#8c6a32"
              strokeWidth="2"
            />
            <rect x="59" y="14" width="2" height="242" fill="#8c6a32" opacity="0.5" />
            <rect x="10" y="128" width="100" height="2" fill="#090708" />
            <rect x="10" y="192" width="100" height="2" fill="#090708" />
          </svg>
          {/* Mid left pillar */}
          <div className="h-full w-4 border-x border-line/25 bg-[#0d090a]" />
          {/* Inner left lancet arch */}
          <svg
            viewBox="0 0 120 260"
            className="pixelated hidden h-[74vh] w-auto opacity-35 lg:block"
            fill="none"
          >
            <path
              d="M60 10 L96 42 L110 92 L110 258 L10 258 L10 92 L24 42 Z"
              fill="#130a0b"
              stroke="#8c6a32"
              strokeWidth="2"
            />
            <rect x="59" y="14" width="2" height="242" fill="#8c6a32" opacity="0.55" />
            <rect x="10" y="120" width="100" height="2" fill="#090708" />
            <rect x="10" y="184" width="100" height="2" fill="#090708" />
          </svg>
        </div>
      </div>

      {/* Right flanking gothic gallery arches & stone pillars (fills right wing on wide screens) */}
      <div className="absolute inset-y-0 right-0 hidden w-[36vw] items-end justify-end overflow-hidden md:flex">
        <div className="relative flex h-full flex-1 items-end justify-around pb-14">
          {/* Inner right lancet arch */}
          <svg
            viewBox="0 0 120 260"
            className="pixelated hidden h-[74vh] w-auto opacity-35 lg:block"
            fill="none"
          >
            <path
              d="M60 10 L96 42 L110 92 L110 258 L10 258 L10 92 L24 42 Z"
              fill="#130a0b"
              stroke="#8c6a32"
              strokeWidth="2"
            />
            <rect x="59" y="14" width="2" height="242" fill="#8c6a32" opacity="0.55" />
            <rect x="10" y="120" width="100" height="2" fill="#090708" />
            <rect x="10" y="184" width="100" height="2" fill="#090708" />
          </svg>
          {/* Mid right pillar */}
          <div className="h-full w-4 border-x border-line/25 bg-[#0d090a]" />
          {/* Far right lancet arch */}
          <svg
            viewBox="0 0 120 260"
            className="pixelated h-[68vh] w-auto opacity-30"
            fill="none"
          >
            <path
              d="M60 10 L96 42 L110 92 L110 258 L10 258 L10 92 L24 42 Z"
              fill="#11090a"
              stroke="#8c6a32"
              strokeWidth="2"
            />
            <rect x="59" y="14" width="2" height="242" fill="#8c6a32" opacity="0.5" />
            <rect x="10" y="128" width="100" height="2" fill="#090708" />
            <rect x="10" y="192" width="100" height="2" fill="#090708" />
          </svg>
        </div>
        {/* Outer stone pillar */}
        <div className="h-full w-6 shrink-0 border-l border-line/35 bg-[#0c0809]" />
      </div>

      {/* Subtle radial crimson ember glow behind the central gothic window */}
      <div
        className="absolute left-1/2 top-[44%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 8, 12, 0.94) 0%, rgba(42, 8, 12, 0.44) 38%, rgba(9, 7, 8, 0) 72%)',
        }}
      />

      {/* Full-width carved bronze architectural trim lines */}
      <div className="absolute inset-x-0 top-5 border-t border-line/30" />
      <div className="absolute inset-x-0 bottom-14 border-t border-line/45 bg-abyss/50" />
      <div className="absolute inset-x-0 bottom-0 h-14 bg-[#0b0809]/85" />

      {/* Fine bronze corner brackets framing the viewport */}
      <div className="absolute left-4 top-4 h-7 w-7 border-l-2 border-t-2 border-line/60" />
      <div className="absolute right-4 top-4 h-7 w-7 border-r-2 border-t-2 border-line/60" />
      <div className="absolute bottom-4 left-4 h-7 w-7 border-b-2 border-l-2 border-line/60" />
      <div className="absolute bottom-4 right-4 h-7 w-7 border-b-2 border-r-2 border-line/60" />

      {/* Unified center gothic arch frame with tightly anchored candle & hourglass */}
      <div className="relative flex items-end justify-center pb-2">
        {/* Candle anchored directly beside the left arch base */}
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

        {/* Tall pixel-art arched gothic window silhouette */}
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

        {/* Hourglass anchored directly beside the right arch base */}
        <div className="-ml-4 mb-1 hidden flex-col items-center opacity-80 sm:flex">
          <svg width="32" height="70" viewBox="0 0 22 48" className="pixelated">
            <rect x="2" y="2" width="18" height="3" fill="#8c6a32" />
            <rect x="2" y="43" width="18" height="3" fill="#8c6a32" />
            <rect x="3" y="5" width="2" height="38" fill="#8c6a32" opacity="0.65" />
            <rect x="17" y="5" width="2" height="38" fill="#8c6a32" opacity="0.65" />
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
            <polygon points="7,14 15,14 12,22 10,22" fill="#9e1b24" opacity="0.88" />
            <rect
              x="10.5"
              y="22"
              width="1"
              height="14"
              fill="#d4af5a"
              opacity="0.85"
              className="anim-twinkle"
            />
            <polygon points="8,41 14,41 12,35 10,35" fill="#d4af5a" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Floating gold dust motes distributed evenly edge-to-edge */}
      <div className="absolute left-[10%] top-[30%] h-1 w-1 bg-gold/65 anim-mote" style={{ animationDelay: '0.4s' }} />
      <div className="absolute left-[18%] top-[24%] h-1 w-1 bg-gold/75 anim-mote" style={{ animationDelay: '0s' }} />
      <div className="absolute left-[26%] top-[66%] h-1 w-1 bg-gold-bright/70 anim-mote" style={{ animationDelay: '1.2s' }} />
      <div className="absolute left-[44%] top-[18%] h-1 w-1 bg-gold/55 anim-mote" style={{ animationDelay: '2.6s' }} />
      <div className="absolute left-[66%] top-[26%] h-1 w-1 bg-gold-bright/65 anim-mote" style={{ animationDelay: '0.8s' }} />
      <div className="absolute left-[74%] top-[64%] h-1 w-1 bg-gold/75 anim-mote" style={{ animationDelay: '1.9s' }} />
      <div className="absolute left-[84%] top-[36%] h-1 w-1 bg-silver/50 anim-mote" style={{ animationDelay: '3.1s' }} />
      <div className="absolute left-[91%] top-[54%] h-1 w-1 bg-gold/65 anim-mote" style={{ animationDelay: '1.5s' }} />
      <div className="absolute left-[22%] top-[46%] h-1 w-1 bg-crimson-bright/60 anim-mote" style={{ animationDelay: '2.1s' }} />

      {/* Ultra-light scanlines for crisp indie texture */}
      <div className="absolute inset-0 scanlines opacity-35" />
    </div>
  );
}
