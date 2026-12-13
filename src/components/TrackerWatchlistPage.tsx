import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Bookmark, Calendar, Sparkles, Database, Star, HelpCircle, ChevronDown, ListFilter, PlayCircle, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts';

interface TrackerWatchlistPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  watchedCount?: number;
  favoritesCount?: number;
}

const WEEKLY_EPISODES_DATA = [
  { day: 'Mon', episodes: 4, hours: 1.5 },
  { day: 'Tue', episodes: 6, hours: 2.2 },
  { day: 'Wed', episodes: 3, hours: 1.1 },
  { day: 'Thu', episodes: 8, hours: 3.0 },
  { day: 'Fri', episodes: 12, hours: 4.5 },
  { day: 'Sat', episodes: 16, hours: 6.0 },
  { day: 'Sun', episodes: 14, hours: 5.2 },
];

const GENRE_DISTRIBUTION_DATA = [
  { name: 'Action', value: 38, color: '#6366f1' },
  { name: 'Fantasy', value: 26, color: '#06b6d4' },
  { name: 'Romance', value: 18, color: '#ec4899' },
  { name: 'Supernatural', value: 12, color: '#10b981' },
  { name: 'Comedy', value: 6, color: '#f59e0b' },
];

const FAQS = [
  {
    q: 'How does the Anime Finder Episode Tracker work?',
    a: 'Anime Finder provides a lightweight, instant "Mark as Watched" system on every anime search turn and detail page. Your watched episodes and series progress are saved to your local session and user profile without needing complicated setup.'
  },
  {
    q: 'Can I import or search AniList and MyAnimeList records?',
    a: 'Yes! Anime Finder cross-references verified data directly with official AniList and MyAnimeList (MAL) records. Every anime card shows official MAL ratings, verified broadcast seasons, relation trees, and links to the source AniList metadata page.'
  },
  {
    q: 'How do I add anime to my Watchlist / Favorites?',
    a: 'Click the star or bookmark icon on any anime card or detail page. Anime in your Favorites list are saved locally for guests and synced to your cloud account when signed in, giving you quick 1-click access to your library.'
  },
  {
    q: 'How do I see upcoming anime seasons and release schedules?',
    a: 'Use the "Coming Soon" and "New Anime" tabs in Anime Finder to browse real-time seasonal schedules, countdowns to premieres, and broadcast dates for upcoming anticipated anime.'
  }
];

const TRACKER_FEATURES = [
  {
    title: 'One-Click Episode Progress',
    desc: 'Mark episodes and series as watched with subtle visual transitions. Keep clean tabs on completed vs in-progress anime.',
    icon: CheckCircle2,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
  },
  {
    title: 'Personalized Watchlist',
    desc: 'Save your top-priority anime, bookmark upcoming series, and categorize must-watch shows across genres.',
    icon: Bookmark,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
  },
  {
    title: 'AniList & MAL Integration',
    desc: 'Direct cross-referencing with AniList and MyAnimeList IDs, community ratings, studio credits, and franchise sequels.',
    icon: Database,
    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
  },
  {
    title: 'Seasonal Release Calendar',
    desc: 'Browse current season simulcasts and upcoming 2025/2026 releases with official premiere dates and trailers.',
    icon: Calendar,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
  }
];

