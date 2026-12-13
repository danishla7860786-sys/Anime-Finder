import React, { useState, useRef, useEffect } from 'react';
import { SearchTurn, VerifiedAnimeItem, VerificationStatus, ChatMessageContext, UserAccount } from './types';
import { ChatTurnView } from './components/ChatTurnView';
import { AuthModal } from './components/AuthModal';
import { AccountModal } from './components/AccountModal';
import { NewAnimeDashboard } from './components/NewAnimeDashboard';
import { ComingSoonSection } from './components/ComingSoonSection';
import { SEOContent } from './components/SEOContent';
import { AnimeFinderLogo } from './components/AnimeFinderLogo';
import { TrailerModal } from './components/TrailerModal';
import { AnimeDetailModal } from './components/AnimeDetailModal';
import { AnimeDetailPage } from './components/AnimeDetailPage';
import { AnimeWallpapersPage } from './components/AnimeWallpapersPage';
import { WhereToWatchPage } from './components/WhereToWatchPage';
import { TrackerWatchlistPage } from './components/TrackerWatchlistPage';
import { PlatformComparisonPage } from './components/PlatformComparisonPage';
import { AnimeTrailersPage } from './components/AnimeTrailersPage';
import { AnimeRecommendationsPage } from './components/AnimeRecommendationsPage';
import { AutoAnimeGallery, VERIFIED_20_ANIME_GALLERY } from './components/AutoAnimeGallery';
import { AnimeScreenshotSearchPage } from './components/AnimeScreenshotSearchPage';
import { AnimeSearchPage } from './components/AnimeSearchPage';
import { AnimeIdentificationToolsPage } from './components/AnimeIdentificationToolsPage';
import { AnimeToolsHubPage } from './components/AnimeToolsHubPage';
import { GenreBar } from './components/GenreBar';
import { HomePage } from './components/HomePage';
import { ChatPage } from './components/ChatPage';
import { Navbar } from './components/Navbar';
import { toAnimeSlug } from './utils/slug';
import { updateWatchlistItem, removeFromWatchlist } from './services/firebaseService';
import {
  Sparkles,
  Search,
  ArrowRight,
  RotateCcw,
  Clock,
  Calendar,
  Trash2,
  HelpCircle,
  ShieldCheck,
  CheckCircle2,
  X,
  Scale,
  MessageSquare,
  User,
  Bookmark,
  LogOut,
  Lock,
  Mic,
  MicOff,
  ExternalLink,
} from 'lucide-react';

const POPULAR_QUESTIONS = [
  { label: 'Romance comedy anime under 24 episodes', category: 'Smart Filter' },
  { label: '100 Girlfriends jaisi funny romance anime batao jo 30 episodes se kam ho', category: 'Smart Filter' },
  { label: 'Hindi dubbed action anime with less than 50 episodes', category: 'Hindi Dub' },
  { label: 'One Piece kahan available hai?', category: 'Where to Watch' },
  { label: 'Attack on Titan ke all seasons aur episodes batao', category: 'Seasons' },
  { label: 'Naruto vs One Piece mein konsa zyada long hai?', category: 'Compare' },
  { label: 'Short fantasy anime with 1 season', category: 'Smart Filter' },
  { label: 'Demon Slayer MovieBox aur AnimeXStream par hai?', category: 'Platform Check' },
];

const EXAMPLE_SEARCH_TITLES = [
  'One Piece',
  'Naruto',
  'Attack on Titan',
  'Demon Slayer: Kimetsu no Yaiba',
  'Jujutsu Kaisen',
  'Solo Leveling',
  'Death Note',
  'Frieren: Beyond Journey\'s End',
  'The 100 Girlfriends',
  'Kaguya-sama: Love Is War',
  'Horimiya',
  'Spy x Family',
];

const RECENT_SEARCHES_KEY = 'animefinder_recent_searches_v4';
const AUTH_USER_KEY = 'animefinder_auth_user_v4';
const GUEST_QUERY_COUNT_KEY = 'animefinder_guest_query_count_v4';
const ANIME_FINDER_FAVS_KEY = 'anime_finder_favorites_v4';
const LANGUAGE_PREF_KEY = 'animefinder_language_pref_v4';

