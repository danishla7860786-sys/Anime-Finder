import React, { useState, useMemo } from 'react';
import Markdown from 'react-markdown';
import { SearchTurn, UserAccount, VerifiedAnimeItem } from '../types';
import { AnimeCard } from './AnimeCard';
import { ComparisonTable } from './ComparisonTable';
import { toAnimeSlug } from '../utils/slug';
import { getYouTubeTrailerId } from '../utils/watchLinks';
import {
  User,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  XCircle,
  RotateCcw,
  Search,
  Scale,
  Lock,
  ArrowRight,
  UserPlus,
  ChevronDown,
  Share2,
  Check,
  MessageSquare,
  Zap,
  Play,
  Layers,
  LayoutGrid,
  ExternalLink,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';

interface ChatTurnViewProps {
  turn: SearchTurn;
  turnIndex: number;
  isUserLoggedIn: boolean;
  isFirstTurnAndGuest: boolean;
  favorites: string[];
  watched: string[];
  userProfilePicture?: string | null;
  userName?: string | null;
  onRetry?: (query: string, turnId: string) => void;
  onFollowUpClick?: (promptText: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onToggleFavorite: (animeId: string) => void;
  onToggleWatched: (animeId: string) => void;
  onRefreshPlatformCheck: (title: string) => Promise<void>;
  onOpenTrailer?: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
  onOpenDetail?: (anime: VerifiedAnimeItem) => void;
}

export const ChatTurnView: React.FC<ChatTurnViewProps> = ({
  turn,
  turnIndex,
  isUserLoggedIn,
  isFirstTurnAndGuest,
  favorites,
  watched,
  userProfilePicture,
  userName,
  onRetry,
  onFollowUpClick,
  onOpenAuth,
  onToggleFavorite,
  onToggleWatched,
  onRefreshPlatformCheck,
  onOpenTrailer,
  onOpenDetail,
}) => {
  const [visibleCount, setVisibleCount] = useState(10);
  const [viewMode, setViewMode] = useState<'detailed' | 'grid'>('detailed');
  const [sortBy, setSortBy] = useState<'match' | 'rating' | 'newest' | 'oldest' | 'episodes' | 'name'>('match');
  const [copied, setCopied] = useState(false);
  const [brokenWpUrls, setBrokenWpUrls] = useState<Record<string, boolean>>({});

  const handleShare = async () => {
    const textToShare = `Anime Finder Search: "${turn.query}"\n\nAI Answer:\n${turn.answer}\n\n${
      turn.animeResults?.length ? 'Top Matches: ' + turn.animeResults.map(a => `${a.title} (${a.episodes})`).join(', ') : ''
    }\n\nShared via AnimeFinder Engine (${window.location.origin})`;

    try {
      await navigator.clipboard.writeText(textToShare);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {}
  };

  const isSearchMode = turn.mode === 'search';
  const isNotFound = turn.verificationStatus === 'NOT_FOUND';
  const isError = turn.verificationStatus === 'ERROR' || turn.verificationStatus === 'VERIFICATION_ERROR';
  const isComparison = turn.isComparison && (turn.comparisonAnime?.length || turn.animeResults?.length || 0) >= 2;
  const comparedList = turn.comparisonAnime || (turn.animeResults?.length >= 2 ? turn.animeResults : []);

  const sortedResults = useMemo(() => {
    if (!turn.animeResults) return [];
    const results = [...turn.animeResults];
    switch (sortBy) {
      case 'rating':
        return results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'newest':
        return results.sort((a, b) => (b.year || 0) - (a.year || 0));
      case 'oldest':
        return results.sort((a, b) => {
          if (!a.year) return 1;
          if (!b.year) return -1;
          return a.year - b.year;
        });
      case 'episodes':
        return results.sort((a, b) => {
          const epA = parseInt(String(a.episodes).replace(/\D/g, '')) || 0;
          const epB = parseInt(String(b.episodes).replace(/\D/g, '')) || 0;
          return epB - epA;
        });
      case 'name':
        return results.sort((a, b) => a.title.localeCompare(b.title));
      case 'match':
      default:
        return results;
    }
  }, [turn.animeResults, sortBy]);

  const visibleResults = sortedResults.slice(0, visibleCount);
  const hasMore = visibleCount < sortedResults.length;

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 10);
  };

  const [loadingText, setLoadingText] = useState("Searching verified anime...");

  React.useEffect(() => {
    if (!turn.loading) return;

    const messages = [
      "Searching verified anime database...",
      "Analyzing criteria and character matches...",
      "Checking episodes, seasons, and release status...",
      "Verifying legal streaming broadcasters..."
    ];
    let index = 0;

    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setLoadingText(messages[index]);
    }, 2000);

    return () => clearInterval(interval);
  }, [turn.loading]);

  return (
    <div id={`turn-${turn.id}`} className="space-y-6 animate-fade-in">
      {/* User Query Bubble with User Profile Picture */}
      <div className="flex items-start justify-end gap-3 max-w-3xl ml-auto">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300" />
          <div className="relative bg-gradient-to-br from-indigo-950/90 via-slate-900 to-slate-950 text-white px-5 py-4 rounded-2xl rounded-tr-sm shadow-xl border border-indigo-500/40 text-sm sm:text-base leading-relaxed">
            <div className="flex items-center gap-2 text-[11px] text-cyan-300 uppercase tracking-wider font-bold mb-1.5">
              {isComparison ? (
                <Scale className="w-3.5 h-3.5 text-amber-300" />
              ) : isSearchMode ? (
                <Search className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>
                {isComparison
                  ? 'Anime Comparison Query'
                  : isSearchMode
                  ? 'Exact Anime Search'
                  : 'AI Smart Discovery'}
              </span>
              <span className="text-zinc-400 font-normal ml-auto text-[10px]">{turn.timestamp}</span>
            </div>
            <p className="font-medium text-zinc-100">{turn.query}</p>
          </div>
        </div>

        {/* User Avatar DP */}
        <div
          onClick={() => {
            if (!isUserLoggedIn) {
              onOpenAuth('login');
            }
          }}
          className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 border-2 border-indigo-400/60 overflow-hidden flex items-center justify-center flex-shrink-0 text-white shadow-xl shadow-indigo-600/30 cursor-pointer hover:border-indigo-300 transition-all"
          title={userProfilePicture ? `${userName || 'User'} (Your Avatar)` : "Upload or set your avatar"}
        >
          {userProfilePicture ? (
            <img src={userProfilePicture} alt={userName || 'User'} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-600 to-purple-800 flex items-center justify-center font-bold text-xs text-indigo-100">
              {userName && userName !== 'Guest' && userName !== 'You' ? (
                userName.charAt(0).toUpperCase()
              ) : (
                <User className="w-4 h-4 text-indigo-200" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Verification & AI Result Section with AI Avatar */}
      <div className="flex items-start gap-3.5 max-w-4xl mr-auto w-full">
        {/* AI Assistant Avatar */}
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0 text-white shadow-lg shadow-cyan-500/30 border border-cyan-400/30">
          {isComparison ? <Scale className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
        </div>

        <div className="flex-1 space-y-4 min-w-0">
          {/* AI / Verification Answer Box */}
          <div className="bg-slate-950/90 border border-indigo-950/60 rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            {/* Ambient background glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
                <div className="p-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <span>
                  {isComparison ? 'AI Comparison & Grounded Analysis' : 'AI Verified Response'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {!turn.loading && !isNotFound && !isError && (
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-zinc-300 hover:text-white border border-zinc-700/80 transition-all cursor-pointer shadow-md"
                    title="Copy search result and summary to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Share Result</span>
                      </>
                    )}
                  </button>
                )}

                {turn.verificationStatus && (
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border shadow-md ${
                      turn.verificationStatus === 'SUCCESS'
                        ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50'
                        : turn.verificationStatus === 'PARTIAL_RESULT'
                        ? 'bg-amber-950/90 text-amber-300 border-amber-500/50'
                        : 'bg-rose-950/90 text-rose-300 border-rose-500/50'
                    }`}
                  >
                    {turn.verificationStatus === 'SUCCESS'
                      ? 'VERIFIED ✅'
                      : turn.verificationStatus === 'PARTIAL_RESULT'
                      ? 'PARTIAL ⚠️'
                      : 'NOT FOUND ❌'}
                  </span>
                )}
              </div>
            </div>

            {/* Loading State */}
            {turn.loading ? (
              <div className="py-8 space-y-3">
                <div className="flex items-center gap-3 text-cyan-300">
                  <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <span className="font-bold text-sm sm:text-base transition-opacity duration-300">
                    {loadingText}
                  </span>
                </div>
                <div className="text-xs text-zinc-400 pl-9 space-y-1.5 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    <span>Cross-checking MyAnimeList &amp; AniList databases</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    <span>Verifying Crunchyroll, Netflix, and Hulu legal streaming availability</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>Ensuring accurate poster artwork and official trailers</span>
                  </div>
                </div>
              </div>
            ) : isNotFound ? (
              /* Not Found State */
              <div className="py-4 space-y-3 text-zinc-300">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-sm sm:text-base">
                  <XCircle className="w-5 h-5 flex-shrink-0" />
                  <span>Anime not found or could not be verified.</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  We could not find an official anime matching <strong className="text-white">"{turn.query}"</strong>.
                  Please double-check the spelling or try searching for popular series like <span className="text-indigo-300 font-semibold">Naruto</span>, <span className="text-indigo-300 font-semibold">One Piece</span>, <span className="text-indigo-300 font-semibold">Solo Leveling</span>, or <span className="text-indigo-300 font-semibold">Attack on Titan</span>.
                </p>
                {onRetry && (
                  <button
                    type="button"
                    onClick={() => onRetry(turn.query, turn.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition-all cursor-pointer border border-zinc-700 shadow-md"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Retry Search</span>
                  </button>
                )}
              </div>
            ) : isError ? (
              /* Error State */
              <div className="py-4 space-y-3 text-zinc-300">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-sm sm:text-base">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>Verification service temporarily unavailable</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  {turn.answer || 'An unexpected error occurred while processing your request.'}
                </p>
                {onRetry && (
                  <button
                    type="button"
                    onClick={() => onRetry(turn.query, turn.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all cursor-pointer shadow-md"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            ) : (
              /* Success Markdown Answer */
              <div className="space-y-4">
                <div className="prose prose-invert max-w-none text-zinc-200 text-sm sm:text-base leading-relaxed space-y-3">
                  <Markdown>{turn.answer}</Markdown>
                </div>

                {/* Live Source Citations & Last Updated Freshness */}
                {((turn.sourceLinks && turn.sourceLinks.length > 0) || turn.lastUpdated) && (
                  <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                    {turn.sourceLinks && turn.sourceLinks.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-zinc-500">Sources:</span>
                        {turn.sourceLinks.slice(0, 6).map((src, sIdx) => (
                          <a
                            key={`${src.url}-${sIdx}`}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-zinc-700/80 text-indigo-300 hover:text-indigo-200 transition-colors max-w-[200px] truncate"
                            title={src.title}
                          >
                            <span className="truncate">{src.title}</span>
                            <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                          </a>
                        ))}
                      </div>
                    )}
                    {turn.lastUpdated && (
                      <div className="inline-flex items-center gap-1 text-zinc-500 ml-auto">
                        <Clock className="w-3 h-3" />
                        <span>Updated: {turn.lastUpdated.split('T')[0]}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive Follow-Up Suggestions */}
                {turn.followUpSuggestions && turn.followUpSuggestions.length > 0 && onFollowUpClick && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {turn.followUpSuggestions.slice(0, 4).map((suggestion, fIdx) => (
                      <button
                        type="button"
                        key={`${suggestion}-${fIdx}`}
                        onClick={() => onFollowUpClick(suggestion)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-500/30 hover:border-indigo-400/60 text-xs font-medium text-indigo-200 hover:text-white transition-all cursor-pointer text-left"
                      >
                        <MessageSquare className="w-3 h-3 text-indigo-400 flex-shrink-0" />
                        <span>{suggestion}</span>
                        <ArrowRight className="w-3 h-3 text-indigo-400 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Guest First-Question CTA Banner */}
          {isFirstTurnAndGuest && !isUserLoggedIn && !turn.loading && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/40 p-5 shadow-2xl">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-purple-600/20 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span>Unlock Unlimited Anime Discovery</span>
                  </div>
                  <h4 className="text-base font-black text-white">You've used your free guest question!</h4>
                  <p className="text-xs text-zinc-300">
                    Create a free account to unlock unlimited searches, save watchlist favorites, and get real-time episode alerts.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup')}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Sign Up Free</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-zinc-200 font-bold text-xs border border-zinc-700 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Log In</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Comparison View Table */}
          {isComparison && comparedList.length >= 2 && !turn.loading && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
                <Scale className="w-4 h-4 text-amber-400" />
                <span>Side-by-Side Anime Comparison Matrix</span>
              </div>
              <ComparisonTable animeList={comparedList} />
            </div>
          )}

          {/* Verified Wallpapers Preview (when user asks for wallpapers/artwork) */}
          {!turn.loading && turn.wallpaperResults && turn.wallpaperResults.filter((w) => !brokenWpUrls[w.url]).length > 0 && (
            <div className="space-y-3 pt-2 bg-slate-950/85 border border-zinc-800 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  <span>Verified Artwork &amp; Wallpapers ({turn.wallpaperResults.filter((w) => !brokenWpUrls[w.url]).length})</span>
                </div>
                {turn.animeResults?.[0]?.title && (
                  <a
                    href={`/anime/${toAnimeSlug(turn.animeResults[0].title)}/wallpapers`}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                  >
                    Open Full Wallpaper Gallery &rarr;
                  </a>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {turn.wallpaperResults
                  .filter((w) => !brokenWpUrls[w.url])
                  .slice(0, 6)
                  .map((wp) => (
                    <a
                      key={wp.id}
                      href={wp.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 transition-all group"
                    >
                      <div className="aspect-video bg-zinc-950 overflow-hidden">
                        <img
                          src={wp.previewUrl || wp.url}
                          alt={wp.altText}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={() => setBrokenWpUrls((prev) => ({ ...prev, [wp.url]: true }))}
                        />
                      </div>
                      <div className="p-2.5 text-[11px]">
                        <div className="font-semibold text-cyan-300 truncate">{wp.resolutionLabel}</div>
                        <div className="text-zinc-400 truncate">{wp.attribution}</div>
                      </div>
                    </a>
                  ))}
              </div>
            </div>
          )}

          {/* Full Detailed List or Grid of Verified Anime Results */}
          {!turn.loading && turn.animeResults && turn.animeResults.length > 0 && !isComparison && (
            <div className="space-y-4 pt-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/80 border border-zinc-800/80 p-3.5 rounded-2xl">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Verified Anime Results ({turn.animeResults.length})
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      {viewMode === 'detailed'
                        ? 'Full detailed entries with official synopses, streaming platforms, Hindi/English dubs & trailers'
                        : 'Visual poster cards with quick details and trailers'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  {/* View Mode Toggle: Detailed vs Grid */}
                  <div className="flex items-center bg-slate-900 border border-zinc-700/80 p-0.5 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setViewMode('detailed')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        viewMode === 'detailed'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                      title="Show full long detail cards with synopsis & streaming platforms"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Full Details</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        viewMode === 'grid'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                      title="Show compact grid"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grid</span>
                    </button>
                  </div>

                  {/* Sorting Dropdown */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-zinc-400">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-slate-900 border border-zinc-700 text-white text-xs font-semibold rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="match">Best Match</option>
                      <option value="rating">Highest Rating</option>
                      <option value="newest">Newest Year</option>
                      <option value="oldest">Oldest Year</option>
                      <option value="episodes">Most Episodes</option>
                      <option value="name">Title (A-Z)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* View 1: Full Detailed List (Default - Labi sari full detail) */}
              {viewMode === 'detailed' ? (
                <div className="space-y-4">
                  {visibleResults.map((anime) => {
                    const cardSlug = toAnimeSlug(anime.title);
                    const cardId = String(anime.id || cardSlug);
                    return (
                      <AnimeCard
                        key={cardId}
                        id={cardId}
                        anime={anime}
                        isFavorited={favorites.includes(cardId)}
                        isWatched={watched.includes(cardId)}
                        onToggleFavorite={onToggleFavorite}
                        onToggleWatched={onToggleWatched}
                        onRefreshPlatformCheck={onRefreshPlatformCheck}
                        onOpenTrailer={onOpenTrailer}
                        onOpenDetail={onOpenDetail}
                      />
                    );
                  })}
                </div>
              ) : (
                /* View 2: Responsive Grid View */
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {visibleResults.map((anime) => {
                    const cardSlug = toAnimeSlug(anime.title);
                    const cardId = String(anime.id || cardSlug);
                    const ratingVal = anime.rating || 8.5;
                    const yearVal = anime.year || 2024;
                    const ytid = getYouTubeTrailerId(anime);
                    const hasTrailer = Boolean(ytid);

                    return (
                      <div
                        key={cardId}
                        className="group bg-slate-900/90 border border-zinc-800 hover:border-indigo-500/60 rounded-2xl overflow-hidden shadow-xl transition-all hover:bg-slate-900 flex flex-col"
                      >
                        {/* Real Anime Poster */}
                        <div
                          onClick={() => onOpenDetail && onOpenDetail(anime)}
                          className="relative w-full aspect-[2/3] overflow-hidden bg-slate-950 cursor-pointer"
                          title={`View ${anime.title} details`}
                        >
                          {anime.poster ? (
                            <img
                              src={anime.poster}
                              alt={anime.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs">No Image</div>
                          )}
                          <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-amber-300 border border-amber-500/30 flex items-center gap-1">
                            <span>★ {ratingVal}</span>
                          </div>
                        </div>

                        {/* Anime Title & Actions */}
                        <div className="p-3 flex-1 flex flex-col justify-between">
                          <div
                            onClick={() => onOpenDetail && onOpenDetail(anime)}
                            className="cursor-pointer"
                          >
                            <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                              {anime.title}
                            </h4>
                            <p className="text-[11px] text-zinc-400 mt-0.5 font-medium">
                              {yearVal}
                            </p>
                          </div>
                          
                          <div className="pt-3 flex items-center gap-1.5">
                            {onOpenDetail && (
                              <button
                                type="button"
                                onClick={() => onOpenDetail(anime)}
                                className="flex-1 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] shadow-md shadow-indigo-600/30 transition-all cursor-pointer text-center"
                              >
                                Details
                              </button>
                            )}
                            {hasTrailer && onOpenTrailer && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenTrailer(
                                    ytid,
                                    `https://www.youtube.com/embed/${ytid}`,
                                    `${anime.title} Official Trailer`
                                  );
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-bold text-[11px] transition-all cursor-pointer flex items-center gap-1"
                                title="Play Official Trailer"
                              >
                                <Play className="w-3 h-3 fill-amber-300" />
                                <span className="hidden sm:inline">Trailer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Load More Button */}
              {hasMore && (
                <div className="flex justify-center pt-3">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-zinc-200 hover:text-white font-bold text-xs border border-zinc-700 transition-all cursor-pointer shadow-md"
                  >
                    <span>Load More Results ({sortedResults.length - visibleCount} remaining)</span>
                    <ChevronDown className="w-4 h-4 text-indigo-400" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
