export function GothicBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
      aria-hidden="true"
    >
      {/* Subtle radial crimson ember glow behind the gothic window */}
      <div
        className="absolute left-1/2 top-[38%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 8, 12, 0.92) 0%, rgba(42, 8, 12, 0.42) 38%, rgba(9, 7, 8, 0) 72%)',
        }}
      />

      {/* Tall pixel-art arched gothic window silhouette */}
      <svg
        viewBox="0 0 240 360"
        className="pixelated absolute left-1/2 top-1/2 h-[88vh] w-auto max-w-[92vw] -translate-x-1/2 -translate-y-1/2 opacity-55"
        fill="none"
      >
        {/* Outer pointed gothic arch frame */}
        <path
          d="M120 12 L180 56 L212 128 L212 348 L28 348 L28 128 L60 56 Z"
          fill="#100a0b"
          stroke="#8c6a32"
          strokeWidth="3"
          strokeOpacity="0.45"
        />
        {/* Inner warm crimson-gold glow pane */}
        <path
          d="M120 32 L168 68 L194 132 L194 334 L46 334 L46 132 L72 68 Z"
          fill="#1a080b"
        />
        {/* Subtle distant brass shaft */}
        <rect x="118" y="34" width="4" height="300" fill="#8c6a32" opacity="0.28" />
        <rect x="78" y="132" width="3" height="202" fill="#8c6a32" opacity="0.22" />
        <rect x="159" y="132" width="3" height="202" fill="#8c6a32" opacity="0.22" />
        {/* Horizontal stone muntins */}
        <rect x="46" y="162" width="148" height="3" fill="#090708" />
        <rect x="46" y="232" width="148" height="3" fill="#090708" />
        <rect x="46" y="302" width="148" height="3" fill="#090708" />
        {/* Rose / lancet diamond accent */}
        <polygon
          points="120,66 138,94 120,122 102,94"
          fill="#2a080c"
          stroke="#d4af5a"
          strokeWidth="2"
          strokeOpacity="0.35"
        />
        <rect x="118" y="92" width="4" height="4" fill="#d4af5a" opacity="0.7" />
        {/* Base sill */}
        <rect x="16" y="344" width="208" height="8" fill="#130f10" stroke="#8c6a32" strokeWidth="1.5" strokeOpacity="0.4" />
      </svg>

      {/* Flickering antique-gold candle & hourglass silhouette (left side on desktop) */}
      <div className="absolute bottom-10 left-[7%] hidden flex-col items-center opacity-75 md:flex">
        {/* Flame glow */}
        <div className="anim-screen-pulse h-8 w-8 rounded-full bg-[#d4af5a]/20 blur-md" />
        <svg width="40" height="120" viewBox="0 0 20 60" className="pixelated -mt-6">
          {/* Candle flame */}
          <rect x="9" y="2" width="2" height="2" fill="#e8ca7a" className="anim-twinkle" />
          <rect x="8" y="4" width="4" height="4" fill="#d4af5a" className="anim-screen-pulse" />
          <rect x="9" y="5" width="2" height="3" fill="#fff3cf" />
          {/* Wick */}
          <rect x="9" y="8" width="2" height="2" fill="#090708" />
          {/* Wax body */}
          <rect x="6" y="10" width="8" height="22" fill="#e6dcc8" opacity="0.82" />
          <rect x="7" y="10" width="2" height="10" fill="#c29b48" opacity="0.45" />
          <rect x="12" y="13" width="2" height="6" fill="#e6dcc8" />
          {/* Brass saucer */}
          <rect x="3" y="32" width="14" height="3" fill="#8c6a32" />
          <rect x="6" y="35" width="8" height="3" fill="#c29b48" />
          {/* Tall stand */}
          <rect x="9" y="38" width="2" height="16" fill="#8c6a32" />
          <rect x="4" y="54" width="12" height="3" fill="#8c6a32" />
        </svg>
      </div>

      {/* Antique hourglass silhouette (right side on desktop) */}
      <div className="absolute bottom-12 right-[7%] hidden flex-col items-center opacity-70 md:flex">
        <svg width="44" height="96" viewBox="0 0 22 48" className="pixelated">
          {/* Top/bottom bronze plates */}
          <rect x="2" y="2" width="18" height="3" fill="#8c6a32" />
          <rect x="2" y="43" width="18" height="3" fill="#8c6a32" />
          {/* Pillars */}
          <rect x="3" y="5" width="2" height="38" fill="#8c6a32" opacity="0.65" />
          <rect x="17" y="5" width="2" height="38" fill="#8c6a32" opacity="0.65" />
          {/* Glass bulbs */}
          <polygon points="6,6 16,6 12,23 10,23" fill="#130f10" stroke="#c29b48" strokeWidth="1" strokeOpacity="0.4" />
          <polygon points="10,25 12,25 16,42 6,42" fill="#130f10" stroke="#c29b48" strokeWidth="1" strokeOpacity="0.4" />
          {/* Crimson/gold sand */}
          <polygon points="7,14 15,14 12,22 10,22" fill="#9e1b24" opacity="0.85" />
          <rect x="10.5" y="22" width="1" height="14" fill="#d4af5a" opacity="0.8" className="anim-twinkle" />
          <polygon points="8,41 14,41 12,35 10,35" fill="#d4af5a" opacity="0.75" />
        </svg>
      </div>

      {/* Sparse floating gold dust motes */}
      <div className="absolute left-[18%] top-[24%] h-1 w-1 bg-gold/75 anim-mote" style={{ animationDelay: '0s' }} />
      <div className="absolute left-[31%] top-[68%] h-1 w-1 bg-gold-bright/70 anim-mote" style={{ animationDelay: '1.2s' }} />
      <div className="absolute left-[44%] top-[18%] h-1 w-1 bg-gold/55 anim-mote" style={{ animationDelay: '2.6s' }} />
      <div className="absolute left-[66%] top-[26%] h-1 w-1 bg-gold-bright/65 anim-mote" style={{ animationDelay: '0.8s' }} />
      <div className="absolute left-[74%] top-[64%] h-1 w-1 bg-gold/75 anim-mote" style={{ animationDelay: '1.9s' }} />
      <div className="absolute left-[84%] top-[36%] h-1 w-1 bg-silver/50 anim-mote" style={{ animationDelay: '3.1s' }} />
      <div className="absolute left-[22%] top-[46%] h-1 w-1 bg-crimson-bright/60 anim-mote" style={{ animationDelay: '2.1s' }} />

      {/* Ultra-light scanlines for crisp indie texture */}
      <div className="absolute inset-0 scanlines opacity-35" />
    </div>
  );
}
