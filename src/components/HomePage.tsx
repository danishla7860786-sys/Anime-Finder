import React, { useState } from 'react';
import {
  Sparkles,
  Flame,
  TrendingUp,
  Calendar,
  Heart,
  ArrowRight,
  Star,
  Tv,
  Bookmark,
  ShieldCheck,
  Compass,
  Zap,
  Filter,
} from 'lucide-react';
import { AutoAnimeGallery, VERIFIED_20_ANIME_GALLERY, GalleryAnimeItem } from './AutoAnimeGallery';
import { AnimeHeroBanner } from './AnimeHeroBanner';
import { SEOContent } from './SEOContent';
import { NewAnimeDashboard } from './NewAnimeDashboard';
import { ComingSoonSection } from './ComingSoonSection';
import { toAnimeSlug } from '../utils/slug';

interface HomePageProps {
  onNavigateNewAnime?: () => void;
  onNavigateUpcomingAnime?: () => void;
  onNavigateHome: () => void;
  onNavigateSearch: () => void;
  onNavigateRecommendations: () => void;
  onNavigateIdentify: () => void;
  onNavigateWatchGuides: () => void;
  onNavigateTracker?: () => void;
  onNavigateChat: () => void; // Added this
  onSearch: (query: string) => void;
  onNavigateAnime: (slug: string) => void;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
  user?: any;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenAccount?: () => void;
}

