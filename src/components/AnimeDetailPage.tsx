import React, { useEffect, useState } from 'react';
import { AnimeLoadingSkeleton } from './AnimeLoadingSkeleton';
import {
  AnimeEncyclopediaData,
  AnimeMediaImage,
  AnimeWallpaperItem,
  VerifiedAnimeItem,
} from '../types';
import { toAnimeSlug } from '../utils/slug';
import { getNormalizedWatchPlatforms } from '../utils/watchLinks';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  HelpCircle,
  History,
  Image as ImageIcon,
  Info,
  Layers,
  ListOrdered,
  Maximize2,
  Music,
  Play,
  Bookmark,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tv,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';

interface AnimeDetailPageProps {
  slug: string;
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  onNavigateWallpapers?: (slug: string) => void;
  onFindSimilar: (title: string) => void;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
  user: any;
  watchlist: any[];
  isFavorited?: boolean;
  onToggleFavorite?: (anime: any) => void;
}

type EncyclopediaViewTab =
  | 'full'
  | 'summary'
  | 'story'
  | 'characters'
  | 'seasons'
  | 'gallery'
  | 'history';

const ALL_CATALOG_ANIME: { title: string; slug: string; year?: number }[] = [
  { title: 'Solo Leveling', slug: 'solo-leveling' },
  { title: 'One Piece', slug: 'one-piece' },
  { title: 'Attack on Titan', slug: 'attack-on-titan' },
  { title: 'Demon Slayer: Kimetsu no Yaiba', slug: 'demon-slayer-kimetsu-no-yaiba' },
  { title: 'Jujutsu Kaisen', slug: 'jujutsu-kaisen' },
  { title: 'Naruto', slug: 'naruto' },
  { title: 'Death Note', slug: 'death-note' },
  { title: 'Cowboy Bebop', slug: 'cowboy-bebop' },
  { title: 'Dragon Ball Z', slug: 'dragon-ball-z' },
  { title: 'Fullmetal Alchemist: Brotherhood', slug: 'fullmetal-alchemist-brotherhood' },
  { title: 'Bleach', slug: 'bleach' },
  { title: 'Neon Genesis Evangelion', slug: 'neon-genesis-evangelion' },
];

