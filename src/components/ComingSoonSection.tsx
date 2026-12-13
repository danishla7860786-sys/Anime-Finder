import React, { useEffect, useState, useMemo } from 'react';
import { VerifiedAnimeItem } from '../types';
import { toAnimeSlug } from '../utils/slug';
import {
  Calendar,
  Clock,
  Sparkles,
  Flame,
  Search,
  RefreshCw,
  PlayCircle,
  Info,
  Heart,
  Layers,
  Tv,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface ComingSoonSectionProps {
  onSelectAnime: (anime: VerifiedAnimeItem) => void;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
  userFavorites: string[];
  onToggleFavorite?: (animeId: string) => void;
}

export const ComingSoonSection: React.FC<ComingSoonSectionProps> = ({
  onSelectAnime,
  onOpenTrailer,
  userFavorites,
  onToggleFavorite,
}) => {
  const [upcomingList, setUpcomingList] = useState<VerifiedAnimeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');

  const fetchUpcoming = async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/anime/upcoming${force ? '?refresh=true' : ''}`);
      if (!res.ok) throw new Error('Failed to load upcoming anime releases');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setUpcomingList(data.data);
      } else {
        throw new Error('Invalid upcoming anime response format');
      }
    } catch (err: any) {
      console.error('[Coming Soon] Error fetching upcoming releases:', err);
      setError('Could not load upcoming anime releases at this time.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUpcoming(false);
  }, []);

  // Collect all unique genres
  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    upcomingList.forEach((item) => {
      item.genres?.forEach((g) => set.add(g));
    });
    return ['All', ...Array.from(set).sort()];
  }, [upcomingList]);

  // Filtered list based on search and genre
  const filteredList = useMemo(() => {
    return upcomingList.filter((item) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.englishTitle && item.englishTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.synopsis && item.synopsis.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesGenre =
        selectedGenre === 'All' ||
        (item.genres && item.genres.includes(selectedGenre));

      return matchesSearch && matchesGenre;
    });
  }, [upcomingList, searchQuery, selectedGenre]);

  return (
    <div className="w-full space-y-6 animate-fade-in text-left">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950/70 via-zinc-900 to-purple-950/60 border border-indigo-500/30 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/60 border border-indigo-400/40 text-[11px] font-black text-indigo-300 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>AniList Anticipated Schedule</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight flex flex-wrap items-center gap-3">
              <span>Coming Soon</span>
              <span className="text-xs sm:text-sm font-semibold px-3 py-1 rounded-full bg-indigo-950/80 text-cyan-300 border border-indigo-500/40 shadow-inner">
                {upcomingList.length} Upcoming Releases
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Discover the most anticipated upcoming anime releases verified directly from AniList.
              Preview official release dates, official trailers, storylines, and where they will premiere.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchUpcoming(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 text-white text-xs font-bold border border-zinc-700 transition-all cursor-pointer disabled:opacity-50 active:scale-95 shadow-md"
              title="Refresh AniList upcoming schedule"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
              <span>{refreshing ? 'Syncing AniList...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-6 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter upcoming anime..."
              className="w-full bg-zinc-950/80 border border-zinc-700/80 text-white placeholder-zinc-500 text-xs rounded-xl pl-9 pr-3.5 py-2 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="w-full sm:w-auto flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-[11px] font-bold text-zinc-400 whitespace-nowrap">Genre:</span>
            <div className="flex items-center gap-1.5 flex-nowrap">
              {availableGenres.slice(0, 8).map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    selectedGenre === genre
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-zinc-800/70 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 space-y-3 animate-pulse"
            >
              <div className="aspect-[16/10] bg-zinc-800/80 rounded-xl" />
              <div className="h-4 bg-zinc-800 rounded w-3/4" />
              <div className="h-3 bg-zinc-800/60 rounded w-1/2" />
              <div className="h-10 bg-zinc-800/40 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-rose-950/40 border border-rose-500/30 rounded-2xl p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => fetchUpcoming(true)}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredList.length === 0 && (
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-10 text-center space-y-3">
          <Calendar className="w-8 h-8 text-indigo-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Upcoming Anime Found</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            No upcoming releases match your current search criteria. Try clearing the filter or search term.
          </p>
        </div>
      )}

      {/* Grid of Upcoming Releases */}
      {!loading && !error && filteredList.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredList.map((anime) => {
            const isFav = userFavorites.includes(String(anime.id || anime.title));
            const trailerId = anime.trailerYoutubeId || anime.trailer?.id;

            return (
              <div
                key={anime.id || anime.title}
                className="group relative bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800/80 hover:border-indigo-500/50 rounded-2xl overflow-hidden shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Poster / Backdrop Header */}
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-950">
                  <img
                    src={anime.bannerImage || anime.poster || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600'}
                    alt={`${anime.title} anime poster - Where to watch and episodes`}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

                  {/* Release Badge */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-950/90 border border-indigo-400/50 text-indigo-300 backdrop-blur-md shadow-md">
                      <Clock className="w-3 h-3 text-indigo-400" />
                      <span>{anime.season || anime.releaseDate || 'Upcoming'}</span>
                    </span>
                  </div>

                  {/* Favorite Button */}
                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(String(anime.id || anime.title));
                      }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
                        isFav
                          ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                          : 'bg-zinc-950/70 text-zinc-300 hover:text-white hover:bg-zinc-900'
                      }`}
                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
                    </button>
                  )}

                  {/* Format & Airing Details Pill */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-zinc-300">
                    <span className="font-extrabold text-cyan-300 flex items-center gap-1 bg-zinc-950/80 px-2 py-0.5 rounded-md border border-zinc-800">
                      <Tv className="w-3 h-3 text-cyan-400" />
                      {anime.episodes || 'TV Series'}
                    </span>
                    {anime.rating && anime.rating > 0 ? (
                      <span className="font-extrabold text-amber-300 flex items-center gap-1 bg-zinc-950/80 px-2 py-0.5 rounded-md border border-zinc-800">
                        <Flame className="w-3 h-3 text-amber-400" />
                        {anime.rating}/10
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <a
                      href={`/anime/${toAnimeSlug(anime.title)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectAnime(anime);
                      }}
                      className="block group/link"
                      title={anime.title}
                    >
                      <h3 className="font-black text-sm sm:text-base text-white group-hover/link:text-indigo-300 transition-colors line-clamp-1 cursor-pointer">
                        {anime.title}
                      </h3>
                    </a>
                    {anime.japaneseTitle && (
                      <p className="text-[11px] text-zinc-500 truncate mt-0.5 font-medium">
                        {anime.japaneseTitle}
                      </p>
                    )}

                    {/* Genres */}
                    {anime.genres && anime.genres.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {anime.genres.slice(0, 3).map((g, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-300 border border-zinc-700/50"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Synopsis Preview */}
                    {anime.synopsis && (
                      <p className="text-xs text-zinc-400 line-clamp-2 mt-2 leading-relaxed">
                        {anime.synopsis}
                      </p>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="pt-3 border-t border-zinc-800/80 flex items-center gap-2">
                    {trailerId && onOpenTrailer ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenTrailer(
                            trailerId,
                            `https://www.youtube.com/embed/${trailerId}`,
                            `${anime.title} Official Trailer`
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-red-600/20 transition-all active:scale-95 cursor-pointer"
                      >
                        <PlayCircle className="w-3.5 h-3.5 fill-white text-white" />
                        <span>Trailer</span>
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onSelectAnime(anime)}
                      className={`${
                        trailerId && onOpenTrailer ? 'flex-1' : 'w-full'
                      } inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 hover:text-white border border-zinc-700 text-zinc-200 font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-sm`}
                    >
                      <Info className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Details</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