export const LANGUAGES = [
  { code: 'auto', name: 'Auto Detect', native: '🌍 Auto Detect' },
  { code: 'en', name: 'English', native: '🇬🇧 English' },
  { code: 'ur', name: 'Urdu', native: '🇵🇰 اردو' },
  { code: 'hi', name: 'Hindi', native: '🇮🇳 हिन्दी' },
  { code: 'ar', name: 'Arabic', native: '🇸🇦 العربية' },
  { code: 'bn', name: 'Bengali', native: '🇧🇩 বাংলা' },
  { code: 'zh', name: 'Chinese', native: '🇨🇳 中文' },
  { code: 'ja', name: 'Japanese', native: '🇯🇵 日本語' },
  { code: 'ko', name: 'Korean', native: '🇰🇷 한국어' },
  { code: 'es', name: 'Spanish', native: '🇪🇸 Español' },
  { code: 'fr', name: 'French', native: '🇫🇷 Français' },
  { code: 'de', name: 'German', native: '🇩🇪 Deutsch' },
  { code: 'pt', name: 'Portuguese', native: '🇧🇷 Português' },
  { code: 'ru', name: 'Russian', native: '🇷🇺 Русский' },
  { code: 'tr', name: 'Turkish', native: '🇹🇷 Türkçe' },
  { code: 'id', name: 'Indonesian', native: '🇮🇩 Bahasa Indonesia' },
  { code: 'ms', name: 'Malay', native: '🇲🇾 Bahasa Melayu' },
  { code: 'th', name: 'Thai', native: '🇹🇭 ไทย' },
  { code: 'vi', name: 'Vietnamese', native: '🇻🇳 Tiếng Việt' },
  { code: 'it', name: 'Italian', native: '🇮🇹 Italiano' },
  { code: 'nl', name: 'Dutch', native: '🇳🇱 Nederlands' },
  { code: 'pl', name: 'Polish', native: '🇵🇱 Polski' },
  { code: 'uk', name: 'Ukrainian', native: '🇺🇦 Українська' },
  { code: 'fa', name: 'Persian', native: '🇮🇷 فارسی' },
  { code: 'pa', name: 'Punjabi', native: '🇵🇰 ਪੰਜਾਬੀ' },
  { code: 'ta', name: 'Tamil', native: '🇮🇳 தமிழ்' },
  { code: 'te', name: 'Telugu', native: '🇮🇳 తెలుగు' },
  { code: 'mr', name: 'Marathi', native: '🇮🇳 मराठी' },
  { code: 'gu', name: 'Gujarati', native: '🇮🇳 ગુજરાતી' },
];