export const TrackerWatchlistPage: React.FC<TrackerWatchlistPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  watchedCount = 0,
  favoritesCount = 0
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [chartMode, setChartMode] = useState<'episodes' | 'genres'>('episodes');

  useEffect(() => {
    document.title = 'Anime Watchlist & Episode Tracker – Track Anime Progress | Anime Finder';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://remix-anime-finder-8939.ai.studio/anime-tracker-watchlist');
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10 text-left">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Anime Finder</span>
        </button>
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          Tracking &amp; Watchlist Guide
        </span>
      </div>

      {/* Hero Header */}
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
          Anime Watchlist &amp; Episode Tracker
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Track your anime progress, maintain a personalized watchlist, and verify official metadata from AniList and MyAnimeList. Effortlessly manage your ongoing series and never lose track of which episode you left off on.
        </p>
      </header>

      {/* User Current Tracker Stats */}
      <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="text-base font-bold text-white flex items-center justify-center sm:justify-start gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Your Personal Anime Tracker Activity</span>
          </h2>
          <p className="text-xs text-zinc-400">Tracked locally in your browser session and synchronized when logged in.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-center">
            <div className="text-lg font-black text-emerald-400">{watchedCount}</div>
            <div className="text-[10px] uppercase font-bold text-zinc-400">Watched Shows</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-center">
            <div className="text-lg font-black text-amber-400">{favoritesCount}</div>
            <div className="text-[10px] uppercase font-bold text-zinc-400">In Watchlist</div>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Visualization Section */}
      <section className="p-6 sm:p-8 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <span>Anime Consumption Analytics &amp; Trends</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Interactive visualization of weekly episode consumption and favorite genre distribution.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setChartMode('episodes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                chartMode === 'episodes'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Episodes per Week</span>
            </button>
            <button
              onClick={() => setChartMode('genres')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                chartMode === 'genres'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <PieChartIcon className="w-3.5 h-3.5" />
              <span>Genre Distribution</span>
            </button>
          </div>
        </div>

        {/* Chart Render Area */}
        <div className="h-72 sm:h-80 w-full pt-4">
          {chartMode === 'episodes' ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_EPISODES_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="day" stroke="#a1a1aa" fontSize={12} />
                <YAxis stroke="#a1a1aa" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="episodes" fill="#6366f1" radius={[6, 6, 0, 0]} name="Episodes Watched" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={GENRE_DISTRIBUTION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {GENRE_DISTRIBUTION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Core Features */}
      <section className="space-y-4">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ListFilter className="w-5 h-5 text-indigo-400" />
            <span>Built-in Anime Discovery &amp; Tracking Tools</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Everything you need to discover, organize, and monitor your anime viewing.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TRACKER_FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${f.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">{f.title}</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Guide: How to Track in 3 Steps */}
      <section className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-zinc-900/80 to-zinc-900/80 border border-indigo-500/20 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <PlayCircle className="w-5 h-5 text-indigo-400" />
          <span>How to Track Your Anime on Anime Finder</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center">1</div>
            <h4 className="text-xs font-bold text-white">Search or Discover</h4>
            <p className="text-[11px] text-zinc-400 leading-relaxed">Search any anime title, genre, or mood via the AI bar, or browse seasonal charts.</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center">2</div>
            <h4 className="text-xs font-bold text-white">Mark as Watched</h4>
            <p className="text-[11px] text-zinc-400 leading-relaxed">Click the "Mark as Watched" button on any result card with subtle feedback animation.</p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center">3</div>
            <h4 className="text-xs font-bold text-white">Save Favorites</h4>
            <p className="text-[11px] text-zinc-400 leading-relaxed">Star your top series to build a dedicated watchlist accessible from your profile anytime.</p>
          </div>
        </div>
        <div className="pt-2 text-center sm:text-left">
          <button
            onClick={onNavigateHome}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer shadow-lg shadow-indigo-600/20"
          >
            Start Tracking Anime Now →
          </button>
        </div>
      </section>

      {/* Search Intent FAQs */}
      <section className="space-y-4">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Learn more about anime trackers, AniList database integration, and watchlist features.</p>
        </div>

        <div className="space-y-2">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-zinc-900/60 border border-zinc-800 overflow-hidden transition-all"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-4 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-800/40 transition-colors"
              >
                <span className="font-bold text-sm text-zinc-200">{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 transition-transform ${openFaq === idx ? 'rotate-180 text-indigo-400' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 text-xs text-zinc-300 leading-relaxed border-t border-zinc-800/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