export const HomePage: React.FC<HomePageProps> = (props) => {
  const [activeSystemTab, setActiveSystemTab] = useState<'all' | 'new_anime' | 'coming_anime'>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  // Groupings from the verified 20 anime collection
  const trendingAnime = VERIFIED_20_ANIME_GALLERY.slice(0, 6);
  const popularAnime = [
    VERIFIED_20_ANIME_GALLERY[3], // Attack on Titan
    VERIFIED_20_ANIME_GALLERY[4], // One Piece
    VERIFIED_20_ANIME_GALLERY[5], // Naruto
    VERIFIED_20_ANIME_GALLERY[9], // Frieren
    VERIFIED_20_ANIME_GALLERY[10], // Death Note
    VERIFIED_20_ANIME_GALLERY[12], // FMAB
  ].filter(Boolean);

  const newAnimeSystemReleases = [
    VERIFIED_20_ANIME_GALLERY[0], // Solo Leveling
    VERIFIED_20_ANIME_GALLERY[1], // Demon Slayer
    VERIFIED_20_ANIME_GALLERY[8], // Blue Lock
    VERIFIED_20_ANIME_GALLERY[6], // Chainsaw Man
    VERIFIED_20_ANIME_GALLERY[9], // Frieren
    VERIFIED_20_ANIME_GALLERY[11], // Spy x Family
  ].filter(Boolean);

  const comingAnimeSystemReleases = [
    VERIFIED_20_ANIME_GALLERY[0], // Solo Leveling S2
    VERIFIED_20_ANIME_GALLERY[2], // Jujutsu Kaisen
    VERIFIED_20_ANIME_GALLERY[6], // Chainsaw Man
    VERIFIED_20_ANIME_GALLERY[8], // Blue Lock
    VERIFIED_20_ANIME_GALLERY[1], // Demon Slayer Infinity Castle
    VERIFIED_20_ANIME_GALLERY[7], // Bleach TYBW
  ].filter(Boolean);

  const upcomingSeasonalAnime = [
    VERIFIED_20_ANIME_GALLERY[0], // Solo Leveling
    VERIFIED_20_ANIME_GALLERY[1], // Demon Slayer
    VERIFIED_20_ANIME_GALLERY[6], // Chainsaw Man
    VERIFIED_20_ANIME_GALLERY[11], // Spy x Family
    VERIFIED_20_ANIME_GALLERY[18], // Vinland Saga
    VERIFIED_20_ANIME_GALLERY[19], // Mob Psycho 100
  ].filter(Boolean);

  const recommendedAnime = [
    VERIFIED_20_ANIME_GALLERY[15], // Steins;Gate
    VERIFIED_20_ANIME_GALLERY[14], // Hunter x Hunter
    VERIFIED_20_ANIME_GALLERY[2], // Jujutsu Kaisen
    VERIFIED_20_ANIME_GALLERY[17], // Tokyo Ghoul
    VERIFIED_20_ANIME_GALLERY[16], // SAO
    VERIFIED_20_ANIME_GALLERY[7], // Bleach
  ].filter(Boolean);

  // Genre filter options
  const genres = ['All', 'Action', 'Fantasy', 'Dark Fantasy', 'Supernatural', 'Adventure', 'Sci-Fi', 'Comedy', 'Psychological'];

  const filteredGallery = selectedGenre === 'All'
    ? VERIFIED_20_ANIME_GALLERY
    : VERIFIED_20_ANIME_GALLERY.filter((a) => a.genres.some((g) => g.toLowerCase().includes(selectedGenre.toLowerCase())));

  const renderPosterCard = (anime: GalleryAnimeItem) => {
    const isFavorited = props.favorites?.includes(anime.slug) || props.favorites?.includes(anime.id);
    const hasImgError = imgErrors[anime.id];

    return (
      <div
        key={anime.id}
        onClick={() => props.onNavigateAnime(anime.slug)}
        className="group relative flex flex-col bg-slate-900/40 border border-slate-800 hover:border-indigo-500/60 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-indigo-900/20 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer backdrop-blur-sm"
      >
        {/* Poster Media Stage */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
          {!hasImgError ? (
            <img
              src={anime.poster}
              alt={`${anime.title} official key artwork`}
              loading="lazy"
              onError={() => handleImageError(anime.id)}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-zinc-950 text-zinc-500">
              <Tv className="w-10 h-10 mb-2 opacity-40 text-indigo-400" />
              <span className="text-xs font-bold text-zinc-300 line-clamp-1">{anime.title}</span>
            </div>
          )}

          {/* Top Gradient Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

          {/* Rating Badge */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-indigo-950/80 backdrop-blur-md px-2 py-1 rounded-lg border border-indigo-400/30 text-[11px] font-extrabold text-indigo-300 shadow-md">
            <Star className="w-3 h-3 fill-indigo-400 text-indigo-400" />
            <span>{anime.rating.toFixed(1)}</span>
          </div>

          {/* Year Badge */}
          <div className="absolute top-2.5 right-2.5 bg-zinc-950/85 backdrop-blur-md px-2 py-0.5 rounded-lg border border-zinc-700/80 text-[10px] font-bold text-zinc-300 shadow-md">
            {anime.year}
          </div>

          {/* Favorite Button */}
          {props.onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                props.onToggleFavorite?.(anime.slug);
              }}
              className="absolute bottom-2.5 right-2.5 p-2 rounded-xl bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-700/80 text-white backdrop-blur-md transition-all active:scale-90 cursor-pointer shadow-md"
              title={isFavorited ? 'Remove bookmark' : 'Bookmark anime'}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  isFavorited ? 'fill-amber-400 text-amber-400' : 'text-zinc-400 group-hover:text-white'
                }`}
              />
            </button>
          )}

          {/* Streaming Badge */}
          <div className="absolute bottom-2.5 left-2.5 max-w-[70%]">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 backdrop-blur-md truncate shadow-sm">
              <ShieldCheck className="w-2.5 h-2.5 flex-shrink-0 text-emerald-400" />
              <span className="truncate">{anime.streamingBadge.split('/')[0]}</span>
            </span>
          </div>
        </div>

        {/* Card Info Content */}
        <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-grow space-y-2">
          <div>
            <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
              {anime.title}
            </h3>
            {anime.englishTitle && anime.englishTitle !== anime.title && (
              <p className="text-[11px] text-zinc-400 font-medium truncate mt-0.5">
                {anime.englishTitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {anime.genres.slice(0, 2).map((g) => (
              <span
                key={g}
                className="text-[10px] font-semibold text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded-md border border-zinc-800"
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full text-slate-100 font-sans selection:bg-indigo-500 selection:text-white bg-[#030614]">

      {/* Large Cinematic Hero Section with New Anime Panoramic Banner & Prominent Search Bar */}
      <AnimeHeroBanner
        onSearch={props.onSearch}
        onNavigateSearch={props.onNavigateSearch}
        onNavigateRecommendations={props.onNavigateRecommendations}
      />
      
      {/* Quick AI Assistant Trigger */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <button
          onClick={props.onNavigateChat}
          className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-400 text-white font-black text-sm shadow-xl transition-all cursor-pointer active:scale-95"
        >
          <Sparkles className="w-5 h-5" />
          <span>Ask Anime Stream AI Assistant</span>
        </button>
      </section>

      {/* Anime Discovery Choices & System Navigation Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8 space-y-4">
        {/* System Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setActiveSystemTab('all')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSystemTab === 'all'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>Discover All Anime</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSystemTab('new_anime')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSystemTab === 'new_anime'
                ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Flame className="w-4 h-4 text-pink-400" />
            <span>🆕 New Anime System (Airing 2025–2026)</span>
            <span className="text-[10px] bg-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded font-black">
              LIVE
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSystemTab('coming_anime')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSystemTab === 'coming_anime'
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-orange-400" />
            <span>📅 Coming Anime System (Upcoming)</span>
            <span className="text-[10px] bg-orange-500/20 text-orange-300 px-1.5 py-0.5 rounded font-black">
              PREVIEWS
            </span>
          </button>
        </div>

        {/* Discovery Prompts Box (visible on All tab) */}
        {activeSystemTab === 'all' && (
          <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 to-slate-900/40 p-6 sm:p-8 shadow-2xl backdrop-blur-md">
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              <span>What Are You Watching Today?</span>
            </h2>
            <p className="text-sm text-slate-300 mt-2 mb-6 max-w-xl">
              Tell me your mood, favorite genre, or just ask for a recommendation. I'll find the perfect anime for you.
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => props.onSearch("Recommend the best anime for me and explain why each is worth watching. Ask about my preferred genre if needed.")}
                className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 text-sm font-semibold text-purple-200 hover:bg-purple-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
              >
                ✨ Best Anime for Me
              </button>

              <button
                type="button"
                onClick={() => props.onSearch("Help me choose an anime by asking which genre and type of story I prefer.")}
                className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
              >
                🎭 Choose by Genre
              </button>

              <button
                type="button"
                onClick={() => props.onSearch("Recommend anime similar to my favourite anime. Ask me which anime I like first.")}
                className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
              >
                🔎 Similar Anime
              </button>

              <button
                type="button"
                onClick={() => props.onSearch("Help me find anime available with Hindi or Urdu dubbing, and explain how to verify official availability.")}
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
              >
                🎧 Hindi / Urdu Dub
              </button>

              <button
                type="button"
                onClick={() => props.onSearch("Show me top popular anime available with English dub and official streaming links.")}
                className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-semibold text-blue-200 hover:bg-blue-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
              >
                🎙️ English Dub & Sub
              </button>

              <button
                type="button"
                onClick={() => setActiveSystemTab('new_anime')}
                className="rounded-xl border border-pink-500/30 bg-pink-500/10 px-4 py-3 text-sm font-semibold text-pink-200 hover:bg-pink-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02] flex items-center gap-1.5"
              >
                <Flame className="w-4 h-4 text-pink-400" />
                <span>🆕 New Anime System</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSystemTab('coming_anime')}
                className="rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm font-semibold text-orange-200 hover:bg-orange-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02] flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4 text-orange-400" />
                <span>📅 Coming Anime System</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* When New Anime System Tab is Active */}
      {activeSystemTab === 'new_anime' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 mb-20 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveSystemTab('all')}
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 transition-colors cursor-pointer"
            >
              <span>← Back to All Anime Discoveries</span>
            </button>
            {props.onNavigateNewAnime && (
              <button
                onClick={props.onNavigateNewAnime}
                className="text-xs font-bold text-pink-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Open Dedicated Full Page (/new-anime)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <NewAnimeDashboard
            userFavorites={props.favorites || []}
            onToggleFavorite={props.onToggleFavorite}
          />
        </section>
      )}

      {/* When Coming Anime System Tab is Active */}
      {activeSystemTab === 'coming_anime' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 mb-20 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveSystemTab('all')}
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 transition-colors cursor-pointer"
            >
              <span>← Back to All Anime Discoveries</span>
            </button>
            {props.onNavigateUpcomingAnime && (
              <button
                onClick={props.onNavigateUpcomingAnime}
                className="text-xs font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Open Dedicated Full Page (/upcoming-anime)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <ComingSoonSection
            userFavorites={props.favorites || []}
            onToggleFavorite={props.onToggleFavorite}
            onSelectAnime={(anime) => props.onNavigateAnime(toAnimeSlug(anime.title))}
            onOpenTrailer={props.onOpenTrailer}
          />
        </section>
      )}

      {/* Cinematic Featured Carousel with Verified 20 Anime Artwork */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 mb-16">
        <AutoAnimeGallery onNavigateAnime={props.onNavigateAnime} />
      </section>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 pb-20">
        {/* Quick Genre Discovery Filter Bar */}
        <section className="bg-zinc-950/60 border border-zinc-800/80 p-4 sm:p-5 rounded-2xl shadow-lg backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Browse by Genre</h2>
            </div>
            <button
              onClick={props.onNavigateSearch}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
            >
              <span>Open Advanced Search Filters</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGenre(g)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                  selectedGenre === g
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </section>

        {/* Filtered Genre Results (when user selects a specific genre) */}
        {selectedGenre !== 'All' && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    {selectedGenre} Anime
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Showing verified anime categorized under {selectedGenre} ({filteredGallery.length} titles)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedGenre('All')}
                className="text-xs font-bold text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                Reset to All
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
              {filteredGallery.map(renderPosterCard)}
            </div>
          </section>
        )}

        {/* New Anime System Highlight Section */}
        <section className="space-y-6 rounded-3xl bg-gradient-to-r from-pink-950/20 via-zinc-950/60 to-purple-950/20 border border-pink-500/20 p-5 sm:p-7 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-pink-500/15 text-pink-400 border border-pink-500/30">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white tracking-tight">New Anime System</h2>
                  <span className="text-[10px] bg-pink-500/25 text-pink-300 border border-pink-500/40 px-2 py-0.5 rounded-full font-black uppercase">
                    2025–2026 Releases
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">Live tracker of newly released episodes, air dates, and dubbing availability</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSystemTab('new_anime')}
                className="text-xs font-bold text-pink-300 hover:text-white px-3.5 py-2 rounded-xl bg-pink-600/20 hover:bg-pink-600/30 border border-pink-500/30 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <span>Browse New Anime System</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
            {newAnimeSystemReleases.map(renderPosterCard)}
          </div>
        </section>

        {/* Coming Anime System Highlight Section */}
        <section className="space-y-6 rounded-3xl bg-gradient-to-r from-orange-950/20 via-zinc-950/60 to-amber-950/20 border border-orange-500/20 p-5 sm:p-7 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-orange-500/15 text-orange-400 border border-orange-500/30">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white tracking-tight">Coming Anime System</h2>
                  <span className="text-[10px] bg-orange-500/25 text-orange-300 border border-orange-500/40 px-2 py-0.5 rounded-full font-black uppercase">
                    Anticipated
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">Highly anticipated future seasons, release countdowns, and trailers</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSystemTab('coming_anime')}
                className="text-xs font-bold text-orange-300 hover:text-white px-3.5 py-2 rounded-xl bg-orange-600/20 hover:bg-orange-600/30 border border-orange-500/30 transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <span>Browse Coming Anime System</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
            {comingAnimeSystemReleases.map(renderPosterCard)}
          </div>
        </section>

        {/* 1. Trending Anime Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Trending Anime</h2>
                <p className="text-xs text-zinc-400">Most searched and popular series right now</p>
              </div>
            </div>
            <button
              onClick={props.onNavigateSearch}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer group"
            >
              <span>Explore All</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
            {trendingAnime.map(renderPosterCard)}
          </div>
        </section>

        {/* 2. Popular All-Time Classics Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Popular All-Time Classics</h2>
                <p className="text-xs text-zinc-400">Critically acclaimed masterworks with community ratings</p>
              </div>
            </div>
            <button
              onClick={props.onNavigateRecommendations}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer group"
            >
              <span>View Recommendations</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
            {popularAnime.map(renderPosterCard)}
          </div>
        </section>

        {/* 3. Upcoming & Seasonal Releases Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Seasonal &amp; High-Profile Hits</h2>
                <p className="text-xs text-zinc-400">Anticipated seasons and breakout hits</p>
              </div>
            </div>
            <button
              onClick={props.onNavigateWatchGuides}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer group"
            >
              <span>Check Streaming Platforms</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
            {upcomingSeasonalAnime.map(renderPosterCard)}
          </div>
        </section>

        {/* 4. Recommended for You Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Recommended for You</h2>
                <p className="text-xs text-zinc-400">Curated stories selected for depth, animation, and pacing</p>
              </div>
            </div>
            <button
              onClick={props.onNavigateIdentify}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 cursor-pointer group"
            >
              <span>Anime Identification Tools</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4 lg:gap-5">
            {recommendedAnime.map(renderPosterCard)}
          </div>
        </section>

        {/* Interactive Feature Highlights Bar */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div
            onClick={props.onNavigateSearch}
            className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 hover:border-cyan-500/40 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
              AI Query &amp; Keyword Match
            </h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Describe plotlines, characters, or mood to find forgotten series or fresh titles matching your tastes.
            </p>
          </div>

          <div
            onClick={props.onNavigateWatchGuides}
            className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 hover:border-indigo-500/40 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
              Verified Legal Broadcasters
            </h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Real-time directory linking directly to Crunchyroll, Netflix, Hulu, and official licensed platforms.
            </p>
          </div>

          <div
            onClick={props.onNavigateIdentify}
            className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 hover:border-purple-500/40 transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
              Screenshot &amp; Scene Recognition
            </h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Upload video snapshots or paste image URLs to pinpoint exact anime titles, episodes, and timestamps.
            </p>
          </div>
        </section>

        {/* SEO Semantic Guide & FAQ Accordion Section */}
        <section className="pt-8">
          <SEOContent />
        </section>
      </main>
    </div>
  );
};