export function App() {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [history, setHistory] = useState<SearchTurn[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
    return localStorage.getItem(LANGUAGE_PREF_KEY) || 'auto';
  });

  useEffect(() => {
    localStorage.setItem(LANGUAGE_PREF_KEY, selectedLanguage);
  }, [selectedLanguage]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Authentication & User State
  const [user, setUser] = useState<UserAccount | null>(null);
  const [guestCount, setGuestCount] = useState<number>(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authTitlePrompt, setAuthTitlePrompt] = useState<string | undefined>(undefined);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [watched, setWatched] = useState<string[]>([]);
  const [activeHomeTab, setActiveHomeTab] = useState<'search' | 'new_anime' | 'coming_soon'>('search');
  const [recentFilter, setRecentFilter] = useState<'All' | 'Streaming Checks' | 'Recommendations'>('All');
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  // SPA URL & History Routing State for SEO Detail Pages
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return typeof window !== 'undefined' ? window.location.pathname : '/';
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToAnime = (slug: string) => {
    const targetUrl = `/anime/${slug}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    setCurrentPath(targetUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToWallpapers = (slug: string) => {
    const targetUrl = `/anime/${slug}/wallpapers`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    setCurrentPath(targetUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    setCurrentPath('/');
    document.title = 'Anime Finder – Discover Anime, Recommendations & New Series';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToChat = () => {
    console.log('[Debug] navigateToChat called');
    window.history.pushState(null, '', '/chat');
    setCurrentPath('/chat');
    document.title = 'Anime Stream AI Chat – ChatGPT Inspired Assistant';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToWhereToWatch = () => {
    if (window.location.pathname !== '/where-to-watch-anime') {
      window.history.pushState(null, '', '/where-to-watch-anime');
    }
    setCurrentPath('/where-to-watch-anime');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToTrackerWatchlist = () => {
    if (window.location.pathname !== '/anime-tracker-watchlist') {
      window.history.pushState(null, '', '/anime-tracker-watchlist');
    }
    setCurrentPath('/anime-tracker-watchlist');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPlatformComparison = () => {
    if (window.location.pathname !== '/anime-platforms-comparison') {
      window.history.pushState(null, '', '/anime-platforms-comparison');
    }
    setCurrentPath('/anime-platforms-comparison');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToNewAnime = () => {
    if (window.location.pathname !== '/new-anime') {
      window.history.pushState(null, '', '/new-anime');
    }
    setCurrentPath('/new-anime');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToUpcomingAnime = () => {
    if (window.location.pathname !== '/upcoming-anime') {
      window.history.pushState(null, '', '/upcoming-anime');
    }
    setCurrentPath('/upcoming-anime');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAnimeTrailers = () => {
    if (window.location.pathname !== '/anime-trailers') {
      window.history.pushState(null, '', '/anime-trailers');
    }
    setCurrentPath('/anime-trailers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAnimeRecommendations = () => {
    if (window.location.pathname !== '/anime-recommendations') {
      window.history.pushState(null, '', '/anime-recommendations');
    }
    setCurrentPath('/anime-recommendations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToScreenshotSearch = () => {
    if (window.location.pathname !== '/anime-screenshot-search') {
      window.history.pushState(null, '', '/anime-screenshot-search');
    }
    setCurrentPath('/anime-screenshot-search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSearch = () => {
    if (window.location.pathname !== '/anime-search') {
      window.history.pushState(null, '', '/anime-search');
    }
    setCurrentPath('/anime-search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToIdentificationTools = () => {
    if (window.location.pathname !== '/anime-identification-tools') {
      window.history.pushState(null, '', '/anime-identification-tools');
    }
    setCurrentPath('/anime-identification-tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAnimeTools = (toolName?: string) => {
    const targetPath = toolName ? `/anime-tools/${toolName}` : '/anime-tools';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setCurrentPath(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const wallpaperSlugMatch = currentPath.match(/^\/anime\/([a-zA-Z0-9_-]+)\/wallpapers/);
  const currentWallpaperSlug = wallpaperSlugMatch ? wallpaperSlugMatch[1] : null;

  const animeSlugMatch = !currentWallpaperSlug ? currentPath.match(/^\/anime\/([a-zA-Z0-9_-]+)/) : null;
  const currentAnimeSlug = animeSlugMatch ? animeSlugMatch[1] : null;

  // Trailer Modal State & Handler
  const [activeTrailerId, setActiveTrailerId] = useState<string | null>(null);
  const [activeTrailerEmbedUrl, setActiveTrailerEmbedUrl] = useState<string | null>(null);
  const [activeTrailerTitle, setActiveTrailerTitle] = useState<string>('Official Anime Trailer');

  // Detail Modal State
  const [activeDetailAnime, setActiveDetailAnime] = useState<VerifiedAnimeItem | null>(null);

  const handleOpenTrailer = (videoId?: string | null, embedUrl?: string | null, title?: string) => {
    setActiveTrailerId(videoId || null);
    setActiveTrailerEmbedUrl(embedUrl || null);
    if (title) setActiveTrailerTitle(title);
  };

  const handleVoiceSearch = async () => {
    if (isListening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsListening(false);
        setIsTranscribing(true);
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          try {
            const base64Data = (reader.result as string).split(',')[1];
            const res = await fetch('/api/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ audio: base64Data, mimeType: 'audio/webm' }),
            });
            const parsed = await safeParseJsonResponse(res);
            const data = parsed.data;
            if (res.ok && data?.text) {
              const transcribed = data.text.trim();
              setQuery(transcribed);
              if (transcribed) {
                executeAction(transcribed);
              }
            } else {
              alert(data?.error || 'Audio transcription failed.');
            }
          } catch (err) {
            console.warn('Transcription network note:', err);
            alert('Failed to connect to audio transcription service.');
          } finally {
            setIsTranscribing(false);
            stream.getTracks().forEach((track) => track.stop());
          }
        };
      };

      recorder.start();
      setIsListening(true);

      // Auto-stop recording after 6 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 6000);
    } catch (err: any) {
      console.log('Microphone access note:', err?.message || err);
      setIsListening(false);
      setIsTranscribing(false);
    }
  };

  const inputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load user session & guest question counter on mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setFavorites(parsed.favorites || []);
      } else {
        const savedFavs = localStorage.getItem(ANIME_FINDER_FAVS_KEY);
        if (savedFavs) {
          setFavorites(JSON.parse(savedFavs));
        }
      }

      const savedGuestCount = sessionStorage.getItem(GUEST_QUERY_COUNT_KEY);
      if (savedGuestCount) {
        setGuestCount(parseInt(savedGuestCount, 10));
      }

      const savedRecent = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (savedRecent) {
        setRecentSearches(JSON.parse(savedRecent));
      }

      const savedWatched = localStorage.getItem('anime_finder_watched_v4');
      if (savedWatched) {
        setWatched(JSON.parse(savedWatched));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Suggestions search on query change
  useEffect(() => {
    if (query.trim().length > 1) {
      fetch(`/api/suggestions?q=${encodeURIComponent(query.trim())}`, {
        headers: { Accept: 'application/json' },
      })
        .then((res) => safeParseJsonResponse(res))
        .then((parsed) => {
          if (parsed.ok && Array.isArray(parsed.data?.suggestions)) {
            setSuggestions(parsed.data.suggestions);
          }
        })
        .catch(() => {});
    } else {
      setSuggestions([]);
    }
  }, [query]);

  // Auto focus input
  useEffect(() => {
    inputRef.current?.focus();
  }, [history.length]);

  // Auto scroll down when new turn arrives
  useEffect(() => {
    if (history.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history, loading]);

  const saveRecentSearch = (term: string) => {
    try {
      const updated = [term, ...recentSearches.filter((s) => s.toLowerCase() !== term.toLowerCase())].slice(0, 8);
      setRecentSearches(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch (e) {}
  };

  const getSearchCategory = (term: string): 'Streaming Checks' | 'Recommendations' => {
    const lower = term.toLowerCase();
    if (lower.includes('kahan') || lower.includes('available') || lower.includes('watch') || lower.includes('stream') || lower.includes('netflix') || lower.includes('crunchyroll') || lower.includes('moviebox') || lower.includes('animexstream') || lower.includes('par hai') || lower.includes('kahan hai')) {
      return 'Streaming Checks';
    }
    return 'Recommendations';
  };

  const filteredRecentSearches = recentSearches.filter((term) => {
    if (recentFilter === 'All') return true;
    return getSearchCategory(term) === recentFilter;
  });

  const handleAuthSuccess = (authenticatedUser: UserAccount) => {
    setUser(authenticatedUser);
    setFavorites(authenticatedUser.favorites || []);
    try {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authenticatedUser));
    } catch (e) {}
  };

  const handleLogout = () => {
    setUser(null);
    setFavorites([]);
    try {
      localStorage.removeItem(AUTH_USER_KEY);
      localStorage.removeItem('animefinder_is_demo');
      localStorage.removeItem('animefinder_demo_messages_used');
    } catch (e) {}
  };

  const handleToggleFavorite = async (animeId: string) => {
    // Toggle locally for all users (guests and logged in)
    const isFav = favorites.includes(animeId);
    const newFavs = isFav ? favorites.filter((id) => id !== animeId) : [...favorites, animeId];
    setFavorites(newFavs);

    try {
      localStorage.setItem(ANIME_FINDER_FAVS_KEY, JSON.stringify(newFavs));
    } catch (e) {}

    if (user) {
      if (isFav) {
        await removeFromWatchlist(user.id, animeId);
      } else {
        await updateWatchlistItem(user.id, animeId, { favorite: true });
      }

      const updatedUser = { ...user, favorites: newFavs };
      setUser(updatedUser);
      try {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));
      } catch (e) {}
    }
  };

  const handleRefreshPlatformCheck = async (title: string) => {
    try {
      const res = await fetch('/api/platform-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ title }),
      });
      const parsed = await safeParseJsonResponse(res);
      if (res.ok && parsed.data) {
        const data = parsed.data;
        setHistory((prev) =>
          prev.map((turn) => ({
            ...turn,
            animeResults: turn.animeResults.map((anime) => {
              if (anime.title.toLowerCase() === title.toLowerCase()) {
                const existing = anime.platformAvailability?.filter(
                  (p) => p.platform !== 'MovieBox' && p.platform !== 'AnimeXStream'
                ) || [];
                return {
                  ...anime,
                  platformAvailability: [...existing, data.moviebox, data.animexstream],
                };
              }
              return anime;
            }),
          }))
        );
      }
    } catch (e) {
      console.error('Refresh platform check failed', e);
    }
  };

  const handleToggleWatched = (animeId: string) => {
    const isWatched = watched.includes(animeId);
    const newWatched = isWatched ? watched.filter((id) => id !== animeId) : [...watched, animeId];
    setWatched(newWatched);
    // Persist in localStorage for now
    localStorage.setItem('anime_finder_watched_v4', JSON.stringify(newWatched));
  };

  const safeParseJsonResponse = async (
    res: Response
  ): Promise<{ ok: boolean; isHtml: boolean; data: any | null }> => {
    const rawText = await res.text();
    const trimmed = rawText.trimStart();
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isHtml = trimmed.startsWith('<') || contentType.includes('text/html');
    if (isHtml || !trimmed) {
      return { ok: false, isHtml, data: null };
    }
    try {
      const data = JSON.parse(rawText);
      return { ok: res.ok, isHtml: false, data };
    } catch {
      return { ok: false, isHtml: false, data: null };
    }
  };

  const executeAction = async (targetQuery: string, retryTurnId?: string) => {
    console.log('[Debug] executeAction called with:', targetQuery);
    const clean = targetQuery.trim();
    if (!clean || loading) return;

    // =========================================================================
    // FIRST-QUESTION-FREE ACCESS FLOW CHECK & DEMO 2-MESSAGE LIMIT
    // =========================================================================
    const isDemo = Boolean(user?.id?.startsWith('demo_') || localStorage.getItem('animefinder_is_demo') === 'true');
    const demoUsed = parseInt(localStorage.getItem('animefinder_demo_messages_used') || '0', 10);

    if (isDemo && demoUsed >= 2 && !retryTurnId) {
      setAuthTitlePrompt("You've used your 2 free demo messages. Create an account or log in to continue chatting with full access.");
      setAuthModalMode('signup');
      setAuthModalOpen(true);
      return;
    }

    const isUnverifiedUser = user && user.isVerified === false;
    if ((!user || isUnverifiedUser) && !isDemo && guestCount >= 1 && !retryTurnId) {
      // Guest or unverified user has already used their free 1st question!
      setAuthTitlePrompt(isUnverifiedUser
        ? 'Please verify your email address to continue asking questions.'
        : 'Your free question has been used. Please log in or create an account to continue.'
      );
      setAuthModalMode(isUnverifiedUser ? 'login' : 'signup');
      setAuthModalOpen(true);
      return;
    }

    setLoading(true);
    setQuery('');
    setShowSuggestions(false);
    if (!retryTurnId) {
      saveRecentSearch(clean);
    }

    // Track guest question count or demo message count
    if (!retryTurnId) {
      if (isDemo) {
        const nextDemoUsed = demoUsed + 1;
        localStorage.setItem('animefinder_demo_messages_used', String(nextDemoUsed));
      } else if (!user) {
        const nextCount = guestCount + 1;
        setGuestCount(nextCount);
        try {
          sessionStorage.setItem(GUEST_QUERY_COUNT_KEY, String(nextCount));
        } catch (e) {}
      }
    }

    let turnId = retryTurnId || Date.now().toString();
    
    if (retryTurnId) {
      setHistory((prev) => prev.map(turn => turn.id === retryTurnId ? { ...turn, loading: true, error: null, verificationStatus: undefined } : turn));
    } else {
      const newTurn: SearchTurn = {
        id: turnId,
        query: clean,
        mode: 'ask',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        answer: '',
        animeResults: [],
        verificationStatus: undefined,
        loading: true,
      };
      setHistory((prev) => [...prev, newTurn]);
    }

    try {
      const conversationContext: ChatMessageContext[] = [];
      history.forEach(turn => {
        if (turn.id !== turnId) {
          conversationContext.push({
            role: 'user',
            content: turn.query
          });
          if (turn.answer) {
             conversationContext.push({
               role: 'assistant',
               content: turn.answer,
               animeTitles: turn.animeResults?.map(a => a.title)
             });
          }
        }
      });

      console.log(`[Frontend] Sending prompt to /api/recommend:`, clean);
      const sendRecommendRequest = () =>
        fetch('/api/recommend', {
          method: 'POST',
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            prompt: clean,
            mode: 'ask',
            conversationContext,
            selectedLanguage,
          }),
        });

      let res = await sendRecommendRequest();
      let parsed = await safeParseJsonResponse(res);

      // Retry once if proxy/dev server returned an HTML shell during reload/warmup
      if (parsed.isHtml) {
        await new Promise((resolve) => setTimeout(resolve, 900));
        res = await sendRecommendRequest();
        parsed = await safeParseJsonResponse(res);
      }

      console.log(`[Frontend] /api/recommend response status:`, res.status);

      if (!res.ok || !parsed.data) {
        const errData = parsed.data;
        if (errData?.logs && Array.isArray(errData.logs)) {
          errData.logs.forEach((log: string) => console.log(log));
        }
        const errMsg =
          errData?.error ||
          (parsed.isHtml
            ? 'The search service is warming up or temporarily unreachable. Please try your question again.'
            : 'Unable to verify information right now. Please try again.');
        throw new Error(errMsg);
      }

      const data = parsed.data;
      console.log('[Frontend] /api/recommend success payload:', data);
      
      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((log: string) => console.log(log));
      }

      const status: VerificationStatus =
        data.verificationStatus || (data.animeResults?.length > 0 ? 'SUCCESS' : 'NOT_FOUND');

      setHistory((prev) =>
        prev.map((turn) => {
          if (turn.id === turnId) {
            return {
              ...turn,
              answer: data.answer || (status === 'SUCCESS' ? 'Verified official anime information:' : 'Anime not found.'),
              animeResults: (data.animeResults || []) as VerifiedAnimeItem[],
              wallpaperResults: Array.isArray(data.wallpaperResults) ? data.wallpaperResults : undefined,
              isComparison: data.isComparison || false,
              comparisonAnime: data.comparisonAnime || undefined,
              parsedCriteria: data.parsedCriteria,
              isAlternativeMatch: data.isAlternativeMatch || false,
              verificationStatus: status,
              sourceLinks: Array.isArray(data.sourceLinks) ? data.sourceLinks : undefined,
              followUpSuggestions: Array.isArray(data.followUpSuggestions) ? data.followUpSuggestions : undefined,
              lastUpdated: data.lastUpdated || new Date().toISOString(),
              modelUsed: data.modelUsed,
              loading: false,
            };
          }
          return turn;
        })
      );
    } catch (err: any) {
      console.warn('[Frontend] executeAction handled error:', err?.message || err);
      const meaningfulError =
        err?.message && typeof err.message === 'string' && err.message.trim().length > 0 && err.message !== 'Verification service error'
          ? err.message
          : 'Unable to verify information right now. Please try again.';
      setHistory((prev) =>
        prev.map((turn) => {
          if (turn.id === turnId) {
            return {
              ...turn,
              answer: meaningfulError,
              error: meaningfulError,
              animeResults: [],
              verificationStatus: 'ERROR',
              loading: false,
            };
          }
          return turn;
        })
      );
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeAction(query);
  };

  const handleClearConversation = () => {
    setHistory([]);
    setQuery('');
    setShowSuggestions(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Support Google SearchAction parameter (?q=search_term) on initial mount
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const initialSearchTerm = urlParams.get('q');
      if (initialSearchTerm && initialSearchTerm.trim()) {
        executeAction(initialSearchTerm.trim());
      }
    } catch (e) {}
  }, []);

  // Collect all verified anime from history for favorites modal
  const allEncounteredAnime: VerifiedAnimeItem[] = [];
  history.forEach((turn) => {
    turn.animeResults?.forEach((a) => {
      if (!allEncounteredAnime.some((ea) => ea.title.toLowerCase() === a.title.toLowerCase())) {
        allEncounteredAnime.push(a);
      }
    });
  });

  const savedAnimeList = allEncounteredAnime.filter((a) =>
    favorites.includes(String(a.id || a.title))
  );

  const isHomepage = currentPath === '/' || currentPath === '';

  return (
    <div className="min-h-screen bg-[#060813] text-zinc-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white antialiased">
      {/* Background Decorative Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[400px] bg-blue-600/10 blur-[140px] rounded-full" />
        <div className="absolute bottom-0 -left-40 w-[500px] h-[400px] bg-indigo-950/30 blur-[140px] rounded-full" />
      </div>

      {/* Universal Responsive Navbar */}
      <Navbar
        onNavigateHome={() => {
          navigateToHome();
          handleClearConversation();
          setActiveHomeTab('search');
        }}
        onNavigateSearch={navigateToSearch}
        onNavigateNewAnime={navigateToNewAnime}
        onNavigateUpcomingAnime={navigateToUpcomingAnime}
        onNavigateRecommendations={navigateToAnimeRecommendations}
        onNavigateIdentify={navigateToIdentificationTools}
        onNavigateWatchGuides={navigateToWhereToWatch}
        onNavigateTracker={navigateToTrackerWatchlist}
        onNavigateTools={() => navigateToAnimeTools()}
        onNavigateChat={navigateToChat}
        currentPath={currentPath}
        user={user}
        onOpenAuth={(mode) => {
          setAuthTitlePrompt(undefined);
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onOpenAccount={() => setAccountModalOpen(true)}
        favoritesCount={favorites.length}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={setSelectedLanguage}
        onClearConversation={!isHomepage ? handleClearConversation : undefined}
      />

      {/* Main Container */}
      <main
        className={`relative z-10 flex-1 flex flex-col justify-between bg-neutral-950 border-t border-b border-zinc-800 shadow-inner ${
          currentAnimeSlug || currentWallpaperSlug
            ? 'w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8'
            : (isHomepage && history.length === 0) || currentPath.startsWith('/chat')
            ? 'w-full'
            : 'max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8'
        }`}
      >
        {currentWallpaperSlug ? (
          <AnimeWallpapersPage
            slug={currentWallpaperSlug}
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
          />
        ) : currentAnimeSlug ? (
          <AnimeDetailPage
            slug={currentAnimeSlug}
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            onNavigateWallpapers={navigateToWallpapers}
            onFindSimilar={(title) => {
              navigateToHome();
              executeAction(`Anime like ${title}`);
            }}
            onOpenTrailer={handleOpenTrailer}
            user={user}
            watchlist={[]} // Need to manage watchlist state in App.tsx too
            onToggleFavorite={(anime) => handleToggleFavorite(anime.id)}
          />
        ) : currentPath.startsWith('/where-to-watch-anime') ? (
          <WhereToWatchPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            onSearchQuery={(q) => {
              navigateToHome();
              executeAction(q);
            }}
          />
        ) : currentPath.startsWith('/anime-tracker-watchlist') ? (
          <TrackerWatchlistPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            watchedCount={watched.length}
            favoritesCount={favorites.length}
          />
        ) : currentPath.startsWith('/anime-platforms-comparison') ? (
          <PlatformComparisonPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
          />
        ) : currentPath.startsWith('/new-anime') ? (
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={navigateToHome}
                className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer group"
              >
                <span>← Back to Anime Finder</span>
              </button>
            </div>
            <NewAnimeDashboard
              userFavorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        ) : currentPath.startsWith('/anime-tools') ? (
          <div className="flex-1 w-full">
            <AnimeToolsHubPage onNavigateHome={navigateToHome} onNavigateAnime={navigateToAnime} />
          </div>
        ) : currentPath.startsWith('/upcoming-anime') ? (
          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={navigateToHome}
                className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer group"
              >
                <span>← Back to Anime Finder</span>
              </button>
            </div>
            <ComingSoonSection
              onSelectAnime={(anime) => navigateToAnime(toAnimeSlug(anime.title))}
              onOpenTrailer={handleOpenTrailer}
              userFavorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        ) : currentPath.startsWith('/anime-trailers') ? (
          <AnimeTrailersPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            onOpenTrailer={handleOpenTrailer}
          />
        ) : currentPath.startsWith('/anime-recommendations') ? (
          <AnimeRecommendationsPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            onRunSearchPrompt={(prompt) => {
              navigateToHome();
              executeAction(prompt);
            }}
          />
        ) : currentPath.startsWith('/anime-screenshot-search') ? (
          <AnimeScreenshotSearchPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            onNavigateSearch={navigateToSearch}
            onNavigateTools={navigateToIdentificationTools}
          />
        ) : currentPath.startsWith('/anime-search') || currentPath.startsWith('/anime-database-search') ? (
          <AnimeSearchPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            onNavigateTools={navigateToIdentificationTools}
            verifiedAnimeList={VERIFIED_20_ANIME_GALLERY as unknown as VerifiedAnimeItem[]}
          />
        ) : currentPath.startsWith('/anime-tools') ? (
          <AnimeToolsHubPage
            onNavigateHome={navigateToHome}
            onNavigateAnime={navigateToAnime}
            initialTool={currentPath.replace('/anime-tools/', '') || 'hub'}
          />
        ) : currentPath.startsWith('/anime-identification-tools') ? (
          <AnimeIdentificationToolsPage
            onNavigateHome={navigateToHome}
            onNavigateScreenshotSearch={navigateToScreenshotSearch}
            onNavigateSearch={navigateToSearch}
            onNavigateTracker={navigateToTrackerWatchlist}
            onNavigateWhereToWatch={navigateToWhereToWatch}
          />
        ) : isHomepage ? (
          <HomePage
            onNavigateHome={navigateToHome}
            onNavigateSearch={navigateToSearch}
            onNavigateNewAnime={navigateToNewAnime}
            onNavigateUpcomingAnime={navigateToUpcomingAnime}
            onNavigateRecommendations={navigateToAnimeRecommendations}
            onNavigateIdentify={navigateToIdentificationTools}
            onNavigateWatchGuides={navigateToWhereToWatch}
            onNavigateTracker={navigateToTrackerWatchlist}
            onNavigateAnime={navigateToAnime}
            onSearch={(q) => {
              setQuery(q);
              navigateToChat();
              executeAction(q);
            }}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenTrailer={handleOpenTrailer}
            user={user}
            onOpenAuth={(mode) => {
              setAuthTitlePrompt(undefined);
              setAuthModalMode(mode);
              setAuthModalOpen(true);
            }}
            onOpenAccount={() => setAccountModalOpen(true)}
            onNavigateChat={navigateToChat}
          />
        ) : currentPath.startsWith('/chat') ? (
          <ChatPage
            history={history}
            query={query}
            setQuery={setQuery}
            loading={loading}
            onFormSubmit={handleFormSubmit}
            onSubmitPrompt={(promptText) => executeAction(promptText)}
            onRetry={(q, id) => executeAction(q, id)}
            onClearConversation={handleClearConversation}
            user={user}
            favorites={favorites}
            watched={watched}
            onToggleFavorite={handleToggleFavorite}
            onToggleWatched={handleToggleWatched}
            onRefreshPlatformCheck={handleRefreshPlatformCheck}
            onOpenTrailer={handleOpenTrailer}
            onOpenDetail={(anime) => setActiveDetailAnime(anime)}
            onOpenAuth={(mode) => {
              setAuthTitlePrompt(undefined);
              setAuthModalMode(mode);
              setAuthModalOpen(true);
            }}
            onNavigateHome={navigateToHome}
          />
        ) : (
          <div className="space-y-8 pb-32">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={navigateToHome}
                className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer group"
              >
                <span>← Back to Anime Finder</span>
              </button>
            </div>
            {history.map((turn, index) => (
              <ChatTurnView
                key={turn.id}
                turn={turn}
                turnIndex={index}
                isUserLoggedIn={Boolean(user)}
                isFirstTurnAndGuest={index === 0 && !user}
                favorites={favorites}
                watched={watched}
                userProfilePicture={user?.profilePicture || localStorage.getItem('animefinder_user_dp')}
                userName={user?.name || (user?.profilePicture || localStorage.getItem('animefinder_user_dp') ? 'You' : 'Guest')}
                onRetry={(q, id) => executeAction(q, id)}
                onFollowUpClick={(promptText) => executeAction(promptText)}
                onOpenAuth={(mode) => {
                  setAuthTitlePrompt(undefined);
                  setAuthModalMode(mode);
                  setAuthModalOpen(true);
                }}
                onToggleFavorite={handleToggleFavorite}
                onToggleWatched={handleToggleWatched}
                onRefreshPlatformCheck={handleRefreshPlatformCheck}
                onOpenTrailer={handleOpenTrailer}
                onOpenDetail={(anime) => setActiveDetailAnime(anime)}
              />
            ))}
            <div ref={chatEndRef} />
          </div>
        )}

        {/* Sticky Follow-up Search & Question Bar */}
        {!isHomepage && !currentAnimeSlug && !currentWallpaperSlug && !currentPath.startsWith('/chat') && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent z-30">
            <div className="max-w-4xl mx-auto">
              <form onSubmit={handleFormSubmit} className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-300" />
                <div className="relative flex items-center bg-zinc-900/95 border border-zinc-700/80 rounded-2xl shadow-2xl overflow-hidden focus-within:border-indigo-500 transition-colors">
                  <div className="pl-4 text-indigo-400 flex items-center gap-1.5 text-xs font-bold">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <input
                    ref={inputRef}
                    id="sticky-followup-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask follow-up (e.g. 'Iski Hindi dub kis platform par hai?', 'All seasons breakdown do')..."
                    disabled={loading}
                    className="w-full py-3.5 px-3 bg-transparent text-white text-sm placeholder-zinc-500 focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="p-1 text-zinc-400 hover:text-white rounded mr-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="pr-2.5">
                    <button
                      id="sticky-search-submit-btn"
                      type="submit"
                      disabled={!query.trim() || loading}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Ask</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Universal Footer with Search Intent & Discovery Navigation */}
      <footer className="relative z-10 border-t border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md mt-16 text-left">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2">
                <AnimeFinderLogo className="w-6 h-6" />
                <span className="font-black text-white text-base tracking-tight">Anime Finder</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Smart global anime discovery engine, episode progress tracker, and verified legal streaming availability directory.
              </p>
              <div className="text-[11px] text-zinc-500">
                Independent platform. Points strictly to licensed broadcasters.
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Guides &amp; Streaming</h4>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <button onClick={navigateToWhereToWatch} className="text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer text-left">
                    Where to Watch Anime Legally
                  </button>
                </li>
                <li>
                  <button onClick={navigateToTrackerWatchlist} className="text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer text-left">
                    Anime Watchlist &amp; Episode Tracker
                  </button>
                </li>
                <li>
                  <button onClick={navigateToPlatformComparison} className="text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer text-left">
                    Anime Platforms Comparison
                  </button>
                </li>
                <li>
                  <button onClick={() => { navigateToHome(); setActiveHomeTab('new_anime'); }} className="text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer text-left">
                    Seasonal Anime Schedule
                  </button>
                </li>
                <li>
                  <button onClick={() => { navigateToHome(); setActiveHomeTab('coming_soon'); }} className="text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer text-left">
                    Upcoming Anime Calendar
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Popular Anime Guides</h4>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <button onClick={() => navigateToAnime('solo-leveling')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Solo Leveling Streaming Guide
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('demon-slayer-kimetsu-no-yaiba')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Demon Slayer: Kimetsu no Yaiba
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('one-piece')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    One Piece Episodes &amp; Sagas
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('jujutsu-kaisen')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Jujutsu Kaisen Watch Guide
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('dragon-ball')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Dragon Ball &amp; Dragon Ball Z
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Top Shounen &amp; Fantasy</h4>
              <ul className="space-y-1.5 text-xs">
                <li>
                  <button onClick={() => navigateToAnime('attack-on-titan')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Attack on Titan
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('chainsaw-man')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Chainsaw Man
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('bleach')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Bleach: Thousand-Year Blood War
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('frieren-beyond-journeys-end')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Frieren: Beyond Journey's End
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToAnime('naruto')} className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-left">
                    Naruto &amp; Naruto Shippuden
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-zinc-800/80 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 gap-4">
            <p>© {new Date().getFullYear()} Anime Finder (remix-anime-finder-8939.ai.studio). All rights reserved.</p>
            <p className="max-w-xl text-center sm:text-right">
              Anime Finder does not store or stream video files. All trademarks and streaming links belong to their respective licensed rights holders.
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Modal (Login / Sign Up) */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        titlePrompt={authTitlePrompt}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Account / Bookmarks Modal */}
      <AccountModal
        isOpen={accountModalOpen}
        user={user}
        savedAnimeList={savedAnimeList}
        searchHistoryCount={history.length}
        recentSearches={recentSearches}
        onClose={() => setAccountModalOpen(false)}
        onLogout={handleLogout}
        onSelectAnime={(title) => executeAction(title)}
        onRemoveFavorite={handleToggleFavorite}
      />

      {/* Anime Detail Modal */}
      <AnimeDetailModal
        anime={activeDetailAnime}
        isOpen={Boolean(activeDetailAnime)}
        onClose={() => {
          setActiveDetailAnime(null);
          if (window.location.pathname.startsWith('/anime/')) {
            navigateToHome();
          }
        }}
        onFindSimilar={(title) => {
          setActiveDetailAnime(null);
          navigateToHome();
          executeAction(`Anime like ${title}`);
        }}
        isFavorited={
          activeDetailAnime
            ? favorites.includes(String(activeDetailAnime.id || activeDetailAnime.title))
            : false
        }
        onToggleFavorite={handleToggleFavorite}
        onOpenTrailer={handleOpenTrailer}
      />

      {/* Trailer Modal */}
      <TrailerModal
        isOpen={Boolean(activeTrailerId || activeTrailerEmbedUrl)}
        videoId={activeTrailerId}
        embedUrl={activeTrailerEmbedUrl}
        title={activeTrailerTitle}
        onClose={() => {
          setActiveTrailerId(null);
          setActiveTrailerEmbedUrl(null);
        }}
      />
    </div>
  );
}

export default App;
