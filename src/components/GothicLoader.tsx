import { useEffect, useState } from 'react';

const LOADING_MESSAGES = [
  'Setting the scene...',
  'Reading your situation...',
  'Checking the odds...',
  'Opening the door...',
];

export function GothicLoader() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-2"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        {/* Faint ember aura */}
        <div
          className="absolute inset-0 rounded-full blur-md"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,90,0.32) 0%, rgba(158,27,36,0.22) 55%, transparent 75%)',
          }}
        />
        {/* Outer rotating antique-gold ring */}
        <svg
          viewBox="0 0 48 48"
          className="absolute inset-0 h-12 w-12 animate-spin"
          style={{ animationDuration: '2.8s' }}
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="#8C6A32"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <path
            d="M24 4 A20 20 0 0 1 44 24"
            stroke="#D4AF5A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M24 44 A20 20 0 0 1 4 24"
            stroke="#9E1B24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        {/* Counter-rotating inner diamond */}
        <div
          className="h-3.5 w-3.5 rotate-45 border border-gold-bright bg-crimson/40 shadow-[0_0_10px_rgba(212,175,90,0.55)]"
          style={{
            animation: 'spin 4s linear infinite reverse',
          }}
        />
      </div>

      <p className="font-body text-[14px] italic text-[#D6CBB8]">
        {LOADING_MESSAGES[msgIndex]}
      </p>
    </div>
  );
}
