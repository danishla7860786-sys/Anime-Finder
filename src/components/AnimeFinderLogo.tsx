import React from 'react';

interface AnimeFinderLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export const AnimeFinderLogo: React.FC<AnimeFinderLogoProps> = ({
  size = 'md',
  showSubtitle = false,
  className = '',
}) => {
  const iconDimensions = {
    sm: 'w-7 h-7 sm:w-8 sm:h-8',
    md: 'w-9 h-9 sm:w-10 sm:h-10',
    lg: 'w-12 h-12 sm:w-14 sm:h-14',
  }[size];

  const titleSizes = {
    sm: 'text-base sm:text-lg',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl sm:text-3xl',
  }[size];

  return (
    <div
      className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}
      aria-label="Anime Finder Logo"
    >
      {/* Anime Eye + Magnifying Glass Vector Emblem */}
      <div className={`relative ${iconDimensions} flex-shrink-0 group`}>
        {/* Ambient Neon Glow Aura */}
        <div className="absolute -inset-1 bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 rounded-2xl blur-sm sm:blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Shield / Badge Container */}
        <div className="relative w-full h-full rounded-xl sm:rounded-2xl bg-gradient-to-b from-slate-900 via-zinc-950 to-indigo-950 border border-cyan-400/40 p-1 flex items-center justify-center shadow-2xl overflow-hidden">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <defs>
              {/* Magnifying Glass Lens Rim Gradient */}
              <linearGradient id="lensRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="45%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>

              {/* Anime Iris Gradient */}
              <linearGradient id="irisGrad" x1="20%" y1="10%" x2="80%" y2="90%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="40%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>

              {/* Handle Gradient */}
              <linearGradient id="handleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>

            {/* Magnifying Glass Handle at 45 degrees */}
            <path
              d="M38 38 L52 52"
              stroke="url(#handleGrad)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="52" cy="52" r="2.5" fill="#38bdf8" />

            {/* Magnifying Glass Outer Lens Rim */}
            <circle
              cx="27"
              cy="27"
              r="19"
              stroke="url(#lensRimGrad)"
              strokeWidth="3.5"
            />

            {/* Lens Glass Tint */}
            <circle
              cx="27"
              cy="27"
              r="17"
              fill="#0b0f19"
              fillOpacity="0.9"
            />

            {/* ANIME EYE INSIDE LENS */}
            {/* Upper Anime Eyelash Curve with sharp wing */}
            <path
              d="M14 26 C17 17, 26 14, 39 19 C41 20, 42 22, 39 23 C32 20.5, 23 20.5, 17 26.5 Z"
              fill="#ffffff"
            />

            {/* Lower subtle anime lash line */}
            <path
              d="M18 31 C23 34.5, 31 34.5, 36 29"
              stroke="#818cf8"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Large Expressive Anime Iris */}
            <ellipse cx="27" cy="25" rx="8" ry="9.5" fill="url(#irisGrad)" />

            {/* Anime Pupil */}
            <ellipse cx="27" cy="25" rx="4.2" ry="5.2" fill="#05070e" />

            {/* Primary Anime Eye Highlight: 4-Point Manga Sparkle */}
            <path
              d="M25 19.5 L26 22 L28.5 23 L26 24 L25 26.5 L24 24 L21.5 23 L24 22 Z"
              fill="#ffffff"
            />

            {/* Secondary Specular Anime Glints */}
            <circle cx="30" cy="22" r="1.6" fill="#ffffff" />
            <circle cx="24" cy="28.5" r="1.1" fill="#67e8f9" />
          </svg>
        </div>
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col text-left leading-none">
        <div className={`font-black ${titleSizes} tracking-tight flex items-center`}>
          <span className="text-white drop-shadow-md">Anime</span>
          <span className="ml-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-fuchsia-400 drop-shadow-md">
            Finder
          </span>
          <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm">
            FIND
          </span>
        </div>
        {showSubtitle && (
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 mt-1">
            Search &bull; Discover &bull; Stream
          </span>
        )}
      </div>
    </div>
  );
};
