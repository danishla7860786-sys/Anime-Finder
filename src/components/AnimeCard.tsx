import React, { useState } from 'react';
import { motion } from "motion/react";
import { VerifiedAnimeItem, PlatformWatchStatus } from '../types';
import { getNormalizedWatchLinks, getNormalizedWatchPlatforms, WatchPlatform, getYouTubeTrailerId } from '../utils/watchLinks';
import { toAnimeSlug } from '../utils/slug';
import {
  Film,
  Calendar,
  Layers,
  Tv,
  Star,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Clapperboard,
  Sparkles,
  Info,
  Radio,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Bookmark,
  PlayCircle,
  Play,
  Globe,
  Eye,
} from 'lucide-react';

interface AnimeCardProps {
  anime: VerifiedAnimeItem;
  id: string;
  isFavorited?: boolean;
  isWatched?: boolean;
  onToggleFavorite?: (animeId: string) => void;
  onToggleWatched?: (animeId: string) => void;
  onRefreshPlatformCheck?: (title: string) => Promise<void>;
  onOpenDetail?: (anime: VerifiedAnimeItem) => void;
  onFindSimilar?: (title: string) => void;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
}

export const AnimeCard: React.FC<AnimeCardProps> = ({
  anime,
  id,
  isFavorited = false,
  isWatched = false,
  onToggleFavorite,
  onToggleWatched,
  onRefreshPlatformCheck,
  onOpenDetail,
  onFindSimilar,
  onOpenTrailer,
}) => {
  const [imgError, setImgError] = useState(false);
  const [showAllSeasons, setShowAllSeasons] = useState(false);
  const [showSpecials, setShowSpecials] = useState(false);
  const [refreshingPlatforms, setRefreshingPlatforms] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [fetchedDetails, setFetchedDetails] = useState<{
    seasonsList?: any[];
    moviesList?: any[];
    specialsList?: any[];
  } | null>(null);

  const isFound = anime.verificationStatus === 'SUCCESS';
  const isPartial = anime.verificationStatus === 'PARTIAL_RESULT';

  // 1. Strict null checks for Watch links:
  // Conditionally rendered only if getNormalizedWatchLinks returns a non-empty array
  const normalizedWatchLinks = getNormalizedWatchLinks(anime);
  const showWatchButton =
    anime !== null &&
    anime !== undefined &&
    normalizedWatchLinks !== null &&
    normalizedWatchLinks !== undefined &&
    Array.isArray(normalizedWatchLinks) &&
    normalizedWatchLinks.length > 0;

  // Normalized watch platforms list (always includes AnimeXstream as a configured external provider)
  const watchPlatforms: WatchPlatform[] = getNormalizedWatchPlatforms(anime);

  // 2. Strict checks for Trailer (YouTube ID extraction from object, root property, or verified catalog):
  const trailerYoutubeId = getYouTubeTrailerId(anime);
  const showTrailerButton = Boolean(trailerYoutubeId);

  const handleFetchDetails = async () => {
    if (fetchedDetails || loadingDetails || !anime.mal_id) return;
    setLoadingDetails(true);
    try {
      const res = await fetch(`/api/anime/${anime.mal_id}/details`);
      if (res.ok) {
        const data = await res.json();
        setFetchedDetails(data);
      }
    } catch (e) {
      console.error('Failed to fetch details', e);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleToggleSeasons = () => {
    setShowAllSeasons(!showAllSeasons);
    if (!showAllSeasons) handleFetchDetails();
  };

  const handleToggleSpecials = () => {
    setShowSpecials(!showSpecials);
    if (!showSpecials) handleFetchDetails();
  };

  const currentSeasons = fetchedDetails?.seasonsList || anime.seasonsList || [];
  const currentMovies = fetchedDetails?.moviesList || anime.moviesList || [];
  const currentSpecials = fetchedDetails?.specialsList || anime.specialsList || [];
  const hasSpecials = currentMovies.length > 0 || currentSpecials.length > 0;

  const handleRefreshPlatforms = async () => {
    if (!onRefreshPlatformCheck || refreshingPlatforms) return;
    setRefreshingPlatforms(true);
    try {
      await onRefreshPlatformCheck(anime.title);
    } finally {
      setRefreshingPlatforms(false);
    }
  };

  const getStatusBadge = (status: 'AVAILABLE' | 'NOT_FOUND' | 'COULD_NOT_VERIFY') => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-950/90 text-emerald-300 border border-emerald-500/40">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Available ✅</span>
          </span>
        );
      case 'NOT_FOUND':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-950/90 text-rose-300 border border-rose-500/40">
            <XCircle className="w-3 h-3 text-rose-400" />
            <span>Not Found ❌</span>
          </span>
        );
      case 'COULD_NOT_VERIFY':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-950/90 text-amber-300 border border-amber-500/40">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            <span>Could Not Verify ⚠️</span>
          </span>
        );
    }
  };

  return (
    <div
      id={id}
      className="group relative flex flex-col bg-zinc-900/95 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden shadow-2xl hover:shadow-[0_20px_40px_rgba(99,102,241,0.2)] transition-all duration-300 hover:scale-[1.01]"
    >
      {/* Top Header Card Info */}
      <div className="flex flex-col md:flex-row border-b border-zinc-800/80">
        {/* Real Poster Column */}
        <div className="md:w-60 md:min-w-[240px] h-80 md:h-auto relative bg-zinc-950 overflow-hidden flex-shrink-0 flex items-center justify-center">
          {anime.poster && !imgError ? (
            <img
              src={anime.poster}
              alt={`${anime.title} anime poster - Where to watch and episodes`}
              loading="lazy"
              decoding="async"
              referrerPolicy="origin"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-zinc-950 text-zinc-500">
              <Film className="w-12 h-12 mb-2 opacity-30 text-indigo-400" />
              <span className="text-xs font-semibold text-zinc-400">{anime.title}</span>
              <span className="text-[10px] text-zinc-600 mt-1">Official Cover Image</span>
            </div>
          )}

          {/* Verification Status Pill */}
          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
            {isFound && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-950/95 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-500/50 backdrop-blur-md shadow-md">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>VERIFIED ENTRY ✅</span>
              </span>
            )}
            {isPartial && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-950/95 text-amber-300 px-2.5 py-1 rounded-lg border border-amber-500/50 backdrop-blur-md shadow-md">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>CLOSE MATCH ⚠️</span>
              </span>
            )}
          </div>

          {/* Favorite Toggle Button */}
          {onToggleFavorite && (
            <button
              id={`fav-btn-${anime.id || 'item'}`}
              type="button"
              onClick={() => onToggleFavorite(String(anime.id || anime.title))}
              className="absolute top-3 right-3 p-2 rounded-xl bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-700/80 text-white backdrop-blur-md transition-all active:scale-90 cursor-pointer z-10"
              title={isFavorited ? 'Remove from Saved' : 'Save / Bookmark Anime'}
            >
              <Bookmark
                className={`w-4 h-4 ${
                  isFavorited ? 'fill-amber-400 text-amber-400' : 'text-zinc-400 hover:text-white'
                }`}
              />
            </button>
          )}

          {/* Mark as Watched Toggle Button */}
          {onToggleWatched && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              initial={false}
              animate={{
                backgroundColor: isWatched ? "#059669" : "#18181b", // Emerald-600 : Zinc-900
                borderColor: isWatched ? "#10b981" : "#3f3f46", // Emerald-500 : Zinc-700
              }}
              onClick={() => onToggleWatched(String(anime.id || anime.title))}
              className="absolute top-3 right-16 p-2 rounded-xl border backdrop-blur-md transition-all cursor-pointer z-10 flex items-center justify-center"
              title={isWatched ? 'Mark as Unwatched' : 'Mark as Watched'}
            >
              <Eye
                className={`w-4 h-4 ${
                  isWatched ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              />
            </motion.button>
          )}

          {/* Airing Status */}
          {anime.status && anime.status !== 'Unknown' && (
            <div className="absolute bottom-3 left-3 z-10">
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md backdrop-blur-md border ${
                  anime.status === 'Airing'
                    ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50'
                    : anime.status === 'Finished'
                    ? 'bg-zinc-900/90 text-zinc-300 border-zinc-700/80'
                    : 'bg-indigo-950/90 text-indigo-300 border-indigo-500/50'
                }`}
              >
                <Radio className={`w-3 h-3 ${anime.status === 'Airing' ? 'animate-pulse text-emerald-400' : ''}`} />
                <span>{anime.status === 'Airing' ? 'Currently Airing' : anime.status}</span>
              </span>
            </div>
          )}
        </div>

        {/* Primary Metadata */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
          <div>
            {/* Titles & Scores */}
            <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
              <div>
                <a
                  href={`/anime/${toAnimeSlug(anime.title)}`}
                  onClick={(e) => {
                    if (onOpenDetail) {
                      e.preventDefault();
                      onOpenDetail(anime);
                    }
                  }}
                  className="block group/title"
                >
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight group-hover/title:text-indigo-300 transition-colors">
                    {anime.title}
                  </h3>
                  {anime.japaneseTitle && (
                    <div className="text-xs text-zinc-400 font-medium mt-0.5">{anime.japaneseTitle}</div>
                  )}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenDetail && (
                  <a
                    href={`/anime/${toAnimeSlug(anime.title)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenDetail(anime);
                    }}
                    className="flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white font-medium px-2.5 py-1 rounded-xl text-xs transition-colors cursor-pointer"
                    title="View Full Details & Streaming Availability"
                  >
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Details</span>
                  </a>
                )}
                {/* Quick Trailer Button - strictly rendered only if anime.trailer contains a valid YouTube id */}
                {showTrailerButton && trailerYoutubeId && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenTrailer) {
                        onOpenTrailer(
                          trailerYoutubeId,
                          `https://www.youtube.com/embed/${trailerYoutubeId}`,
                          `${anime.title} Official Trailer`
                        );
                      } else {
                        window.open(`https://www.youtube.com/watch?v=${trailerYoutubeId}`, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    className="flex items-center gap-1 bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-300 hover:text-white font-bold px-2.5 py-1 rounded-xl text-xs transition-colors cursor-pointer"
                    title="Watch Official Trailer"
                  >
                    <Play className="w-3.5 h-3.5 fill-red-400 text-red-400" />
                    <span>🎬 Trailer</span>
                  </button>
                )}
                {/* Quick Watch Button - strictly rendered only if getNormalizedWatchLinks returns a non-empty array */}
                {showWatchButton && normalizedWatchLinks.length > 0 && (
                  <a
                    href={normalizedWatchLinks[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 hover:text-white font-bold px-2.5 py-1 rounded-xl text-xs transition-colors cursor-pointer"
                    title={`Watch on ${normalizedWatchLinks[0].site}`}
                  >
                    <Play className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                    <span>📺 Watch</span>
                  </a>
                )}
                {/* Quick AnimeXstream Button - ALWAYS present as configured external provider */}
                <a
                  href={anime.animexstreamUrl || 'https://animexstream.site/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-indigo-500/50 hover:border-indigo-400 text-indigo-300 hover:text-white font-bold px-2.5 py-1 rounded-xl text-xs transition-colors cursor-pointer shadow-sm active:scale-95"
                  title="Open AnimeXstream (External Site)"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-400" />
                  <span>AnimeXstream ↗</span>
                </a>
                {/* Quick AniMovie Button - ALWAYS present as configured external provider */}
                <a
                  href={anime.animovieUrl || 'https://animovie.ai.studio'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-fuchsia-500/50 hover:border-fuchsia-400 text-fuchsia-300 hover:text-white font-bold px-2.5 py-1 rounded-xl text-xs transition-colors cursor-pointer shadow-sm active:scale-95"
                  title="Open AniMovie (External Site)"
                >
                  <Globe className="w-3.5 h-3.5 text-fuchsia-400" />
                  <span>AniMovie ↗</span>
                </a>
                {anime.rating && (
                  <div className="flex items-center gap-1 bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold px-2.5 py-1 rounded-xl text-xs sm:text-sm">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{anime.rating.toFixed(2)}</span>
                  </div>
                )}
                {anime.year && (
                  <div className="flex items-center gap-1 bg-zinc-800 border border-zinc-700 text-zinc-300 font-medium px-2.5 py-1 rounded-xl text-xs">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{anime.year}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Genres & Why it matches explanation */}
            {anime.genres && anime.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {anime.genres.map((genre, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-medium bg-zinc-800/90 text-zinc-300 px-2.5 py-0.5 rounded-md border border-zinc-700/50"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {anime.reason && (
              <div className="text-xs text-indigo-300/90 bg-indigo-950/40 border border-indigo-500/30 p-2.5 rounded-xl mb-3 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <span>{anime.reason}</span>
              </div>
            )}

            {/* Episode and Formats Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="flex items-center gap-2.5 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/90">
                <Layers className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase">Main TV Seasons</div>
                  <div className="font-extrabold text-white text-xs sm:text-sm">
                    {anime.seasons || anime.episodeBreakdown?.tvSeasons || '1 Season'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/90">
                <Tv className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase">Regular TV Episodes</div>
                  <div className="font-extrabold text-white text-xs sm:text-sm">
                    {anime.episodes || anime.episodeBreakdown?.tvEpisodes || 'TBD'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/90">
                <Globe className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase">Hindi Dubbing</div>
                  <div
                    className={`font-extrabold text-xs sm:text-sm ${
                      anime.hindiDub === 'Verified' ? 'text-emerald-400' : 'text-zinc-300'
                    }`}
                  >
                    {anime.hindiDub === 'Verified' ? '✅ Verified Available' : '❌ Not Available'}
                  </div>
                </div>
              </div>
            </div>

            {/* Synopsis Preview */}
            {anime.synopsis && (
              <p className="text-xs text-zinc-400 line-clamp-2 mt-3 leading-relaxed">
                {anime.synopsis}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          OFFICIAL TRAILER SECTION - strictly conditionally rendered only if anime.trailer contains a valid YouTube id
          ========================================================================= */}
      {showTrailerButton && trailerYoutubeId && (
        <div className="p-5 sm:p-6 bg-zinc-950/70 border-b border-zinc-800/80">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-400">
              <Clapperboard className="w-4 h-4 text-indigo-400" />
              <span>Official Anime Trailer</span>
            </div>
            {onOpenTrailer && (
              <button
                type="button"
                onClick={() =>
                  onOpenTrailer(
                    trailerYoutubeId,
                    `https://www.youtube.com/embed/${trailerYoutubeId}`,
                    `${anime.title} Official Trailer`
                  )
                }
                className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer active:scale-95"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Watch in Modal</span>
              </button>
            )}
          </div>
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-lg">
            <iframe
              src={`https://www.youtube.com/embed/${trailerYoutubeId}`}
              title={`${anime.title} Official Trailer`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* =========================================================================
          WHERE TO WATCH / AVAILABLE PLATFORMS
          Always displays AnimeXstream as a configured external platform option!
          ========================================================================= */}
      <div className="p-5 sm:p-6 bg-zinc-950/70 border-b border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
            <PlayCircle className="w-4 h-4 text-emerald-400" />
            <span>📺 Where to Watch</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-zinc-400">
              Platforms & External Options
            </span>
            {onRefreshPlatformCheck && (
              <button
                type="button"
                onClick={handleRefreshPlatforms}
                disabled={refreshingPlatforms}
                className="flex items-center gap-1 text-[10px] font-semibold text-zinc-400 hover:text-white px-2 py-0.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${refreshingPlatforms ? 'animate-spin text-indigo-400' : ''}`} />
                <span>Check</span>
              </button>
            )}
          </div>
        </div>

        {/* Platform Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* 1. Verified Direct Streaming Links (e.g. Crunchyroll, Netflix) */}
          {showWatchButton &&
            normalizedWatchLinks.map((link, lIdx) => (
              <div
                key={`verified-${lIdx}`}
                className="bg-zinc-900/90 hover:bg-zinc-900 border border-emerald-500/30 hover:border-emerald-500/50 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-sm transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-extrabold text-sm text-white group-hover:text-emerald-300 transition-colors">
                      {link.site}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>✓ Verified link</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Official streaming available on {link.site}.
                  </p>
                </div>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-white" />
                  <span>Watch on {link.site}</span>
                  <ExternalLink className="w-3 h-3 text-white/80" />
                </a>
              </div>
            ))}

          {/* 2. AnimeXstream Card (ALWAYS PRESENT AS CONFIGURED EXTERNAL PROVIDER) */}
          <div className="bg-zinc-900/90 hover:bg-zinc-900 border border-indigo-500/40 hover:border-indigo-500/70 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-md shadow-indigo-950/20 transition-all group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-extrabold text-sm text-white group-hover:text-indigo-300 transition-colors">
                  AnimeXstream
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-700/50">
                  External Site
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                External streaming website option.
              </p>
            </div>
            <a
              href={anime.animexstreamUrl || 'https://animexstream.site/'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-indigo-500/50 text-white font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>Open AnimeXstream ↗</span>
            </a>
          </div>

          {/* 3. AniMovie Card (ALWAYS PRESENT AS CONFIGURED EXTERNAL PROVIDER) */}
          <div className="bg-zinc-900/90 hover:bg-zinc-900 border border-fuchsia-500/40 hover:border-fuchsia-500/70 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-md shadow-fuchsia-950/20 transition-all group">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-extrabold text-sm text-white group-hover:text-fuchsia-300 transition-colors">
                  AniMovie
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-950/80 text-fuchsia-300 border border-fuchsia-700/50">
                  External Site
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                External anime & movie platform option.
              </p>
            </div>
            <a
              href={anime.animovieUrl || 'https://animovie.ai.studio'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-fuchsia-500/50 text-white font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Open AniMovie ↗</span>
            </a>
          </div>

          {/* 3. MovieBox or other platformAvailability items (if available) */}
          {anime.platformAvailability &&
            anime.platformAvailability
              .filter((p) => p.platform.toLowerCase() !== 'animexstream')
              .map((plat, pIdx) => (
                <div
                  key={`plat-${pIdx}`}
                  className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-extrabold text-sm text-white">{plat.platform}</span>
                      {getStatusBadge(plat.status)}
                    </div>
                    {plat.language && (
                      <div className="text-[11px] text-zinc-300 font-medium flex items-center gap-1">
                        <span className="text-zinc-500 font-bold uppercase text-[9px]">Audio:</span>
                        <span className="text-zinc-200">{plat.language}</span>
                      </div>
                    )}
                    {plat.details && (
                      <div className="text-[10px] text-zinc-400 mt-0.5 line-clamp-1">{plat.details}</div>
                    )}
                  </div>

                  {plat.url && plat.url !== '#' && plat.status === 'AVAILABLE' && (
                    <a
                      href={plat.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all active:scale-95"
                    >
                      <span>Watch on {plat.platform}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}

          {/* 4. AniList Details Fallback (if siteUrl is available) */}
          {anime.siteUrl && (
            <div className="bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-3.5 flex flex-col justify-between gap-2.5 shadow-sm transition-all group">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-extrabold text-sm text-white group-hover:text-cyan-300 transition-colors">
                    AniList Details
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">
                    Official Info
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  Verified AniList database entry & relations.
                </p>
              </div>
              <a
                href={anime.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                <span>Open AniList Details ↗</span>
              </a>
            </div>
          )}
        </div>

        {/* Notice when no verified direct streaming link is returned by API */}
        {!showWatchButton && (
          <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-[11px] text-zinc-400 flex items-center gap-2">
            <span className="text-amber-400 font-bold">ℹ️</span>
            <span>No verified direct streaming link is currently available. Use AnimeXstream external site above.</span>
          </div>
        )}
      </div>

      {/* =========================================================================
         ALL SEASONS & STORY ARCS BREAKDOWN
         ========================================================================= */}
      {currentSeasons.length > 0 && (
        <div className="p-5 sm:p-6 border-b border-zinc-800/80 bg-zinc-900/40">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-400">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>All Seasons / Story Arcs ({currentSeasons.length} Verified)</span>
            </div>
            <button
              type="button"
              onClick={handleToggleSeasons}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{showAllSeasons ? 'Collapse Seasons' : 'Expand All Seasons'}</span>
              {showAllSeasons ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className={`space-y-3 ${!showAllSeasons ? 'max-h-72 overflow-hidden relative' : ''}`}>
            {loadingDetails && currentSeasons === anime.seasonsList && (
              <div className="flex items-center justify-center p-4">
                <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
              </div>
            )}
            
            {currentSeasons.map((season: any, sIdx: number) => (
              <div
                key={sIdx}
                className="bg-zinc-950/80 border border-zinc-800/90 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner"
              >
                <div className="flex items-start sm:items-center gap-4 w-full">
                  {season.poster ? (
                    <img src={season.poster} alt={`${season.title || anime.title} season poster`} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-16 h-24 sm:w-12 sm:h-16 object-cover rounded-md border border-zinc-800" />
                  ) : (
                    <div className="w-16 h-24 sm:w-12 sm:h-16 rounded-md bg-indigo-600/10 border border-indigo-500/20 flex flex-col items-center justify-center text-indigo-300 font-extrabold text-xs flex-shrink-0">
                      <span>S{season.seasonNumber}</span>
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <div className="font-extrabold text-white text-xs sm:text-sm">{season.title}</div>
                    <div className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-2 mt-0.5">
                      {season.releaseYear && <span>📅 {season.releaseYear}</span>}
                      <span>🎬 {season.episodes} Episodes</span>
                      {season.status && <span className="text-emerald-400 font-medium">Status: {season.status}</span>}
                    </div>
                    {season.languages && season.languages.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {season.languages.map((lang: string, lIdx: number) => (
                          <span
                            key={lIdx}
                            className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                              lang.includes('Hindi')
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {season.watchUrl && (
                  <a
                    href={season.watchUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs font-bold text-white px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 flex-shrink-0 transition-colors"
                  >
                    <span>Watch</span>
                    <ExternalLink className="w-3 h-3 text-indigo-400" />
                  </a>
                )}
              </div>
            ))}

            {!showAllSeasons && currentSeasons.length > 2 && (
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-zinc-950 to-transparent flex items-end justify-center pb-2">
                <button
                  type="button"
                  onClick={handleToggleSeasons}
                  className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 rounded-full shadow-lg cursor-pointer transition-colors"
                >
                  View All {currentSeasons.length} Seasons
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
         SPECIAL CONTENT: MOVIES & OVAs (Separated from regular TV seasons)
         ========================================================================= */}
      {hasSpecials && (
        <div className="p-5 sm:p-6 bg-zinc-950/40">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-400">
              <Clapperboard className="w-4 h-4 text-indigo-400" />
              <span>
                Movies & Specials
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleSpecials}
              className="text-xs font-bold text-zinc-400 hover:text-zinc-200 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{showSpecials ? 'Hide Specials' : 'Show Movies & Specials'}</span>
              {showSpecials ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showSpecials && (
            <div className="space-y-3">
              {loadingDetails && currentMovies === anime.moviesList && (
                <div className="flex items-center justify-center p-4">
                  <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                </div>
              )}
              {/* Movies list */}
              {currentMovies.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold text-zinc-400 uppercase mb-2">Theatrical Movies</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentMovies.map((m: any, mIdx: number) => (
                      <div
                        key={mIdx}
                        className="p-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-3 shadow-inner"
                      >
                        {m.poster ? (
                          <img src={m.poster} alt={`${m.title} franchise movie poster`} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-12 h-16 object-cover rounded-md border border-zinc-800 flex-shrink-0" />
                        ) : (
                          <div className="w-12 h-16 rounded-md bg-zinc-800/50 flex items-center justify-center text-zinc-500 flex-shrink-0 border border-zinc-700/50">
                            <Film className="w-5 h-5" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="font-bold text-white text-xs line-clamp-1">{m.title}</div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">
                            {m.releaseYear} • {m.runtime || 'Theatrical'}
                          </div>
                        </div>
                        {m.watchUrl && (
                          <a
                            href={m.watchUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-indigo-400 transition-colors"
                            title="Open Link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* OVAs & Specials list */}
              {currentSpecials.length > 0 && (
                <div className="pt-2">
                  <div className="text-[11px] font-bold text-zinc-400 uppercase mb-2">OVAs & Specials</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentSpecials.map((s: any, sIdx: number) => (
                      <div
                        key={sIdx}
                        className="p-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center gap-3 shadow-inner"
                      >
                        {s.poster ? (
                          <img src={s.poster} alt={`${s.title} special OVA poster`} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-10 h-14 object-cover rounded-md border border-zinc-800 flex-shrink-0" />
                        ) : (
                          <div className="w-10 h-14 rounded-md bg-zinc-800/50 flex items-center justify-center text-zinc-500 flex-shrink-0 border border-zinc-700/50">
                            <Film className="w-4 h-4" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="font-bold text-white text-xs line-clamp-1">{s.title}</div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">
                            {s.type} • {s.releaseYear || 'Special'}
                          </div>
                        </div>
                        {s.watchUrl && (
                          <a
                            href={s.watchUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-indigo-400 transition-colors"
                            title="Open Link"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Source Footnote */}
      {anime.sourceLinks && anime.sourceLinks.length > 0 && (
        <div className="px-5 py-3 bg-zinc-950 border-t border-zinc-900 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span className="font-semibold text-zinc-400">Verified Database Records:</span>
          <div className="flex items-center gap-3">
            {anime.sourceLinks.map((src, idx) => (
              <a
                key={idx}
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1 font-medium"
              >
                <span>{src.title}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
