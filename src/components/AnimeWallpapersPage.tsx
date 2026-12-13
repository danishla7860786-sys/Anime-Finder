import React, { useEffect, useState, useCallback } from 'react';
import { AnimeMediaImage, AnimeWallpaperItem } from '../types';
import { AnimeLoadingSkeleton } from './AnimeLoadingSkeleton';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';

interface AnimeWallpapersPageProps {
  slug: string;
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
}

type WallpaperFilter = 'all' | 'desktop' | 'mobile' | '4k' | 'hd' | 'character' | 'scene';

export const AnimeWallpapersPage: React.FC<AnimeWallpapersPageProps> = ({
  slug,
  onNavigateHome,
  onNavigateAnime,
}) => {
  const [title, setTitle] = useState<string>('');
  const [wallpapers, setWallpapers] = useState<AnimeWallpaperItem[]>([]);
  const [imagesGallery, setImagesGallery] = useState<AnimeMediaImage[]>([]);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [brokenRemovedCount, setBrokenRemovedCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<WallpaperFilter>('all');
  const [hiddenUrls, setHiddenUrls] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadGallery = useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/anime/${encodeURIComponent(slug)}/gallery${forceRefresh ? '?refresh=1' : ''}`
        );
        if (!res.ok) throw new Error('Could not load wallpaper gallery for this anime.');
        const data = await res.json();
        if (data.success) {
          setTitle(data.title || slug);
          setWallpapers(Array.isArray(data.wallpapers) ? data.wallpapers : []);
          setImagesGallery(Array.isArray(data.imagesGallery) ? data.imagesGallery : []);
          setLastCheckedAt(data.lastCheckedAt || null);
          setBrokenRemovedCount(Number(data.brokenRemovedCount || 0));
          document.title = `${data.title || slug} Wallpapers – Verified HD & 4K Gallery | Anime Finder`;
        } else {
          throw new Error(data.error || 'Anime not found');
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to load gallery');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    loadGallery(false);
  }, [loadGallery]);

  const activeWallpapers = wallpapers.filter((w) => !hiddenUrls[w.url]);
  const filteredWallpapers = activeWallpapers.filter((w) => {
    if (filter === 'all') return true;
    if (filter === 'desktop') return w.wallpaperCategory === 'desktop' || w.aspectOrientation === 'landscape';
    if (filter === 'mobile') return w.wallpaperCategory === 'mobile' || w.aspectOrientation === 'portrait';
    if (filter === '4k') return w.is4K;
    if (filter === 'hd') return w.isHD;
    if (filter === 'character') return w.wallpaperCategory === 'character';
    if (filter === 'scene') return w.wallpaperCategory === 'scene' || w.wallpaperCategory === 'key-visual';
    return true;
  });

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % Math.max(1, filteredWallpapers.length)));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredWallpapers.length) % Math.max(1, filteredWallpapers.length)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredWallpapers.length]);

  if (loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-4">
        <AnimeLoadingSkeleton message="Verifying real anime artwork, resolutions, and live image URLs..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="text-2xl font-black text-white">Wallpaper Gallery Unavailable</h1>
        <p className="text-sm text-zinc-400">{error}</p>
        <button
          onClick={() => onNavigateAnime(slug)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Anime Details
        </button>
      </div>
    );
  }

  const activeLightboxItem = lightboxIndex !== null ? filteredWallpapers[lightboxIndex] : null;
  const counts = {
    all: activeWallpapers.length,
    desktop: activeWallpapers.filter((w) => w.wallpaperCategory === 'desktop' || w.aspectOrientation === 'landscape').length,
    mobile: activeWallpapers.filter((w) => w.wallpaperCategory === 'mobile' || w.aspectOrientation === 'portrait').length,
    '4k': activeWallpapers.filter((w) => w.is4K).length,
    hd: activeWallpapers.filter((w) => w.isHD).length,
    character: activeWallpapers.filter((w) => w.wallpaperCategory === 'character').length,
    scene: activeWallpapers.filter((w) => w.wallpaperCategory === 'scene' || w.wallpaperCategory === 'key-visual').length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8 text-left bg-[#030614] text-slate-100">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400">
        <button onClick={onNavigateHome} className="hover:text-indigo-400 transition-colors cursor-pointer">
          Home
        </button>
        <span className="text-zinc-600">/</span>
        <button onClick={() => onNavigateAnime(slug)} className="hover:text-indigo-400 transition-colors cursor-pointer">
          {title}
        </button>
        <span className="text-zinc-600">/</span>
        <span className="text-zinc-200 font-semibold">Wallpapers</span>
      </nav>

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800/90 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Identity-Verified Real Artwork &amp; Live Link Checked</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            {title} Wallpapers &amp; Key Visuals
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            {activeWallpapers.length} verified wallpaper{activeWallpapers.length === 1 ? '' : 's'} &middot;{' '}
            {imagesGallery.length} official promotional &amp; character images &middot; Exact verified pixel resolutions
            (4K tags are only applied when width &ge; 3840px or height &ge; 2160px).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateAnime(slug)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {title}</span>
          </button>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadGallery(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Checking URLs...' : 'Discover & Verify'}</span>
          </button>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All (${counts.all})` },
            { id: 'desktop', label: `Desktop (${counts.desktop})` },
            { id: 'mobile', label: `Mobile (${counts.mobile})` },
            { id: '4k', label: `4K UHD (${counts['4k']})` },
            { id: 'hd', label: `HD (${counts.hd})` },
            { id: 'character', label: `Character (${counts.character})` },
            { id: 'scene', label: `Scenes & Visuals (${counts.scene})` },
          ] as { id: WallpaperFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFilter(tab.id);
              setLightboxIndex(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Wallpaper Grid */}
      {filteredWallpapers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredWallpapers.map((wp, idx) => (
            <figure
              key={wp.id}
              className="group bg-zinc-900/70 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all"
            >
              <div
                onClick={() => setLightboxIndex(idx)}
                className="relative aspect-video w-full bg-zinc-950 overflow-hidden cursor-pointer"
              >
                <img
                  src={wp.previewUrl || wp.url}
                  alt={wp.altText}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={() => setHiddenUrls((prev) => ({ ...prev, [wp.url]: true }))}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/80 text-white text-xs font-bold border border-white/15">
                    <Maximize2 className="w-3.5 h-3.5" />
                    Preview Fullscreen
                  </span>
                </div>
              </div>

              <figcaption className="p-4 space-y-3">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white line-clamp-1">{wp.title}</div>
                  <div className="text-xs text-cyan-300 font-medium">
                    {wp.resolutionLabel} &middot; {wp.aspectOrientation} &middot; {wp.wallpaperCategory}
                  </div>
                  <div className="text-[11px] text-zinc-400 line-clamp-1">{wp.attribution}</div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer"
                  >
                    Fullscreen
                  </button>
                  {wp.downloadPermitted ? (
                    <a
                      href={wp.url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  ) : (
                    <a
                      href={wp.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      <span>Original Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-center space-y-2">
          <ImageIcon className="w-8 h-8 text-zinc-500 mx-auto" />
          <p className="text-sm font-semibold text-zinc-300">
            No verified wallpapers matched the selected filter ({filter}).
          </p>
          <p className="text-xs text-zinc-500">
            We only display wallpapers verified by anime title/tags and checked for working URLs—no mismatched or unverified images.
          </p>
        </div>
      )}

      {/* Official Promotional & Character Media Gallery */}
      {imagesGallery.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-zinc-800">
          <h2 className="text-lg font-bold text-white">
            Official Key Visuals, Episode Stills &amp; Character Portraits ({imagesGallery.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {imagesGallery
              .filter((img) => !hiddenUrls[img.url])
              .map((img) => (
                <a
                  key={img.id}
                  href={img.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-zinc-900/70 border border-zinc-800 hover:border-cyan-500/50 rounded-xl overflow-hidden flex flex-col justify-between group"
                >
                  <div className="aspect-[3/4] bg-zinc-950 overflow-hidden">
                    <img
                      src={img.previewUrl || img.url}
                      alt={img.altText}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      onError={() => setHiddenUrls((prev) => ({ ...prev, [img.url]: true }))}
                    />
                  </div>
                  <div className="p-2 text-[11px]">
                    <div className="font-semibold text-zinc-200 truncate">{img.title}</div>
                    <div className="text-zinc-500 truncate">{img.sourceName}</div>
                  </div>
                </a>
              ))}
          </div>
        </section>
      )}

      {/* Attribution & Verification Footer */}
      <footer className="text-[11px] text-zinc-500 border-t border-zinc-800/80 pt-4 flex flex-wrap justify-between gap-2">
        <span>
          Source attribution preserved for every image. Direct downloads are shown exclusively for explicitly redistributable licenses.
        </span>
        {lastCheckedAt && (
          <span>
            Last live URL audit: {lastCheckedAt.split('T')[0]}
            {brokenRemovedCount > 0 ? ` (${brokenRemovedCount} broken link${brokenRemovedCount === 1 ? '' : 's'} filtered)` : ''}
          </span>
        )}
      </footer>

      {/* Fullscreen Lightbox Modal */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="flex items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="text-sm sm:text-base font-bold">{activeLightboxItem.title}</h3>
              <p className="text-xs text-zinc-400">
                {activeLightboxItem.resolutionLabel} &middot; {activeLightboxItem.attribution}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activeLightboxItem.downloadPermitted ? (
                <a
                  href={activeLightboxItem.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
              ) : (
                <a
                  href={activeLightboxItem.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
                >
                  Original Source <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
                aria-label="Close fullscreen viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 flex items-center justify-center relative my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredWallpapers.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null ? 0 : (prev - 1 + filteredWallpapers.length) % filteredWallpapers.length
                  )
                }
                className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/70 hover:bg-zinc-800 text-white border border-white/10 cursor-pointer"
                aria-label="Previous wallpaper"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <img
              src={activeLightboxItem.url}
              alt={activeLightboxItem.altText}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] max-w-full object-contain rounded-xl shadow-2xl"
            />
            {filteredWallpapers.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % filteredWallpapers.length))
                }
                className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/70 hover:bg-zinc-800 text-white border border-white/10 cursor-pointer"
                aria-label="Next wallpaper"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
