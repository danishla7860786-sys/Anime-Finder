import React, { useState, useEffect, useCallback } from 'react';
import { Search, Sparkles, Flame, Tv, ShieldCheck, Zap, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

export const WALLPAPER_15_LIST = [
  { id: 'naruto', poster: 'https://cdn.myanimelist.net/images/anime/13/17405l.jpg' },
  { id: 'one-piece', poster: 'https://cdn.myanimelist.net/images/anime/6/73245l.jpg' },
  { id: 'solo-leveling', poster: 'https://cdn.myanimelist.net/images/anime/1105/141872l.jpg' },
  { id: 'attack-on-titan', poster: 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg' },
  { id: 'demon-slayer', poster: 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg' },
  { id: 'jujutsu-kaisen', poster: 'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg' },
  { id: 'bleach', poster: 'https://cdn.myanimelist.net/images/anime/3/40451l.jpg' },
  { id: 'dragon-ball', poster: 'https://cdn.myanimelist.net/images/anime/1887/92111l.jpg' },
  { id: 'one-punch-man', poster: 'https://cdn.myanimelist.net/images/anime/8/80356l.jpg' },
  { id: 'my-hero-academia', poster: 'https://cdn.myanimelist.net/images/anime/10/78745l.jpg' },
  { id: 'chainsaw-man', poster: 'https://cdn.myanimelist.net/images/anime/1806/126216l.jpg' },
  { id: 'spy-family', poster: 'https://cdn.myanimelist.net/images/anime/1441/122795l.jpg' },
  { id: 'blue-lock', poster: 'https://cdn.myanimelist.net/images/anime/1258/126929l.jpg' },
  { id: 'death-note', poster: 'https://cdn.myanimelist.net/images/anime/9/9453l.jpg' },
  { id: 'your-name', poster: 'https://cdn.myanimelist.net/images/anime/5/87048l.jpg' },
];

interface AnimeHeroBannerProps {
  onSearch: (query: string) => void;
  onNavigateSearch: () => void;
  onNavigateRecommendations?: () => void;
}

export const AnimeHeroBanner: React.FC<AnimeHeroBannerProps> = ({
  onSearch,
  onNavigateSearch,
  onNavigateRecommendations,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const totalWallpapers = WALLPAPER_15_LIST.length;

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalWallpapers);
  }, [totalWallpapers]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalWallpapers) % totalWallpapers);
  }, [totalWallpapers]);

  // Auto slideshow every 5 seconds with smooth fade transition
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, handleNext]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput.trim());
    }
  };

  const handleTagClick = (tag: string) => {
    setSearchInput(tag);
    onSearch(tag);
  };

  const popularTags = [
    'Solo Leveling',
    'Demon Slayer',
    'Jujutsu Kaisen',
    'Attack on Titan',
    'Naruto',
    'One Piece',
    'Chainsaw Man',
  ];

  return (
    <div
      className="relative w-full overflow-hidden bg-[#060813] text-zinc-100 border-b border-indigo-950/40 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 15 Clean Anime Wallpapers Slideshow Stage - NO text/names over images */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {WALLPAPER_15_LIST.map((wp, idx) => {
          const isActive = idx === currentIndex;
          const hasError = imageErrors[wp.id];
          return (
            <div
              key={wp.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0 pointer-events-none'
              }`}
            >
              {!hasError ? (
                <img
                  src={wp.poster}
                  alt=""
                  onError={() => setImageErrors((prev) => ({ ...prev, [wp.id]: true }))}
                  className="w-full h-full object-cover object-center filter brightness-80 contrast-105"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              ) : (
                <div className="w-full h-full bg-slate-950 flex items-center justify-center text-zinc-600">
                  <Tv className="w-16 h-16 opacity-30" />
                </div>
              )}
            </div>
          );
        })}

        {/* Multi-layered Cinematic Dark Vignette Overlay for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060813]/95 via-[#060813]/70 to-[#060813] z-20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#060813]/80 to-[#060813] z-20" />

        {/* Ambient Neon Purple & Electric Blue Accents */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[750px] h-[350px] bg-purple-600/15 blur-[140px] rounded-full pointer-events-none z-20" />
        <div className="absolute top-1/2 -left-20 w-[450px] h-[300px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none z-20" />
        <div className="absolute top-1/2 -right-20 w-[450px] h-[300px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none z-20" />
      </div>

      {/* Slideshow Previous / Next Buttons */}
      <div className="absolute inset-y-0 left-2 sm:left-4 z-30 flex items-center pointer-events-auto">
        <button
          type="button"
          onClick={handlePrev}
          className="p-2 sm:p-3 rounded-full bg-slate-950/70 hover:bg-indigo-600/80 text-white border border-zinc-700/80 backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95 cursor-pointer"
          title="Previous Wallpaper"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      <div className="absolute inset-y-0 right-2 sm:right-4 z-30 flex items-center pointer-events-auto">
        <button
          type="button"
          onClick={handleNext}
          className="p-2 sm:p-3 rounded-full bg-slate-950/70 hover:bg-indigo-600/80 text-white border border-zinc-700/80 backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95 cursor-pointer"
          title="Next Wallpaper"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Foreground Hero Content Container */}
      <div className="relative z-30 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 flex flex-col items-center text-center">
        {/* Top Category Kicker */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-purple-500/40 text-purple-300 text-xs font-bold backdrop-blur-md shadow-lg shadow-purple-950/50 mb-6">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>Next-Generation Anime AI Assistant &amp; Discovery Directory</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.1] max-w-4xl drop-shadow-2xl">
          Discover Your Next <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400">
            Favorite Anime
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl font-normal leading-relaxed drop-shadow">
          Ask our AI assistant anything in natural language, track episodes, compare legal streaming broadcasters (Crunchyroll, Netflix, Hulu), and uncover deep recommendations.
        </p>

        {/* Prominent Working Anime Search Bar */}
        <div className="w-full max-w-2xl mt-8">
          <form
            onSubmit={handleSubmit}
            className={`relative flex items-center rounded-2xl bg-slate-950/90 backdrop-blur-2xl border transition-all duration-300 shadow-2xl p-1.5 ${
              isFocused
                ? 'border-indigo-400 ring-4 ring-indigo-500/20 shadow-indigo-500/20'
                : 'border-zinc-700/80 hover:border-zinc-600'
            }`}
          >
            <div className="pl-4 pr-2 text-cyan-400">
              <Search className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>

            <input
              id="hero-anime-search-input"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Ask AI or search anime title (e.g. 'Recommend anime like Solo Leveling')..."
              className="w-full py-3 sm:py-3.5 px-2 bg-transparent text-white text-sm sm:text-base placeholder-zinc-400 focus:outline-none"
            />

            <button
              id="hero-search-submit-btn"
              type="submit"
              className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex-shrink-0 active:scale-95"
            >
              Ask AI
            </button>
          </form>

          {/* Quick Popular Searches Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Popular:
            </span>
            {popularTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(tag)}
                className="text-xs font-medium px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-zinc-300 hover:text-white border border-zinc-800 hover:border-indigo-500/50 transition-all cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Subtle Slide Indicator Dots - NO anime names over wallpapers */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {WALLPAPER_15_LIST.map((wp, idx) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  currentIndex === idx
                    ? 'w-8 bg-gradient-to-r from-cyan-400 to-purple-500 shadow-md shadow-cyan-500/50'
                    : 'w-2 bg-zinc-700/80 hover:bg-zinc-500'
                }`}
                title={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-10 w-full max-w-3xl pt-6 border-t border-zinc-800/60 text-left">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/60 border border-zinc-800/60 backdrop-blur-md">
            <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400">
              <Tv className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">15 Clean Wallpapers</div>
              <div className="text-[10px] text-zinc-400">Smooth 5s Fades</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/60 border border-zinc-800/60 backdrop-blur-md">
            <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Official Streaming</div>
              <div className="text-[10px] text-zinc-400">No Broken Links</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/60 border border-zinc-800/60 backdrop-blur-md">
            <div className="p-1.5 rounded-lg bg-purple-500/15 text-purple-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">ChatGPT-like AI</div>
              <div className="text-[10px] text-zinc-400">Natural Conversations</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/60 border border-zinc-800/60 backdrop-blur-md">
            <div className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Live Status</div>
              <div className="text-[10px] text-zinc-400">Airing &amp; Upcoming</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
