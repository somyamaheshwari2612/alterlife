import type { ScenarioCategory } from '../types/game';

interface PixelSceneProps {
  category?: ScenarioCategory;
  turn?: number;
  subtitle?: string;
}

export function PixelScene({
  category = 'business',
  turn = 1,
  subtitle,
}: PixelSceneProps) {
  return (
    <div className="relative h-44 w-full overflow-hidden border-2 border-line bg-abyss pixel-grid sm:h-52">
      {/* Night sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #0b0712 0%, #1c1033 52%, #2e1945 80%, #120c1f 100%)',
        }}
      />

      {/* Pixel stars */}
      <div className="absolute left-[10%] top-[18%] h-1 w-1 bg-silver/80" />
      <div className="absolute left-[22%] top-[30%] h-1 w-1 bg-silver/45" />
      <div className="absolute left-[38%] top-[14%] h-1.5 w-1.5 bg-gold/80" />
      <div className="absolute left-[63%] top-[24%] h-1 w-1 bg-silver/70" />
      <div className="absolute left-[78%] top-[16%] h-1 w-1 bg-silver/60" />
      <div className="absolute left-[88%] top-[32%] h-1 w-1 bg-gold/50" />

      {/* Pixel moon */}
      <div className="absolute right-8 top-6 h-10 w-10 bg-gold-bright/90 shadow-[0_0_24px_rgba(245,185,66,0.35)]">
        <div className="absolute right-0 top-0 h-8 w-5 bg-[#1c1033]" />
      </div>

      {/* Distant city skyline silhouette */}
      <div className="absolute bottom-8 left-0 right-0 flex items-end justify-between gap-1 px-2 opacity-80">
        <div className="h-16 w-10 bg-[#120920]" />
        <div className="h-24 w-12 bg-[#140b24] relative">
          <div className="absolute left-2 top-3 h-2 w-2 bg-gold/60" />
          <div className="absolute right-2 top-8 h-2 w-2 bg-silver/20" />
        </div>
        <div className="h-12 w-14 bg-[#11081e]" />
        <div className="h-28 w-16 bg-[#150b26] relative">
          <div className="absolute left-3 top-4 h-2 w-2 bg-gold/80" />
          <div className="absolute right-3 top-4 h-2 w-2 bg-gold/40" />
          <div className="absolute left-3 top-10 h-2 w-2 bg-crimson/60" />
        </div>
        <div className="h-20 w-12 bg-[#120920]" />
        <div className="hidden h-24 w-14 bg-[#140b24] sm:block relative">
          <div className="absolute left-3 top-5 h-2 w-2 bg-silver/30" />
        </div>
        <div className="h-14 w-16 bg-[#11081e]" />
        <div className="h-22 w-12 bg-[#150b26] relative">
          <div className="absolute right-2 top-4 h-2 w-2 bg-gold/50" />
        </div>
      </div>

      {/* Foreground platform / desk silhouette */}
      <div className="absolute bottom-0 left-0 right-0 h-8 border-t-2 border-line bg-[#0d0816]" />

      {/* Focal pixel prop (glowing terminal / storefront window) */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="h-16 w-28 border-2 border-gold/70 bg-[#1a102b] p-2 shadow-[0_0_20px_rgba(245,185,66,0.2)]">
          <div className="h-2 w-14 bg-gold/80" />
          <div className="mt-2 h-1.5 w-20 bg-silver/40" />
          <div className="mt-1.5 h-1.5 w-12 bg-crimson/70" />
        </div>
        <div className="h-2 w-32 bg-line" />
      </div>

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
      </div>

      {subtitle && (
        <div className="absolute bottom-2 right-3 bg-void/85 px-2 py-0.5 text-[11px] text-silver-dim">
          {subtitle}
        </div>
      )}
    </div>
  );
}
