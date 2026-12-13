import React, { useState, useEffect } from 'react';
import { NewAnimeItem } from '../types';
import {
  Calendar,
  Clock,
  ExternalLink,
  Flame,
  Languages,
  Layers,
  RefreshCw,
  Search,
  Star,
  Tv,
  X,
  PlayCircle,
  HelpCircle,
  Sparkles,
  ChevronRight,
  Info,
  Play,
  Film,
} from 'lucide-react';
import { getYouTubeTrailerId } from '../utils/watchLinks';
import { TrailerModal } from './TrailerModal';

interface NewAnimeDashboardProps {
  userFavorites: string[];
  onToggleFavorite?: (animeId: string) => void;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
}

type TimeFilter = 'today' | 'week' | 'month' | '3months' | '2026';

export const NewAnimeDashboard: React.FC<NewAnimeDashboardProps> = ({
  userFavorites,
  onToggleFavorite,
  onOpenTrailer,
}) => {
  const [allAnime, setAllAnime] = useState<NewAnimeItem[]>([]);
  const [filteredAnime, setFilteredAnime] = useState<NewAnimeItem[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('week');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('');
  
  // Selected anime for details modal
  const [selectedAnime, setSelectedAnime] = useState<NewAnimeItem | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  // Active Trailer Modal state
  const [activeTrailer, setActiveTrailer] = useState<{
    isOpen: boolean;
    videoId?: string | null;
    embedUrl?: string | null;
    title?: string;
  }>({ isOpen: false });

  const handlePlayTrailer = (anime: NewAnimeItem) => {
    const ytid = getYouTubeTrailerId(anime as any);
    const trailerTitle = `${anime.title} Official Trailer`;
    const embedUrl = ytid ? `https://www.youtube.com/embed/${ytid}?autoplay=1` : (anime.trailerEmbedUrl || null);

    if (onOpenTrailer) {
      onOpenTrailer(ytid, embedUrl, trailerTitle);
    } else {
      setActiveTrailer({
        isOpen: true,
        videoId: ytid,
        embedUrl,
        title: trailerTitle,
      });
    }
  };

  // Fetch New Anime releases on mount
  useEffect(() => {
    fetchNewAnime(false);
  }, []);

  // Filter anime whenever timeFilter or allAnime changes
  useEffect(() => {
    if (allAnime.length === 0) return;

    // Simulated local date: August 16, 2026
    const simBaseDate = new Date('2026-08-16T10:00:00-07:00');
    
    const filtered = allAnime.filter((item) => {
      const itemDate = new Date(item.releaseDate);
      const diffTime = simBaseDate.getTime() - itemDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (timeFilter === 'today') {
        return diffDays === 0;
      } else if (timeFilter === 'week') {
        return diffDays <= 7;
      } else if (timeFilter === 'month') {
        return diffDays <= 30;
      } else if (timeFilter === '3months') {
        return diffDays <= 90;
      } else if (timeFilter === '2026') {
        return itemDate.getFullYear() === 2026 && itemDate <= simBaseDate;
      }
      return true;
    });

    // Sort by release date descending (newest release first)
    const sorted = [...filtered].sort((a, b) => {
      return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
    });

    setFilteredAnime(sorted);
  }, [timeFilter, allAnime]);

  // Fetch from the server API
  const fetchNewAnime = async (forceRefresh: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const url = `/api/anime/new${forceRefresh ? '?refresh=true' : ''}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error('Failed to load recently released anime.');
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setAllAnime(data.data);
        const timeStr = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setLastUpdatedTime(timeStr);
      } else {
        throw new Error('Invalid response structure from backend.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while synchronizing releases.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch AI summary from server when modal opens
  const fetchAiSummary = async (anime: NewAnimeItem) => {
    setSummaryLoading(true);
    setAiSummary(null);
    try {
      const res = await fetch('/api/anime/new-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: anime.title,
          synopsis: anime.synopsis,
          genres: anime.genres,
          rating: anime.rating,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiSummary(data.summary);
      } else {
        setAiSummary(anime.synopsis);
      }
    } catch (err) {
      setAiSummary(anime.synopsis); // fallback directly to original synopsis on error
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleOpenDetails = (anime: NewAnimeItem) => {
    setSelectedAnime(anime);
    fetchAiSummary(anime);
  };

  const handleCloseDetails = () => {
    setSelectedAnime(null);
    setAiSummary(null);
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 px-2" id="new-anime-dashboard-container">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-zinc-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
            <span className="text-[11px] font-extrabold uppercase text-indigo-400 tracking-wider">
              Real-time Discovery
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            NEW ANIME RELEASES
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Live discovery of verified seasonal releases and airing episodes for the current 2026 timeline. Synchronized with official databases.
          </p>
        </div>

        {/* Sync Controls */}
        <div className="flex flex-col items-start sm:items-end gap-1.5 flex-shrink-0">
          <button
            onClick={() => fetchNewAnime(true)}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/10 active:scale-95"
            id="refresh-new-anime-btn"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh New Anime</span>
          </button>
          {lastUpdatedTime && (
            <span className="text-[10px] text-zinc-500 font-medium tracking-wide">
              Synced at {lastUpdatedTime}
            </span>
          )}
        </div>
      </div>

      {/* Time Filters */}
      <div className="flex flex-wrap items-center bg-zinc-900/40 p-1.5 rounded-xl border border-zinc-800/60 mb-6 gap-1" id="time-filter-container">
        {[
          { key: 'today', label: 'Today' },
          { key: 'week', label: 'This Week' },
          { key: 'month', label: 'This Month' },
          { key: '3months', label: 'Last 3 Months' },
          { key: '2026', label: '2026 Releases' },
        ].map((filter) => (
          <button
            key={filter.key}
            onClick={() => setTimeFilter(filter.key as TimeFilter)}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              timeFilter === filter.key
                ? 'bg-zinc-800 text-white border border-zinc-700/80 shadow'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Loading & Errors */}
      {loading && allAnime.length === 0 && (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-zinc-400 font-bold tracking-wider uppercase animate-pulse">
            Discovering new releases...
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3 mb-6">
          <Info className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <div className="flex-1 text-left">
            <h4 className="font-bold text-rose-200">Synchronization Error</h4>
            <p className="mt-0.5 leading-relaxed">{error}</p>
          </div>
          <button
            onClick={() => fetchNewAnime(false)}
            className="px-3 py-1.5 bg-rose-900/40 hover:bg-rose-900/60 rounded-lg text-[11px] font-bold border border-rose-500/20"
          >
            Retry
          </button>
        </div>
      )}

      {/* Cards Grid */}
      {!loading && filteredAnime.length === 0 && (
        <div className="py-16 px-4 bg-zinc-900/20 border border-zinc-800/80 rounded-2xl text-center flex flex-col items-center justify-center max-w-xl mx-auto" id="no-anime-found-view">
          <Calendar className="w-10 h-10 text-zinc-600 mb-3" />
          <h3 className="text-sm font-bold text-zinc-300">No new anime found for this period.</h3>
          <p className="text-xs text-zinc-500 mt-1.5 max-w-sm leading-relaxed">
            There are currently no official seasonal releases registered under this specific filter. Try looking for "This Month" or "2026 Releases" to view the broader catalog.
          </p>
        </div>
      )}

      {filteredAnime.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="new-anime-cards-grid">
          {filteredAnime.map((anime) => (
            <div
              key={anime.id}
              className="group relative flex flex-col bg-zinc-950 border border-zinc-900 hover:border-zinc-800/80 rounded-xl overflow-hidden shadow-md transition-all duration-300"
            >
              {/* Image & Airing Tag */}
              <div className="relative aspect-[3/4.2] w-full bg-zinc-900 overflow-hidden">
                {anime.poster ? (
                  <img
                    src={anime.poster}
                    alt={`${anime.title} anime cover poster`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 p-4">
                    <Tv className="w-8 h-8 mb-2 stroke-[1.5]" />
                    <span className="text-[10px] font-semibold">Poster Not Available</span>
                  </div>
                )}

                {/* Status Badges Overlay */}
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
                  {anime.isAiring ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-300 bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-1 rounded-full shadow backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                      <span>Airing</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[10px] font-black uppercase text-zinc-300 bg-zinc-900/95 border border-zinc-700/40 px-2.5 py-1 rounded-full shadow backdrop-blur-sm">
                      <span>Finished</span>
                    </span>
                  )}
                </div>

                {/* Rating Badge Overlay */}
                {anime.rating && (
                  <div className="absolute top-2.5 right-2.5 bg-black/85 border border-amber-500/40 text-amber-400 text-[11px] font-extrabold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-md backdrop-blur-sm">
                    <Star className="w-3 h-3 fill-amber-500 stroke-amber-500" />
                    <span>{Number(anime.rating).toFixed(1)}</span>
                  </div>
                )}

                {/* Hover overlay details summary */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
                  <p className="text-[11px] text-zinc-300 line-clamp-3 leading-relaxed">
                    {anime.synopsis}
                  </p>
                </div>
              </div>

              {/* Content Panel */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  {/* Genres */}
                  <div className="flex flex-wrap gap-1 mb-2.5">
                    {anime.genres.slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="text-[9px] font-bold text-zinc-400 bg-zinc-900 border border-zinc-800/80 px-2 py-0.5 rounded-md"
                      >
                        {g}
                      </span>
                    ))}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-indigo-400 transition-colors">
                    {anime.title}
                  </h3>

                  {/* Airing stats if currently broadcasting */}
                  {anime.isAiring ? (
                    <div className="mt-2.5 p-2 bg-emerald-950/15 border border-emerald-500/10 rounded-lg text-[11px] space-y-0.5 text-left">
                      <div className="flex justify-between">
                        <span className="text-zinc-500 font-medium">Broadcast Progress:</span>
                        <strong className="text-emerald-400 font-semibold font-mono">
                          Ep {anime.currentEpisodes} / {anime.episodes}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500 font-medium">Latest Episode:</span>
                        <span className="text-zinc-300 font-medium">Episode {anime.latestEpisode}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 p-2 bg-zinc-900/30 border border-zinc-800/60 rounded-lg text-[11px] flex justify-between items-center text-left">
                      <span className="text-zinc-500 font-medium">Total Duration:</span>
                      <strong className="text-zinc-300 font-semibold">
                        {anime.episodes} Episodes
                      </strong>
                    </div>
                  )}

                  {/* Release Info metadata */}
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-zinc-900 text-[11px] text-left">
                    <div>
                      <span className="block text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Release Date</span>
                      <span className="text-zinc-300 font-medium">{anime.formattedReleaseDate}</span>
                    </div>
                    <div>
                      <span className="block text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Language Support</span>
                      <span className="text-zinc-300 font-medium">Hindi + Eng Sub</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons: Trailer + View Details */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => handlePlayTrailer(anime)}
                    className="py-2 px-3 text-xs font-bold bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm hover:shadow-pink-600/30 active:scale-95"
                    title={`Watch ${anime.title} official trailer`}
                  >
                    <Play className="w-3.5 h-3.5 fill-white text-white" />
                    <span>Trailer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenDetails(anime)}
                    className="py-2 px-3 text-xs font-bold bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <span>Details</span>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Dialog Modal */}
      {selectedAnime && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-8 animate-fade-in">
            {/* Top accent border */}
            <div className="h-1 bg-gradient-to-r from-indigo-500 to-indigo-600" />

            {/* Close Button */}
            <button
              onClick={handleCloseDetails}
              className="absolute top-4 right-4 z-10 p-1.5 text-zinc-400 hover:text-white rounded-lg bg-zinc-900 border border-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-5 sm:p-7">
              {/* Grid content */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {/* Poster panel */}
                <div className="md:col-span-2">
                  <div className="aspect-[3/4.2] w-full rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow">
                    {selectedAnime.poster ? (
                      <img
                        src={selectedAnime.poster}
                        alt={`${selectedAnime.title} anime details poster`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600">
                        <Tv className="w-10 h-10 mb-2" />
                        <span className="text-xs">No Poster</span>
                      </div>
                    )}
                  </div>

                  {/* Quick Airing Stats under poster */}
                  {selectedAnime.isAiring && (
                    <div className="mt-4 p-3 bg-emerald-950/20 border border-emerald-500/10 rounded-xl text-left">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        🟢 Airing Status
                      </span>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Current Episodes:</span>
                          <span className="text-zinc-300 font-semibold font-mono">{selectedAnime.currentEpisodes}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Latest Episode:</span>
                          <span className="text-zinc-300 font-semibold font-mono">Episode {selectedAnime.latestEpisode}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Last Synced:</span>
                          <span className="text-zinc-400">{selectedAnime.lastUpdated}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Details Content panel */}
                <div className="md:col-span-3 text-left flex flex-col justify-between">
                  <div>
                    {/* Genres */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {selectedAnime.genres.map((g) => (
                        <span
                          key={g}
                          className="text-[10px] font-bold text-indigo-300 bg-indigo-950/30 border border-indigo-500/20 px-2.5 py-0.5 rounded-full"
                        >
                          {g}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                      {selectedAnime.title}
                    </h2>
                    {selectedAnime.japaneseTitle && (
                      <p className="text-xs text-zinc-500 font-medium mt-1">
                        {selectedAnime.japaneseTitle}
                      </p>
                    )}

                    {/* Meta horizontal row */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3.5 text-xs text-zinc-400 border-y border-zinc-900 py-2.5">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                        <strong className="text-white">{selectedAnime.rating} Score</strong>
                      </span>
                      <span>•</span>
                      <span>{selectedAnime.episodes} Episodes</span>
                      <span>•</span>
                      <span>{selectedAnime.seasons}</span>
                    </div>

                    {/* ✨ Gemini Summarized Preview */}
                    <div className="mt-5 p-3.5 bg-indigo-950/15 border border-indigo-500/15 rounded-xl">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-indigo-400 tracking-wider mb-2">
                        <Sparkles className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
                        <span>AI Summarized Preview</span>
                      </div>
                      
                      {summaryLoading ? (
                        <div className="space-y-2 py-1 animate-pulse">
                          <div className="h-3.5 bg-zinc-900 rounded-md w-full" />
                          <div className="h-3.5 bg-zinc-900 rounded-md w-[85%]" />
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-300 leading-relaxed font-normal">
                          {aiSummary || selectedAnime.synopsis}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bottom details lists */}
                  <div className="mt-5 space-y-4">
                    {/* Streaming Sites */}
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                        Streaming Availability
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {selectedAnime.streamingAvailability.map((site) => (
                          <a
                            key={site.platform}
                            href={site.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-300 hover:text-white rounded-lg transition-colors cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{site.platform}</span>
                            <ExternalLink className="w-2.5 h-2.5 text-zinc-500" />
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Verified MAL Link */}
                    <div className="pt-3 border-t border-zinc-900">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                        Verified Sources
                      </span>
                      {selectedAnime.verifiedLinks.map((link) => (
                        <a
                          key={link.title}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline font-semibold"
                        >
                          <span>{link.title}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trailer Modal */}
      <TrailerModal
        isOpen={activeTrailer.isOpen}
        videoId={activeTrailer.videoId}
        embedUrl={activeTrailer.embedUrl}
        title={activeTrailer.title}
        onClose={() => setActiveTrailer({ isOpen: false })}
      />
    </div>
  );
};