export const AnimeDetailPage: React.FC<AnimeDetailPageProps> = ({
  slug,
  onNavigateHome,
  onNavigateAnime,
  onNavigateWallpapers,
  onFindSimilar,
  onOpenTrailer,
  isFavorited = false,
  onToggleFavorite,
}) => {
  const [anime, setAnime] = useState<VerifiedAnimeItem | null>(null);
  const [encyclopedia, setEncyclopedia] = useState<AnimeEncyclopediaData | null>(null);
  const [imagesGallery, setImagesGallery] = useState<AnimeMediaImage[]>([]);
  const [wallpapers, setWallpapers] = useState<AnimeWallpaperItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deepLoading, setDeepLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<EncyclopediaViewTab>('full');
  const [revealPlotSpoilers, setRevealPlotSpoilers] = useState(false);
  const [revealEndingSpoilers, setRevealEndingSpoilers] = useState(false);
  const [wpFilter, setWpFilter] = useState<'all' | 'desktop' | 'mobile' | '4k'>('all');
  const [hiddenUrls, setHiddenUrls] = useState<Record<string, boolean>>({});
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setEncyclopedia(null);
    setImagesGallery([]);
    setWallpapers([]);
    setRevealPlotSpoilers(false);
    setRevealEndingSpoilers(false);
    setActiveTab('full');

    fetch(`/api/anime/by-slug/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Anime not found');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        if (data.success && data.anime) {
          const item: VerifiedAnimeItem = data.anime;
          setAnime(item);
          if (Array.isArray(item.imagesGallery)) setImagesGallery(item.imagesGallery);
          if (Array.isArray(item.wallpapers)) setWallpapers(item.wallpapers);

          const canonicalSlug = data.slug || item.canonicalSlug || toAnimeSlug(item.title) || slug;
          const canonicalUrl = `https://remix-anime-finder-8939.ai.studio/anime/${canonicalSlug}`;
          const pageTitle = `${item.title}${item.year ? ` (${item.year})` : ''} – Episodes, Cast, History & Where to Watch | Anime Finder`;
          const synopsisSnippet = item.synopsis ? item.synopsis.replace(/\s+/g, ' ').slice(0, 115).trim() : '';
          const metaDesc = synopsisSnippet
            ? `${item.title}: ${synopsisSnippet}... Check episodes, cast, watch order, artwork & legal streaming on Anime Finder.`
            : `Complete anime guide for ${item.title}: episodes, characters, voice actors, watch order, real artwork, and legal streaming on Anime Finder.`;

          document.title = pageTitle;

          const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
            let el = document.querySelector(`meta[${attr}="${key}"]`);
            if (!el) {
              el = document.createElement('meta');
              el.setAttribute(attr, key);
              document.head.appendChild(el);
            }
            el.setAttribute('content', content);
          };

          let canonical = document.querySelector('link[rel="canonical"]');
          if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
          }
          canonical.setAttribute('href', canonicalUrl);

          upsertMeta('name', 'description', metaDesc);
          upsertMeta('property', 'og:title', pageTitle);
          upsertMeta('property', 'og:description', metaDesc);
          upsertMeta('property', 'og:url', canonicalUrl);
          upsertMeta('name', 'twitter:title', pageTitle);
          upsertMeta('name', 'twitter:description', metaDesc);
          if (item.poster) {
            upsertMeta('property', 'og:image', item.poster);
            upsertMeta('name', 'twitter:image', item.poster);
          }

          const jsonLdPayload = [
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://remix-anime-finder-8939.ai.studio/' },
                { '@type': 'ListItem', position: 2, name: 'Anime', item: 'https://remix-anime-finder-8939.ai.studio/#anime' },
                { '@type': 'ListItem', position: 3, name: item.title, item: canonicalUrl },
              ],
            },
            {
              '@context': 'https://schema.org',
              '@type': item.format === 'MOVIE' ? 'Movie' : 'TVSeries',
              name: item.title,
              alternateName: [item.japaneseTitle, item.englishTitle, ...(item.synonyms || [])].filter(Boolean),
              description: metaDesc,
              image: item.poster || undefined,
              genre: item.genres || [],
              url: canonicalUrl,
              startDate: item.releaseDate || (item.year ? String(item.year) : undefined),
              endDate: item.endDate || undefined,
              productionCompany: item.studios?.map((s) => ({ '@type': 'Organization', name: s })),
              character: item.characters?.slice(0, 6).map((c) => ({ '@type': 'Person', name: c.name })),
              aggregateRating: item.rating
                ? { '@type': 'AggregateRating', ratingValue: item.rating, bestRating: 10, worstRating: 1 }
                : undefined,
            },
          ];
          let ldScript = document.getElementById('dynamic-anime-jsonld') as HTMLScriptElement | null;
          if (!ldScript) {
            ldScript = document.createElement('script');
            ldScript.id = 'dynamic-anime-jsonld';
            ldScript.type = 'application/ld+json';
            document.head.appendChild(ldScript);
          }
          ldScript.text = JSON.stringify(jsonLdPayload);

          // Hydrate deep 41-point encyclopedia + real image/wallpaper gallery concurrently
          setDeepLoading(true);
          Promise.allSettled([
            fetch(`/api/anime/${encodeURIComponent(canonicalSlug)}/encyclopedia`).then((r) => (r.ok ? r.json() : null)),
            fetch(`/api/anime/${encodeURIComponent(canonicalSlug)}/gallery`).then((r) => (r.ok ? r.json() : null)),
          ])
            .then(([encRes, galRes]) => {
              if (!isMounted) return;
              if (encRes.status === 'fulfilled' && encRes.value?.encyclopedia) {
                setEncyclopedia(encRes.value.encyclopedia);
              }
              if (galRes.status === 'fulfilled' && galRes.value?.success) {
                setImagesGallery(Array.isArray(galRes.value.imagesGallery) ? galRes.value.imagesGallery : []);
                setWallpapers(Array.isArray(galRes.value.wallpapers) ? galRes.value.wallpapers : []);
              }
            })
            .finally(() => {
              if (isMounted) setDeepLoading(false);
            });
        } else {
          setError('Anime not found');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Failed to load anime details');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const activeWallpapers = wallpapers.filter((w) => !hiddenUrls[w.url]);
  const filteredWallpapers = activeWallpapers.filter((w) => {
    if (wpFilter === 'all') return true;
    if (wpFilter === 'desktop') return w.wallpaperCategory === 'desktop' || w.aspectOrientation === 'landscape';
    if (wpFilter === 'mobile') return w.wallpaperCategory === 'mobile' || w.aspectOrientation === 'portrait';
    if (wpFilter === '4k') return w.is4K;
    return true;
  });

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((p) => (p === null ? null : (p + 1) % Math.max(1, filteredWallpapers.length)));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((p) =>
          p === null ? null : (p - 1 + filteredWallpapers.length) % Math.max(1, filteredWallpapers.length)
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filteredWallpapers.length]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <AnimeLoadingSkeleton message="Loading complete anime database, verified artwork, and historical credits..." />
      </div>
    );
  }

  if (error || !anime) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Anime Not Found</h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto">
          We couldn't find an anime matching "{slug}". Try searching or returning home.
        </p>
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Anime Finder
        </button>
      </div>
    );
  }

  const canonicalSlug = anime.canonicalSlug || toAnimeSlug(anime.title) || slug;
  const platforms = getNormalizedWatchPlatforms(anime);
  const seasons = anime.seasonsList || [];
  const movies = anime.moviesList || [];
  const specials = anime.specialsList || [];

  const subscriptionPlatforms = platforms.filter((p) => {
    if (p.type !== 'streaming') return false;
    return /crunchyroll|netflix|hulu|disney|prime|amazon|hidive|apple/i.test(p.name);
  });
  const freeLegalPlatforms = platforms.filter((p) => {
    if (p.type !== 'streaming') return false;
    return /youtube|muse|ani-one|tubi|bilibili|iqiyi|pluto/i.test(p.name);
  });
  const otherPlatforms = platforms.filter(
    (p) => p.type === 'streaming' && !subscriptionPlatforms.includes(p) && !freeLegalPlatforms.includes(p)
  );
  const hasAnyVerifiedStreaming =
    subscriptionPlatforms.length > 0 || freeLegalPlatforms.length > 0 || otherPlatforms.length > 0;

  const directors = (anime.staff || []).filter((s) => s.category === 'Director').map((s) => s.name);
  const writers = (anime.staff || []).filter((s) => s.category === 'Writer').map((s) => s.name);
  const creators = (anime.staff || []).filter((s) => s.category === 'Original Creator').map((s) => s.name);
  const composers = (anime.staff || []).filter((s) => s.category === 'Music').map((s) => s.name);

  const mainCharacters = (anime.characters || []).filter((c) => c.role.toUpperCase() === 'MAIN');
  const supportingCharacters = (anime.characters || []).filter((c) => c.role.toUpperCase() !== 'MAIN');

  const combinedDiscrepancies = Array.from(
    new Set([...(anime.sourceDiscrepancies || []), ...(encyclopedia?.sourceDiscrepancies || [])])
  );

  const faqs =
    encyclopedia?.faqs && encyclopedia.faqs.length > 0
      ? encyclopedia.faqs
      : [
          {
            q: `Where can I legally watch ${anime.title} online?`,
            a: hasAnyVerifiedStreaming
              ? `${anime.title} is available to stream legally on ${[...subscriptionPlatforms, ...freeLegalPlatforms, ...otherPlatforms]
                  .map((p) => p.name)
                  .join(', ')} depending on regional licensing.`
              : `Regional availability for ${anime.title} rotates between broadcasters. Check official listings like AniList or Crunchyroll for your country.`,
          },
          {
            q: `When was ${anime.title} released and who created it?`,
            a: `${anime.title} premiered in ${anime.releaseDate || anime.year || 'its broadcast year'}${
              anime.studios?.length ? ` animated by ${anime.studios.join(', ')}` : ''
            }${creators.length ? `, based on the original work by ${creators.join(', ')}` : ''}.`,
          },
          {
            q: `How many episodes and seasons does ${anime.title} have?`,
            a: `${anime.title} lists ${anime.episodes || 'verified broadcast episodes'}${
              anime.seasons ? ` (${anime.seasons})` : ''
            }.`,
          },
        ];

  const relatedList =
    anime.relatedSlugs && anime.relatedSlugs.length > 0
      ? anime.relatedSlugs.filter((item) => item.slug !== slug && toAnimeSlug(item.title) !== slug).slice(0, 8)
      : ALL_CATALOG_ANIME.filter((item) => item.slug !== slug && toAnimeSlug(item.title) !== slug).slice(0, 8);

  const showSection = (tab: EncyclopediaViewTab) => activeTab === 'full' || activeTab === tab;
  const activeLightbox = lightboxIdx !== null ? filteredWallpapers[lightboxIdx] : null;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-7 text-left bg-[#030614] text-slate-100">
      {/* 1. Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-2 text-xs text-zinc-400">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onNavigateHome}
            className="hover:text-indigo-400 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </button>
          <span className="text-zinc-600">/</span>
          <button onClick={onNavigateHome} className="hover:text-indigo-400 transition-colors cursor-pointer shrink-0">
            Anime
          </button>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-200 font-medium truncate">{anime.title}</span>
        </div>

        {activeWallpapers.length >= 2 && (
          <a
            href={`/anime/${canonicalSlug}/wallpapers`}
            onClick={(e) => {
              if (onNavigateWallpapers) {
                e.preventDefault();
                onNavigateWallpapers(canonicalSlug);
              }
            }}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 shrink-0"
          >
            Wallpapers ({activeWallpapers.length}) &rarr;
          </a>
        )}
      </nav>

      {/* 2. Hero Header */}
      <header className="relative rounded-3xl overflow-hidden bg-zinc-900/90 border border-zinc-800 shadow-2xl">
        {anime.bannerImage && (
          <div className="h-44 sm:h-64 w-full relative overflow-hidden">
            <img
              src={anime.bannerImage}
              alt={`${anime.title} backdrop banner`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center filter brightness-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/60 to-transparent" />
          </div>
        )}

        <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-6 sm:gap-8 items-start relative">
          <div className="w-40 sm:w-48 shrink-0 rounded-2xl overflow-hidden border-2 border-zinc-700/80 shadow-2xl bg-zinc-950 mx-auto md:mx-0">
            <img
              src={anime.poster || '/placeholder-anime.png'}
              alt={`${anime.title} official key visual poster`}
              referrerPolicy="no-referrer"
              className="w-full aspect-[2/3] object-cover"
              loading="eager"
            />
          </div>

          <div className="flex-1 space-y-4 min-w-0">
            <div className="space-y-1.5">
              {/* Quiet metadata line without pill sandwich clutter */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-zinc-300">
                <span className="text-indigo-300">{anime.status || 'Finished'}</span>
                {anime.year && (
                  <>
                    <span className="text-zinc-600">&middot;</span>
                    <span>
                      {anime.releaseDate || anime.year}
                      {anime.endDate ? ` to ${anime.endDate}` : ''}
                    </span>
                  </>
                )}
                {anime.rating && (
                  <>
                    <span className="text-zinc-600">&middot;</span>
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {anime.rating}/10 ({anime.ratingSource || 'AniList'})
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {anime.title}
              </h1>

              {/* English, Japanese, and Alternative Titles */}
              <p className="text-xs sm:text-sm text-zinc-400 font-medium">
                {[
                  anime.englishTitle && anime.englishTitle !== anime.title ? `EN: ${anime.englishTitle}` : null,
                  anime.japaneseTitle ? `JP: ${anime.japaneseTitle}` : null,
                  anime.synonyms?.length ? `Alt: ${anime.synonyms.slice(0, 3).join(', ')}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>

            {/* Core Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="bg-zinc-800/50 p-2.5 rounded-xl border border-zinc-700/50">
                <span className="text-zinc-500 block text-[10px] uppercase font-bold">Episodes &amp; Runtime</span>
                <span className="text-white font-semibold">
                  {anime.episodes || 'Confirmed'}
                  {anime.duration ? ` · ${anime.duration}m` : ''}
                </span>
              </div>
              <div className="bg-zinc-800/50 p-2.5 rounded-xl border border-zinc-700/50">
                <span className="text-zinc-500 block text-[10px] uppercase font-bold">Format &amp; Source</span>
                <span className="text-white font-semibold truncate block">
                  {anime.format || 'TV'}
                  {anime.sourceMaterial ? ` · ${anime.sourceMaterial}` : ''}
                </span>
              </div>
              <div className="bg-zinc-800/50 p-2.5 rounded-xl border border-zinc-700/50">
                <span className="text-zinc-500 block text-[10px] uppercase font-bold">Animation Studio</span>
                <span className="text-white font-semibold truncate block">
                  {anime.studios && anime.studios.length > 0 ? anime.studios.join(', ') : 'Official Studio'}
                </span>
              </div>
              <div className="bg-zinc-800/50 p-2.5 rounded-xl border border-zinc-700/50">
                <span className="text-zinc-500 block text-[10px] uppercase font-bold">Audio &amp; Dub</span>
                <span className="text-white font-semibold">
                  {anime.hindiDub === 'Verified'
                    ? 'JP Sub / EN / HI'
                    : anime.englishDub === 'Verified'
                    ? 'JP Sub / EN Dub'
                    : 'Japanese Sub'}
                </span>
              </div>
            </div>

            {/* Genres & Themes line */}
            {(anime.genres?.length || anime.tags?.length) && (
              <div className="text-xs text-zinc-300 space-y-1">
                {anime.genres && anime.genres.length > 0 && (
                  <div>
                    <span className="text-zinc-500 font-semibold">Genres: </span>
                    <span>{anime.genres.join(' · ')}</span>
                  </div>
                )}
                {anime.tags && anime.tags.length > 0 && (
                  <div>
                    <span className="text-zinc-500 font-semibold">Themes: </span>
                    <span className="text-zinc-400">{anime.tags.slice(0, 6).join(' · ')}</span>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {anime.trailerYoutubeId && onOpenTrailer && (
                <button
                  onClick={() => onOpenTrailer(anime.trailerYoutubeId, anime.trailerEmbedUrl, `${anime.title} Trailer`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Watch Trailer
                </button>
              )}

              <button
                onClick={() => onFindSimilar(anime.title)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Find Similar Anime
              </button>

              {onToggleFavorite && (
                <button
                  onClick={() => onToggleFavorite(String(anime.id || anime.title))}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-bold text-xs transition-all cursor-pointer ${
                    isFavorited
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:text-white'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
                  {isFavorited ? 'Saved' : 'Save'}
                </button>
              )}

              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white font-bold text-xs transition-all cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copied ? 'Link Copied!' : 'Share'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 3. Interactive Knowledge Mode Switcher */}
      <nav aria-label="Anime encyclopedia sections" className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
        {(
          [
            { id: 'full', label: 'Full Encyclopedia' },
            { id: 'summary', label: 'Short Summary' },
            { id: 'story', label: 'Story & Ending' },
            { id: 'characters', label: `Characters & Cast (${anime.characters?.length || 0})` },
            { id: 'seasons', label: 'Seasons, Movies & Watch Order' },
            { id: 'gallery', label: `Images & Wallpapers (${imagesGallery.length + activeWallpapers.length})` },
            { id: 'history', label: 'History, OST & Facts' },
          ] as { id: EncyclopediaViewTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Multi-Source Discrepancies Notice when AniList and Kitsu differ */}
      {combinedDiscrepancies.length > 0 && (
        <aside className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 space-y-1">
          <div className="font-bold text-amber-300 flex items-center gap-1.5">
            <Info className="w-4 h-4" />
            <span>Multi-Source Cross-Check Notes</span>
          </div>
          {combinedDiscrepancies.map((d, i) => (
            <p key={i} className="text-amber-100/90">
              &bull; {d}
            </p>
          ))}
        </aside>
      )}

      {/* 4. Short Summary & Background Information */}
      {(showSection('summary') || showSection('full')) && (
        <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span>Overview &amp; Production Background</span>
            </h2>
            <span className="text-[11px] text-zinc-400">
              {encyclopedia?.aiSynthesized ? 'Verified Facts + Search Grounded Summary' : 'Verified Registry Data'}
            </span>
          </div>

          <div className="space-y-3 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <p className="text-white font-medium">
              {encyclopedia?.shortSummary ||
                anime.synopsis?.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') ||
                `${anime.title} overview verified from official anime registries.`}
            </p>
            {(encyclopedia?.backgroundInfo || anime.historicalSummary) && (
              <p className="text-zinc-400">{encyclopedia?.backgroundInfo || anime.historicalSummary}</p>
            )}
          </div>

          {/* Detailed Production Credits Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-zinc-800/80 text-xs">
            <div>
              <span className="text-zinc-500 font-semibold block">Release &amp; End Dates</span>
              <span className="text-zinc-200">
                {anime.releaseDate || anime.year || 'TBA'}
                {anime.endDate ? ` — ${anime.endDate}` : anime.status === 'Finished' ? ' (Completed)' : ' (Ongoing)'}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-semibold block">Original Creator / Author</span>
              <span className="text-zinc-200">{creators.length > 0 ? creators.join(', ') : anime.mangaSource?.author || 'See credits'}</span>
            </div>
            <div>
              <span className="text-zinc-500 font-semibold block">Directors &amp; Writers</span>
              <span className="text-zinc-200">
                {[...directors.slice(0, 2), ...writers.slice(0, 1)].join(', ') || 'Official production staff'}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-semibold block">Animation Studios</span>
              <span className="text-zinc-200">{anime.studios?.join(', ') || 'Confirmed'}</span>
            </div>
            <div>
              <span className="text-zinc-500 font-semibold block">Production Companies</span>
              <span className="text-zinc-200">{anime.producers?.slice(0, 4).join(', ') || 'Official committee'}</span>
            </div>
            <div>
              <span className="text-zinc-500 font-semibold block">Seasons, Movies &amp; OVAs</span>
              <span className="text-zinc-200">
                {seasons.length || 1} TV/Arc entries &middot; {movies.length} Movies &middot; {specials.length} OVAs/Specials
              </span>
            </div>
          </div>
        </section>
      )}

      {/* 5. Story, Plot & Spoiler-Protected Ending Section */}
      {showSection('story') && (
        <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <span>Story Overview, Detailed Plot &amp; Ending</span>
            </h2>
            <span className="text-[11px] text-zinc-400">
              {deepLoading ? 'Hydrating arc summary...' : encyclopedia?.officialVsAiNote || 'Verified Metadata'}
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Spoiler-Free Premise</h3>
            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {encyclopedia?.spoilerFreeOverview || anime.synopsis || 'Official synopsis verified from AniList.'}
            </p>
          </div>

          {/* Spoiler-Protected Detailed Plot */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-amber-300">Complete Plot &amp; Story Arcs (Spoilers)</h3>
                <p className="text-[11px] text-zinc-400">Hidden by default to protect viewers from major twists.</p>
              </div>
              <button
                type="button"
                onClick={() => setRevealPlotSpoilers((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold border border-amber-500/40 cursor-pointer"
              >
                {revealPlotSpoilers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{revealPlotSpoilers ? 'Hide Spoilers' : 'Reveal Full Plot'}</span>
              </button>
            </div>
            {revealPlotSpoilers && (
              <div className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-line pt-2 border-t border-amber-500/20">
                {encyclopedia?.detailedPlot || anime.synopsis}
              </div>
            )}
          </div>

          {/* Spoiler-Protected Ending Explanation */}
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/15 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-rose-300">Ending Explanation &amp; Canon Continuation (Major Spoilers)</h3>
                <p className="text-[11px] text-zinc-400">Covers anime finale outcome and manga/LN follow-up status.</p>
              </div>
              <button
                type="button"
                onClick={() => setRevealEndingSpoilers((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold border border-rose-500/40 cursor-pointer"
              >
                {revealEndingSpoilers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{revealEndingSpoilers ? 'Hide Ending' : 'Reveal Ending Explanation'}</span>
              </button>
            </div>
            {revealEndingSpoilers && (
              <div className="text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-line pt-2 border-t border-rose-500/20">
                {encyclopedia?.endingExplanation ||
                  `${anime.title} status is ${anime.status}. Consult the official finale or continuation entry above.`}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. Characters, Descriptions, Voice Actors (JP/EN) & Abilities */}
      {showSection('characters') && ((anime.characters && anime.characters.length > 0) || encyclopedia?.characterGuides?.length) && (
        <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <span>Characters, Descriptions, Abilities &amp; Voice Actors</span>
          </h2>

          {mainCharacters.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">Main Characters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {mainCharacters.map((char, idx) => {
                  const guide = encyclopedia?.characterGuides?.find(
                    (g) => g.name.toLowerCase() === char.name.toLowerCase()
                  );
                  return (
                    <div
                      key={`main-${char.name}-${idx}`}
                      className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3.5 flex items-start gap-3"
                    >
                      {char.image && (
                        <img
                          src={char.image}
                          alt={`${char.name} character portrait`}
                          referrerPolicy="no-referrer"
                          className="w-14 h-20 rounded-lg object-cover shrink-0 bg-zinc-900"
                          loading="lazy"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-bold text-white">
                          {char.name}{' '}
                          {char.nativeName && <span className="text-zinc-400 font-normal text-xs">({char.nativeName})</span>}
                        </div>
                        {char.voiceActors && char.voiceActors.length > 0 && (
                          <div className="text-[11px] text-cyan-300">
                            Voice: {char.voiceActors.map((v) => `${v.name} (${v.language})`).join(' · ')}
                          </div>
                        )}
                        {(guide?.abilitiesAndPowers || char.description) && (
                          <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">
                            {guide?.abilitiesAndPowers || char.description}
                          </p>
                        )}
                        {guide?.officialFactsVsTheories && (
                          <p className="text-[11px] text-zinc-500">{guide.officialFactsVsTheories}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {supportingCharacters.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Supporting Cast</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {supportingCharacters.slice(0, 9).map((char, idx) => (
                  <div
                    key={`supp-${char.name}-${idx}`}
                    className="bg-zinc-950/50 border border-zinc-800/80 rounded-xl p-3 flex items-center gap-3"
                  >
                    {char.image && (
                      <img
                        src={char.image}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-14 rounded-lg object-cover shrink-0 bg-zinc-900"
                        loading="lazy"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{char.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">
                        {char.voiceActors?.[0] ? `${char.voiceActors[0].name} (${char.voiceActors[0].language})` : char.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 7. Seasons, Watch Order, Movies, OVAs & Related Manga/Light Novels */}
      {showSection('seasons') && (
        <section id="episode-guide" className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-purple-400" />
            <span>Watch Order, Timeline, Seasons, Movies &amp; Source Material</span>
          </h2>

          {/* Watch Order */}
          {encyclopedia?.watchOrderSteps && encyclopedia.watchOrderSteps.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">Recommended Watch Order</h3>
              <div className="space-y-2">
                {encyclopedia.watchOrderSteps.map((step) => (
                  <div
                    key={`step-${step.step}-${step.title}`}
                    className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-white">
                        {step.step}. {step.title}{' '}
                        <span className="text-zinc-400 font-normal">
                          ({step.type}
                          {step.releaseYear ? ` · ${step.releaseYear}` : ''}
                          {step.episodes ? ` · ${step.episodes}` : ''})
                        </span>
                      </div>
                      <p className="text-zinc-400">{step.note}</p>
                    </div>
                    {step.slug && step.slug !== canonicalSlug && (
                      <button
                        type="button"
                        onClick={() => onNavigateAnime(step.slug!)}
                        className="text-indigo-400 hover:text-indigo-300 font-semibold shrink-0 cursor-pointer"
                      >
                        Open &rarr;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seasons & Story Arcs */}
          {(encyclopedia?.seasonsAndArcs?.length || seasons.length > 0) && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">Seasons &amp; Arc Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(encyclopedia?.seasonsAndArcs && encyclopedia.seasonsAndArcs.length > 0
                  ? encyclopedia.seasonsAndArcs
                  : seasons.map((s) => ({
                      title: s.title,
                      seasonOrArc: `Season ${s.seasonNumber}`,
                      releaseYear: s.releaseYear,
                      episodes: String(s.episodes),
                      summary: s.synopsis || '',
                    }))
                ).map((arc, i) => (
                  <div key={`arc-${i}`} className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800 space-y-1 text-xs">
                    <div className="font-bold text-white">{arc.title}</div>
                    <div className="text-[11px] text-zinc-400">
                      {arc.seasonOrArc}
                      {arc.releaseYear ? ` · ${arc.releaseYear}` : ''}
                      {arc.episodes ? ` · ${arc.episodes}` : ''}
                    </div>
                    {arc.summary && <p className="text-zinc-300 leading-relaxed line-clamp-3">{arc.summary}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Movies, OVAs, Specials & Source Manga */}
          {(movies.length > 0 || specials.length > 0 || anime.mangaSource) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-zinc-800/80 text-xs">
              {movies.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5" /> Anime Movies ({movies.length})
                  </h3>
                  <ul className="space-y-1.5">
                    {movies.map((m, idx) => (
                      <li key={`mov-${idx}`} className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800 flex justify-between gap-2">
                        <span className="font-semibold text-zinc-200">{m.title}</span>
                        <span className="text-zinc-400 shrink-0">{m.releaseYear || 'Film'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(specials.length > 0 || anime.mangaSource) && (
                <div className="space-y-2">
                  <h3 className="font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> OVAs, Specials &amp; Related Manga
                  </h3>
                  <ul className="space-y-1.5">
                    {anime.mangaSource && (
                      <li className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800 flex justify-between gap-2">
                        <span className="font-semibold text-emerald-300">
                          Source ({anime.mangaSource.sourceType || 'Manga'}): {anime.mangaSource.mangaTitle}
                        </span>
                        {anime.mangaSource.url && (
                          <a href={anime.mangaSource.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline shrink-0">
                            View &rarr;
                          </a>
                        )}
                      </li>
                    )}
                    {specials.slice(0, 6).map((sp, idx) => (
                      <li key={`sp-${idx}`} className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800 flex justify-between gap-2">
                        <span className="font-semibold text-zinc-200">{sp.title}</span>
                        <span className="text-zinc-400 shrink-0">
                          {sp.type}
                          {sp.releaseYear ? ` · ${sp.releaseYear}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 8. Real Image Gallery & Automatic Wallpaper Gallery */}
      {showSection('gallery') && (
        <section id="real-gallery" className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-cyan-400" />
                <span>Verified Real Images &amp; Wallpaper Gallery</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Identity-matched official key visuals, screenshots, and verified wallpapers with source attribution.
              </p>
            </div>
            <a
              href={`/anime/${canonicalSlug}/wallpapers`}
              onClick={(e) => {
                if (onNavigateWallpapers) {
                  e.preventDefault();
                  onNavigateWallpapers(canonicalSlug);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shrink-0"
            >
              <span>Open Full Wallpaper Gallery</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Wallpaper Filter Tabs */}
          {activeWallpapers.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'desktop', 'mobile', '4k'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setWpFilter(f)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                      wpFilter === f
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {f === 'all' ? 'All Wallpapers' : f === '4k' ? '4K UHD Only' : f === 'desktop' ? 'Desktop' : 'Mobile'}
                  </button>
                ))}
              </div>

              {filteredWallpapers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredWallpapers.slice(0, 6).map((wp, idx) => (
                    <figure
                      key={wp.id}
                      className="bg-zinc-950/70 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between group"
                    >
                      <div
                        onClick={() => setLightboxIdx(idx)}
                        className="relative aspect-video bg-zinc-950 cursor-pointer overflow-hidden"
                      >
                        <img
                          src={wp.previewUrl || wp.url}
                          alt={wp.altText}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={() => setHiddenUrls((p) => ({ ...p, [wp.url]: true }))}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                          <Maximize2 className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <figcaption className="p-3 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-cyan-300 truncate">{wp.resolutionLabel}</div>
                          <div className="text-[11px] text-zinc-400 truncate">{wp.sourceName}</div>
                        </div>
                        {wp.downloadPermitted ? (
                          <a
                            href={wp.url}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold shrink-0"
                          >
                            <Download className="w-3 h-3" /> Save
                          </a>
                        ) : (
                          <a
                            href={wp.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-400 hover:underline font-semibold shrink-0"
                          >
                            Source &rarr;
                          </a>
                        )}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  No verified {wpFilter.toUpperCase()} wallpapers matched for {anime.title}. Switch filter to view all verified artwork.
                </p>
              )}
            </div>
          )}

          {/* Official Promotional / Episode Stills / Character Images */}
          {imagesGallery.filter((img) => !hiddenUrls[img.url]).length > 0 && (
            <div className="space-y-3 pt-2 border-t border-zinc-800/80">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Official Key Visuals, Posters &amp; Episode Screenshots
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {imagesGallery
                  .filter((img) => !hiddenUrls[img.url])
                  .slice(0, 10)
                  .map((img) => (
                    <a
                      key={img.id}
                      href={img.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-zinc-950/70 border border-zinc-800 hover:border-cyan-500/40 rounded-xl overflow-hidden group"
                    >
                      <div className="aspect-[3/4] bg-zinc-950 overflow-hidden">
                        <img
                          src={img.previewUrl || img.url}
                          alt={img.altText}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={() => setHiddenUrls((p) => ({ ...p, [img.url]: true }))}
                        />
                      </div>
                      <div className="p-2 text-[11px]">
                        <div className="font-semibold text-zinc-200 truncate">{img.title}</div>
                        <div className="text-zinc-500 truncate">{img.sourceName}</div>
                      </div>
                    </a>
                  ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 9. Historical Knowledge, Soundtracks, Awards & Interesting Facts */}
      {showSection('history') && (
        <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-amber-400" />
            <span>Historical Context, Soundtracks, Awards &amp; Trivia</span>
          </h2>

          {(encyclopedia?.historicalContext || anime.historicalSummary) && (
            <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 space-y-1.5 text-xs sm:text-sm text-zinc-300">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">Era &amp; Broadcast History</h3>
              <p className="leading-relaxed">{encyclopedia?.historicalContext || anime.historicalSummary}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Soundtracks & OP/ED Themes */}
            <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 space-y-2.5">
              <h3 className="font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" /> Soundtracks &amp; Theme Songs
              </h3>
              <p className="text-zinc-400">
                {encyclopedia?.soundtracksAndThemes?.composerNote ||
                  (composers.length > 0 ? `Music composed by ${composers.join(', ')}.` : 'Official OST credits available via series database.')}
              </p>
              {encyclopedia?.soundtracksAndThemes?.openings && encyclopedia.soundtracksAndThemes.openings.length > 0 && (
                <div>
                  <span className="font-semibold text-zinc-200 block mb-1">Opening Themes:</span>
                  <ul className="space-y-0.5 text-zinc-400">
                    {encyclopedia.soundtracksAndThemes.openings.slice(0, 6).map((op, i) => (
                      <li key={i}>&bull; {op}</li>
                    ))}
                  </ul>
                </div>
              )}
              {encyclopedia?.soundtracksAndThemes?.endings && encyclopedia.soundtracksAndThemes.endings.length > 0 && (
                <div>
                  <span className="font-semibold text-zinc-200 block mb-1">Ending Themes:</span>
                  <ul className="space-y-0.5 text-zinc-400">
                    {encyclopedia.soundtracksAndThemes.endings.slice(0, 6).map((ed, i) => (
                      <li key={i}>&bull; {ed}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Awards, Rankings & Interesting Facts */}
            <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 space-y-2.5">
              <h3 className="font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Rankings, Awards &amp; Facts
              </h3>
              {(encyclopedia?.awardsAndAchievements?.length || anime.rankings?.length) ? (
                <ul className="space-y-1 text-zinc-300">
                  {(encyclopedia?.awardsAndAchievements && encyclopedia.awardsAndAchievements.length > 0
                    ? encyclopedia.awardsAndAchievements
                    : (anime.rankings || []).map((r) => `#${r.rank} ${r.context}${r.year ? ` (${r.year})` : ''}`)
                  )
                    .slice(0, 6)
                    .map((a, i) => (
                      <li key={i}>&bull; {a}</li>
                    ))}
                </ul>
              ) : null}
              {encyclopedia?.interestingFacts && encyclopedia.interestingFacts.length > 0 && (
                <div className="pt-2 border-t border-zinc-800">
                  <span className="font-semibold text-zinc-200 block mb-1">Interesting Trivia:</span>
                  <ul className="space-y-1 text-zinc-400">
                    {encyclopedia.interestingFacts.slice(0, 5).map((f, i) => (
                      <li key={i}>&bull; {f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 10. Where to Watch Legally */}
      {showSection('full') && (
        <section id="where-to-watch" className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Tv className="w-5 h-5 text-emerald-400" />
                <span>Where to Watch {anime.title} Legally</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Verified legal streaming providers and regional broadcaster directories.
              </p>
            </div>
          </div>

          {subscriptionPlatforms.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Official Licensed Streaming</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {subscriptionPlatforms.map((p, idx) => (
                  <div
                    key={`sub-${idx}`}
                    className="bg-zinc-950/70 border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="font-bold text-white text-sm block">{p.name}</span>
                      <p className="text-zinc-400 text-xs mt-1">Official licensed catalog</p>
                    </div>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      <span>Watch on {p.name}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {freeLegalPlatforms.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Free Licensed Streaming</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {freeLegalPlatforms.map((p, idx) => (
                  <div
                    key={`free-${idx}`}
                    className="bg-zinc-950/70 border border-zinc-800 hover:border-cyan-500/50 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="font-bold text-white text-sm block">{p.name}</span>
                      <p className="text-zinc-400 text-xs mt-1">Authorized free VOD stream</p>
                    </div>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                    >
                      <span>Stream on {p.name}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hasAnyVerifiedStreaming && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-xs text-amber-200/90">
              <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                Direct regional streaming links may vary by country. Check official sources below for regional availability.
              </div>
            </div>
          )}

          {/* Source Citations */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800 text-xs">
            {(encyclopedia?.sourceLinks || anime.sourceLinks || []).map((s, idx) => (
              <a
                key={`${s.url}-${idx}`}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-cyan-300 hover:border-cyan-500/40"
              >
                <span>{s.title}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 11. Frequently Asked Questions */}
      {showSection('full') && (
        <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions about {anime.title}</span>
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={i} className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full text-left p-4 flex items-center justify-between gap-4 font-bold text-sm text-zinc-100 hover:text-indigo-300 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-indigo-400' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-zinc-900">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 12. Similar & Related Discovery */}
      <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" />
            <span>Similar &amp; Related Anime to Explore</span>
          </h2>
          <button
            onClick={onNavigateHome}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
          >
            Browse All Anime &rarr;
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          {(anime.similarRecommendations?.length ? anime.similarRecommendations : relatedList).map((item) => (
            <a
              key={item.slug}
              href={`/anime/${item.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnime(item.slug);
              }}
              className="p-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-indigo-500/40 text-zinc-300 hover:text-white text-xs font-semibold transition-all flex flex-col justify-between group"
            >
              <span className="truncate group-hover:text-indigo-300">{item.title}</span>
              <span className="text-[10px] text-zinc-500 group-hover:text-cyan-400 mt-1.5">
                {item.year ? `${item.year} · ` : ''}Encyclopedia &rarr;
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Lightbox Overlay */}
      {activeLightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="flex items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="text-sm sm:text-base font-bold">{activeLightbox.title}</h3>
              <p className="text-xs text-zinc-400">
                {activeLightbox.resolutionLabel} &middot; {activeLightbox.attribution}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center relative my-4" onClick={(e) => e.stopPropagation()}>
            {filteredWallpapers.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((p) => (p === null ? 0 : (p - 1 + filteredWallpapers.length) % filteredWallpapers.length))
                }
                className="absolute left-3 p-3 rounded-full bg-black/70 text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <img
              src={activeLightbox.url}
              alt={activeLightbox.altText}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] max-w-full object-contain rounded-xl"
            />
            {filteredWallpapers.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIdx((p) => (p === null ? 0 : (p + 1) % filteredWallpapers.length))}
                className="absolute right-3 p-3 rounded-full bg-black/70 text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
