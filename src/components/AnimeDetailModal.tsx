import React, { useEffect, useState } from 'react';
import { VerifiedAnimeItem, WatchPlatform } from '../types';
import { getNormalizedWatchLinks, getNormalizedWatchPlatforms } from '../utils/watchLinks';
import { toAnimeSlug } from '../utils/slug';
import {
  X,
  Star,
  Calendar,
  Tv,
  Layers,
  Sparkles,
  ExternalLink,
  Search,
  CheckCircle2,
  Bookmark,
  Users,
  Film,
  Radio,
  Play,
  Globe
} from 'lucide-react';

interface AnimeDetailModalProps {
  anime: VerifiedAnimeItem | null;
  isOpen: boolean;
  onClose: () => void;
  onFindSimilar: (title: string) => void;
  isFavorited?: boolean;
  onToggleFavorite?: (animeId: string) => void;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
}

export const AnimeDetailModal: React.FC<AnimeDetailModalProps> = ({
  anime,
  isOpen,
  onClose,
  onFindSimilar,
  isFavorited = false,
  onToggleFavorite,
  onOpenTrailer,
}) => {
  const [detailData, setDetailData] = useState<{
    characters?: { name: string; role: string; image?: string }[];
    bannerImage?: string | null;
    seasonsList?: any[];
    moviesList?: any[];
    specialsList?: any[];
    synopsis?: string;
    watchPlatforms?: WatchPlatform[];
    watchLinks?: { site: string; url: string; type?: string; verified?: boolean }[];
    trailer?: { id: string; site?: string | null; thumbnail?: string | null } | null;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !anime) {
      setDetailData(null);
      return;
    }

    // Lock body scroll
    document.body.style.overflow = 'hidden';

    // Fetch rich details from API if we have an ID or mal_id
    const animeId = anime.mal_id || (typeof anime.id === 'string' && anime.id.replace(/\D/g, '')) || null;
    if (animeId) {
      setLoading(true);
      fetch(`/api/anime/${animeId}/details`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setDetailData(data);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, anime]);

  if (!isOpen || !anime) return null;

  const banner = detailData?.bannerImage || anime.bannerImage || anime.poster;
  const synopsis = detailData?.synopsis || anime.synopsis || 'No synopsis available for this title.';
  const characters = detailData?.characters || anime.characters || [];
  const seasons = detailData?.seasonsList || anime.seasonsList || [];
  const movies = detailData?.moviesList || anime.moviesList || [];

  // =========================================================================
  // 1. STRICT NULL CHECKS FOR WATCH LINKS:
  // Conditionally rendered only if getNormalizedWatchLinks returns a non-empty array
  // =========================================================================
  const rawWatchLinks =
    anime !== null && anime !== undefined
      ? getNormalizedWatchLinks(anime)
      : [];

  const detailWatchLinks =
    detailData?.watchLinks && Array.isArray(detailData.watchLinks)
      ? detailData.watchLinks.filter(
          (l) => l && typeof l.url === 'string' && l.url.trim().length > 0 && l.url.trim() !== '#'
        )
      : [];

  const combinedWatchLinks = rawWatchLinks.length > 0 ? rawWatchLinks : detailWatchLinks;

  const normalizedWatchLinks =
    combinedWatchLinks !== null && combinedWatchLinks !== undefined && Array.isArray(combinedWatchLinks)
      ? combinedWatchLinks.filter(
          (l) =>
            l !== null &&
            l !== undefined &&
            typeof l === 'object' &&
            l.url !== null &&
            l.url !== undefined &&
            typeof l.url === 'string' &&
            l.url.trim().length > 0 &&
            l.url.trim() !== '#'
        )
      : [];

  const showWatchButton: boolean =
    anime !== null &&
    anime !== undefined &&
    normalizedWatchLinks !== null &&
    normalizedWatchLinks !== undefined &&
    Array.isArray(normalizedWatchLinks) &&
    normalizedWatchLinks.length > 0;

  // =========================================================================
  // 2. STRICT NULL CHECKS FOR TRAILER:
  // Conditionally rendered only if the anime.trailer object contains a valid YouTube id
  // =========================================================================
  const resolvedTrailer =
    anime !== null && anime !== undefined && typeof anime === 'object'
      ? (anime.trailer !== null && anime.trailer !== undefined && typeof anime.trailer === 'object'
          ? anime.trailer
          : detailData?.trailer !== null && detailData?.trailer !== undefined && typeof detailData.trailer === 'object'
          ? detailData.trailer
          : anime.trailerYoutubeId !== null &&
            anime.trailerYoutubeId !== undefined &&
            typeof anime.trailerYoutubeId === 'string' &&
            anime.trailerYoutubeId.trim().length > 0
          ? { id: anime.trailerYoutubeId.trim(), site: 'youtube' }
          : null)
      : null;

  // Ensure anime.trailer object contains the trailer if valid
  if (resolvedTrailer && anime && (!anime.trailer || typeof anime.trailer !== 'object')) {
    anime.trailer = resolvedTrailer;
  }

  const isTrailerValid: boolean =
    anime !== null &&
    anime !== undefined &&
    typeof anime === 'object' &&
    resolvedTrailer !== null &&
    resolvedTrailer !== undefined &&
    typeof resolvedTrailer === 'object' &&
    resolvedTrailer.id !== null &&
    resolvedTrailer.id !== undefined &&
    typeof resolvedTrailer.id === 'string' &&
    resolvedTrailer.id.trim().length > 0 &&
    (resolvedTrailer.site === null ||
      resolvedTrailer.site === undefined ||
      typeof resolvedTrailer.site !== 'string' ||
      resolvedTrailer.site.trim().toLowerCase() === 'youtube' ||
      resolvedTrailer.site.trim().length === 0);

  const trailerYoutubeId: string | null =
    isTrailerValid && resolvedTrailer?.id ? resolvedTrailer.id.trim() : null;

  const showTrailerButton: boolean = Boolean(isTrailerValid && trailerYoutubeId);

  // Platform list for "Where to Watch" section (including AnimeXstream external option)
  const watchPlatforms: WatchPlatform[] =
    detailData?.watchPlatforms && detailData.watchPlatforms.length > 0
      ? detailData.watchPlatforms
      : getNormalizedWatchPlatforms(anime);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close detail modal"
          className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-black/70 hover:bg-zinc-800 text-white backdrop-blur-md border border-white/10 transition-all cursor-pointer shadow-lg active:scale-95"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner Header */}
        <div className="relative w-full h-48 sm:h-64 lg:h-72 overflow-hidden flex-shrink-0">
          <img
            src={banner || anime.poster || ''}
            alt={anime.title}
            className="w-full h-full object-cover object-center filter brightness-60 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-transparent to-transparent" />

          {/* Quick Badges in Header */}
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-20">
            {anime.matchScore && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow-lg shadow-cyan-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{anime.matchScore}% Match</span>
              </span>
            )}
            {anime.status && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-zinc-900/90 text-zinc-300 border border-zinc-700/80 backdrop-blur-md">
                <Radio className={`w-3 h-3 ${anime.status === 'Airing' ? 'text-emerald-400 animate-pulse' : 'text-zinc-400'}`} />
                <span>{anime.status}</span>
              </span>
            )}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-8 -mt-20 relative z-10 flex-1 overflow-y-auto space-y-6">
          {/* Main Title Row & Poster */}
          <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-start">
            <div className="relative flex-shrink-0 w-32 sm:w-44 rounded-2xl overflow-hidden border-2 border-cyan-500/40 shadow-2xl shadow-cyan-500/20 bg-zinc-900">
              <img
                src={anime.poster || ''}
                alt={anime.title}
                className="w-full aspect-[2/3] object-cover"
              />
            </div>

            <div className="flex-1 space-y-3 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
                    {anime.title}
                  </h2>
                  {anime.japaneseTitle && (
                    <p className="text-sm text-zinc-400 font-medium mt-0.5">{anime.japaneseTitle}</p>
                  )}
                  {anime.englishTitle && anime.englishTitle !== anime.title && (
                    <p className="text-xs text-indigo-300 font-medium mt-0.5">{anime.englishTitle}</p>
                  )}
                  {(anime.sourceMaterial || anime.releaseDate || anime.endDate) && (
                    <p className="text-[11px] text-zinc-400 mt-1">
                      {[
                        anime.sourceMaterial ? `Source: ${anime.sourceMaterial}` : null,
                        anime.releaseDate ? `Released: ${anime.releaseDate}` : null,
                        anime.endDate ? `Ended: ${anime.endDate}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>

                {/* Favorite Bookmark Button */}
                {onToggleFavorite && (
                  <button
                    onClick={() => onToggleFavorite(String(anime.id || anime.title))}
                    className="p-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white transition-all cursor-pointer shadow-md"
                    title={isFavorited ? 'Remove from Saved' : 'Save Anime'}
                  >
                    <Bookmark
                      className={`w-5 h-5 ${isFavorited ? 'fill-amber-400 text-amber-400' : 'text-zinc-400 hover:text-white'}`}
                    />
                  </button>
                )}
              </div>

              {/* Stats Bar */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
                {anime.rating && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>{Number(anime.rating).toFixed(1)} / 10</span>
                  </div>
                )}
                {anime.year && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{anime.year}</span>
                  </div>
                )}
                {anime.episodes && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold">
                    <Tv className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{anime.episodes}</span>
                  </div>
                )}
              </div>

              {/* Genres */}
              {anime.genres && anime.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {anime.genres.map((g, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-300 border border-zinc-800"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons: Find Similar, Trailer, and Watch */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onFindSimilar(anime.title);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Find Similar Anime</span>
                </button>

                {/* Trailer Button - strictly rendered only if anime.trailer contains a valid YouTube id */}
                {showTrailerButton && trailerYoutubeId && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenTrailer) {
                        onOpenTrailer(trailerYoutubeId, `https://www.youtube.com/embed/${trailerYoutubeId}`, `${anime.title} Official Trailer`);
                      } else {
                        window.open(`https://www.youtube.com/watch?v=${trailerYoutubeId}`, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-red-600/30 transition-all active:scale-95 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white text-white" />
                    <span>Watch Trailer</span>
                    <ExternalLink className="w-3.5 h-3.5 text-white/80" />
                  </button>
                )}

                {/* Watch Button(s) - strictly rendered only if getNormalizedWatchLinks returns a non-empty array */}
                {showWatchButton &&
                  normalizedWatchLinks.map((link, lIdx) => (
                    <a
                      key={lIdx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-white text-white" />
                      <span>Watch on {link.site}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-white/80" />
                    </a>
                  ))}

                {/* AnimeXstream Button - ALWAYS present as configured external provider */}
                <a
                  href={anime.animexstreamUrl || 'https://animexstream.site/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-indigo-500/40 hover:border-indigo-500 text-indigo-300 hover:text-white font-bold text-xs sm:text-sm shadow-xl shadow-indigo-600/20 transition-all active:scale-95 cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span>Open AnimeXstream ↗</span>
                </a>

                {/* AniMovie Button - ALWAYS present as configured external provider */}
                <a
                  href={anime.animovieUrl || 'https://animovie.ai.studio'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-fuchsia-500/40 hover:border-fuchsia-500 text-fuchsia-300 hover:text-white font-bold text-xs sm:text-sm shadow-xl shadow-fuchsia-600/20 transition-all active:scale-95 cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-fuchsia-400" />
                  <span>Open AniMovie ↗</span>
                </a>

                <a
                  href={`/anime/${anime.canonicalSlug || toAnimeSlug(anime.title)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 hover:text-white font-bold text-xs sm:text-sm transition-all"
                >
                  <span>Full Encyclopedia &amp; Wallpapers &rarr;</span>
                </a>
              </div>
            </div>
          </div>

          {/* Personalized "Why This Matches" Box if present */}
          {(anime.whyYouWillLikeIt || anime.reason) && (
            <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/40 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-indigo-300">Why You'll Love This:</h4>
                <p className="text-xs sm:text-sm text-zinc-200 mt-1 leading-relaxed">
                  {anime.whyYouWillLikeIt || anime.reason}
                </p>
              </div>
            </div>
          )}

          {/* Synopsis */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Synopsis</h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {synopsis}
            </p>
          </div>

          {/* =========================================================================
              WHERE TO WATCH / AVAILABLE PLATFORMS SECTION
              Always shows AnimeXstream as a configured external provider option.
              Shows verified streaming platforms if returned by API.
              ========================================================================= */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-400">
                <Tv className="w-4 h-4 text-emerald-400" />
                <span>📺 Where to Watch</span>
              </div>
              <span className="text-[11px] font-semibold text-zinc-400">
                Verified Platforms & External Options
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* 1. Verified Direct Streaming Links (if returned by API) */}
              {showWatchButton &&
                normalizedWatchLinks.map((link, idx) => (
                  <div
                    key={`verified-watch-${idx}`}
                    className="bg-zinc-900/90 hover:bg-zinc-900 border border-emerald-500/30 hover:border-emerald-500/50 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-md transition-all group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-extrabold text-white text-sm sm:text-base group-hover:text-emerald-300 transition-colors">
                          {link.site}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>✓ Verified link</span>
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400">
                        Verified official streaming link.
                      </p>
                    </div>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black text-xs shadow-lg shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Watch on {link.site}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}

              {/* 2. AnimeXstream Card (ALWAYS included as configured external provider) */}
              <div className="bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-md transition-all group">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-extrabold text-white text-sm sm:text-base group-hover:text-indigo-300 transition-colors">
                      AnimeXstream
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">
                      External Site
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    External streaming website option.
                  </p>
                </div>
                <a
                  href={anime.animexstreamUrl || 'https://animexstream.site/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Open AnimeXstream ↗</span>
                </a>
              </div>

              {/* 3. AniMovie Card (ALWAYS included as configured external provider) */}
              <div className="bg-zinc-900/90 hover:bg-zinc-900 border border-fuchsia-500/30 hover:border-fuchsia-500/60 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-md transition-all group">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-extrabold text-white text-sm sm:text-base group-hover:text-fuchsia-300 transition-colors">
                      AniMovie
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-fuchsia-300 border border-fuchsia-700/50">
                      External Site
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    External anime & movie platform option.
                  </p>
                </div>
                <a
                  href={anime.animovieUrl || 'https://animovie.ai.studio'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-fuchsia-500/50 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5 text-fuchsia-400" />
                  <span>Open AniMovie ↗</span>
                </a>
              </div>

              {/* 3. AniList Anime Details Fallback (if siteUrl is available) */}
              {anime.siteUrl && (
                <div className="bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-md transition-all group">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-extrabold text-white text-sm sm:text-base group-hover:text-cyan-300 transition-colors">
                        AniList Details
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">
                        Official Info
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      View full verified metadata & relations on AniList.
                    </p>
                  </div>
                  <a
                    href={anime.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-sm"
                  >
                    <Search className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Open Anime Information ↗</span>
                  </a>
                </div>
              )}
            </div>

            {/* Note when no verified direct streaming link is returned by API */}
            {!showWatchButton && (
              <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400 flex items-center gap-2">
                <span className="text-amber-400 font-bold">📺</span>
                <span>No verified streaming link is currently available.</span>
              </div>
            )}
          </div>

          {/* Dedicated Official Trailer Section - strictly rendered only if anime.trailer contains a valid YouTube id */}
          {showTrailerButton && trailerYoutubeId ? (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-400">
                  <Play className="w-4 h-4 fill-indigo-400 text-indigo-400" />
                  <span>🎬 Official Trailer</span>
                </div>
                {onOpenTrailer && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenTrailer(
                        trailerYoutubeId,
                        `https://www.youtube.com/embed/${trailerYoutubeId}`,
                        `${anime.title} Official Trailer`
                      );
                    }}
                    className="text-xs font-bold text-indigo-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Play in Modal</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-xl">
                <iframe
                  src={`https://www.youtube.com/embed/${trailerYoutubeId}`}
                  title={`${anime.title} Official Trailer`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-500 italic flex items-center gap-2">
              <span>🎬</span>
              <span>No verified trailer available.</span>
            </div>
          )}

          {/* Characters Section */}
          {characters.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Key Characters</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {characters.slice(0, 8).map((char, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-zinc-900/80 border border-zinc-800"
                  >
                    {char.image ? (
                      <img
                        src={char.image}
                        alt={char.name}
                        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 flex-shrink-0">
                        {char.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{char.name}</div>
                      <div className="text-[10px] text-zinc-400 truncate">{char.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seasons & Movies Breakdown if available */}
          {(seasons.length > 0 || movies.length > 0) && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-400">
                <Film className="w-4 h-4 text-indigo-400" />
                <span>Seasons & Movies Breakdown</span>
              </div>
              <div className="space-y-2">
                {seasons.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-white">{s.title}</span>
                    <span className="text-zinc-400">{s.episodes} eps ({s.releaseYear})</span>
                  </div>
                ))}
                {movies.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-amber-300">🎬 {m.title}</span>
                    <span className="text-zinc-400">{m.releaseYear}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
