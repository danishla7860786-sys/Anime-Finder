import React, { useState } from 'react';
import { Search, Compass, Sparkles, Tv, Bookmark, Menu, X, ShieldCheck, Film, Trash2, Globe, Flame, Calendar, Wand2 } from 'lucide-react';
import { AnimeFinderLogo } from './AnimeFinderLogo';
import { LANGUAGES, LanguageOption } from '../utils/languages';
export { LANGUAGES };

interface NavbarProps {
  onNavigateHome: () => void;
  onNavigateSearch: () => void;
  onNavigateNewAnime?: () => void;
  onNavigateUpcomingAnime?: () => void;
  onNavigateRecommendations: () => void;
  onNavigateIdentify: () => void;
  onNavigateWatchGuides: () => void;
  onNavigateTracker?: () => void;
  onNavigateTools?: () => void;
  onNavigateChat?: () => void;
  currentPath?: string;
  user?: any;
  onOpenAuth?: (mode: 'login' | 'signup') => void;
  onOpenAccount?: () => void;
  favoritesCount?: number;
  selectedLanguage?: string;
  onSelectLanguage?: (lang: string) => void;
  onClearConversation?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigateHome,
  onNavigateSearch,
  onNavigateNewAnime,
  onNavigateUpcomingAnime,
  onNavigateRecommendations,
  onNavigateIdentify,
  onNavigateWatchGuides,
  onNavigateTracker,
  onNavigateTools,
  onNavigateChat,
  currentPath = '/',
  user,
  onOpenAuth,
  onOpenAccount,
  favoritesCount = 0,
  selectedLanguage = 'en',
  onSelectLanguage,
  onClearConversation,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-neutral-950/95 backdrop-blur-2xl border-b border-zinc-800 transition-all shadow-lg shadow-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
              aria-label="Anime Finder Homepage"
            >
              <AnimeFinderLogo size="md" showSubtitle={false} />
            </button>
            <span className="hidden xl:inline-flex text-[10px] font-extrabold text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded-full items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Verified Database
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              onClick={onNavigateHome}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentPath === '/'
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                  : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
              }`}
            >
              <span>Home</span>
            </button>

            <button
              onClick={onNavigateSearch}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentPath.includes('/anime-search')
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span>Search Anime</span>
            </button>

            {onNavigateNewAnime && (
              <button
                onClick={onNavigateNewAnime}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentPath.includes('/new-anime')
                    ? 'bg-pink-600/20 text-pink-300 border border-pink-500/30'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-pink-400" />
                <span>New Anime</span>
              </button>
            )}

            {onNavigateUpcomingAnime && (
              <button
                onClick={onNavigateUpcomingAnime}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentPath.includes('/upcoming-anime')
                    ? 'bg-orange-600/20 text-orange-300 border border-orange-500/30'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-orange-400" />
                <span>Coming Anime</span>
              </button>
            )}

            <button
              onClick={onNavigateIdentify}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentPath.includes('/anime-identification-tools') || currentPath.includes('/anime-screenshot-search')
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              <span>Identify Anime</span>
            </button>

            {onNavigateTracker && (
              <button
                onClick={onNavigateTracker}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentPath.includes('/anime-tracker-watchlist')
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 text-rose-400" />
                <span>Watchlist</span>
                {favoritesCount > 0 && (
                  <span className="ml-0.5 bg-rose-500/20 text-rose-300 text-[10px] px-1.5 py-0.5 rounded-full border border-rose-500/40 font-bold">
                    {favoritesCount}
                  </span>
                )}
              </button>
            )}

            {onNavigateTools && (
              <button
                onClick={onNavigateTools}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentPath.includes('/anime-tools')
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
                }`}
              >
                <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Tools Suite</span>
              </button>
            )}

            {onNavigateChat && (
              <button
                onClick={onNavigateChat}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentPath.includes('/chat')
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900/80'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span>AI Assistant</span>
              </button>
            )}
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Global Language Selector */}
            {onSelectLanguage && (
              <div className="relative hidden sm:flex items-center">
                <button
                  onClick={() => setLanguageMenuOpen(!languageMenuOpen)}
                  className="flex items-center gap-2 bg-neutral-900 border border-neutral-700/60 text-zinc-200 text-xs rounded-xl px-3 py-2 hover:border-indigo-500/50 transition-all cursor-pointer font-medium"
                >
                  <Globe className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{LANGUAGES.find(l => l.code === selectedLanguage)?.name || 'Language'}</span>
                </button>
                {languageMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-neutral-900 border border-indigo-500/30 rounded-xl shadow-2xl py-2 z-50 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-700">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => { onSelectLanguage(lang.code); setLanguageMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-xs hover:bg-neutral-800 text-zinc-200 hover:text-white transition-colors"
                      >
                        {lang.flag} {lang.native} ({lang.name})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Clear Button */}
            {onClearConversation && (
              <button
                onClick={onClearConversation}
                className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-all cursor-pointer"
                title="Clear conversation"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden md:inline">Clear</span>
              </button>
            )}

            {/* User Profile or Guest Auth Buttons */}
            {user ? (
              <button
                onClick={onOpenAccount}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-white text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-sm"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-[10px] text-white font-bold">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name || 'Account'}</span>
                {favoritesCount > 0 && (
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.2 rounded-full border border-amber-500/40 font-bold">
                    {favoritesCount}
                  </span>
                )}
              </button>
            ) : onOpenAuth ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="text-xs font-bold text-zinc-300 hover:text-white px-3 py-1.5 rounded-xl hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  Log In
                </button>
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="text-xs font-bold text-white px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
                >
                  Sign Up
                </button>
              </div>
            ) : null}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-zinc-950/95 border-b border-zinc-800/80 px-4 pt-2 pb-5 space-y-1.5 backdrop-blur-2xl">
          <button
            onClick={() => {
              onNavigateHome();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
          >
            <Film className="w-4 h-4 text-indigo-400" />
            <span>Home</span>
          </button>
          <button
            onClick={() => {
              onNavigateSearch();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
          >
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Search Anime Database</span>
          </button>
          {onNavigateNewAnime && (
            <button
              onClick={() => {
                onNavigateNewAnime();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
            >
              <Flame className="w-4 h-4 text-pink-400" />
              <span>New Anime System (2025–2026)</span>
            </button>
          )}
          {onNavigateUpcomingAnime && (
            <button
              onClick={() => {
                onNavigateUpcomingAnime();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-orange-400" />
              <span>Coming Anime System (Upcoming)</span>
            </button>
          )}
          <button
            onClick={() => {
              onNavigateIdentify();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>Identify Anime &amp; Screenshot Search</span>
          </button>
          {onNavigateTracker && (
            <button
              onClick={() => {
                onNavigateTracker();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Bookmark className="w-4 h-4 text-rose-400" />
                <span>My Watchlist &amp; Favorites</span>
              </div>
              {favoritesCount > 0 && (
                <span className="bg-rose-500/20 text-rose-300 text-[10px] px-2 py-0.5 rounded-full border border-rose-500/40">
                  {favoritesCount}
                </span>
              )}
            </button>
          )}

          {onNavigateChat && (
            <button
              onClick={() => {
                onNavigateChat();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-left text-zinc-200 hover:bg-zinc-900 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>AI Assistant</span>
            </button>
          )}

          {/* Mobile Language Selector */}
          {onSelectLanguage && (
            <div className="pt-2 px-1">
              <label className="text-[11px] text-zinc-400 block mb-1 font-semibold">Language</label>
              <select
                aria-label="Select Language"
                value={selectedLanguage}
                onChange={(e) => onSelectLanguage(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700/80 text-zinc-200 text-xs rounded-xl px-3 py-2"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-zinc-950 text-white">
                    {lang.flag} {lang.native} {lang.name !== lang.native ? `(${lang.name})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
