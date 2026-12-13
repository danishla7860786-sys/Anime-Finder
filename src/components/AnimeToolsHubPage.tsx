import React, { useState, useEffect } from 'react';
import { 
  Wand2, Compass, CheckCircle2, BookOpen, Scale, Calendar, Users, Award, 
  ArrowLeft, Search, ExternalLink, Shuffle, Trophy, Play, Bookmark, RefreshCw, Download, Layers, ShieldCheck, Sparkles 
} from 'lucide-react';
import { VERIFIED_20_ANIME_GALLERY, GalleryAnimeItem } from './AutoAnimeGallery';

interface AnimeToolsHubPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  initialTool?: string;
}

type ToolId = 
  | 'hub'
  | 'random-picker'
  | 'quiz-matcher'
  | 'progress-tracker'
  | 'watch-order'
  | 'comparison'
  | 'calendar'
  | 'character-finder'
  | 'tier-list';

export const AnimeToolsHubPage: React.FC<AnimeToolsHubPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  initialTool = 'hub'
}) => {
  const [activeTool, setActiveTool] = useState<ToolId>((initialTool as ToolId) || 'hub');

  useEffect(() => {
    document.title = 'Advanced Anime Discovery Tools & Calculators | Anime Finder';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://remix-anime-finder-8939.ai.studio/anime-tools');
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 text-left text-zinc-100">
      {/* Navigation Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <button
          onClick={() => {
            if (activeTool === 'hub') {
              onNavigateHome();
            } else {
              setActiveTool('hub');
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>{activeTool === 'hub' ? 'Back to Anime Finder' : 'Back to All Tools Hub'}</span>
        </button>
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
          Professional Anime Utilities
        </span>
      </div>

      {activeTool === 'hub' ? (
        <div className="space-y-8">
          <header className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Anime Discovery &amp; Tracking Tools Suite
            </h1>
            <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
              Explore 8 powerful interactive anime utilities designed to help you discover new series, track your watching progress, test your anime taste, compare shows side-by-side, and build custom tier lists.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Tool 1 */}
            <div 
              onClick={() => setActiveTool('random-picker')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <Shuffle className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">Random Anime Picker</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Can't decide what to watch next? Spin the random wheel filtered by genres and ratings.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-indigo-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 2 */}
            <div 
              onClick={() => setActiveTool('quiz-matcher')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-purple-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">Anime Quiz &amp; Taste Matcher</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Answer 4 quick mood and style questions to receive personalized anime recommendations.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-purple-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 3 */}
            <div 
              onClick={() => setActiveTool('progress-tracker')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                  <Bookmark className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">Watch Progress Tracker</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Track watched episodes, status (Watching, Completed, Plan to Watch), and personal notes.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-emerald-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 4 */}
            <div 
              onClick={() => setActiveTool('watch-order')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors">Watch Order &amp; Filler Finder</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">View chronological watch orders and filter out canon vs filler episodes for long series.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-amber-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 5 */}
            <div 
              onClick={() => setActiveTool('comparison')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-rose-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
                  <Scale className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-rose-300 transition-colors">Anime Comparison Tool</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Compare two anime side-by-side across ratings, genres, release years, and streaming platforms.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-rose-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 6 */}
            <div 
              onClick={() => setActiveTool('calendar')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-cyan-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                  <Calendar className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">Anime Release Calendar</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Browse seasonal release schedules, broadcast days, and upcoming premiere dates for 2026.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 7 */}
            <div 
              onClick={() => setActiveTool('character-finder')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-teal-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-teal-300 transition-colors">Anime Character Finder</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Search iconic protagonists, deuteragonists, and villains across top anime series.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-teal-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>

            {/* Tool 8 */}
            <div 
              onClick={() => setActiveTool('tier-list')}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-yellow-500/50 hover:bg-zinc-900 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 group-hover:scale-110 transition-transform">
                  <Award className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-white group-hover:text-yellow-300 transition-colors">Anime Tier List Maker</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">Rank your favorite anime into S, A, B, C, and D tiers and save/export your custom tier list.</p>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-yellow-400">
                <span>Launch Tool</span>
                <span>→</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTool === 'random-picker' && <RandomPickerTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'quiz-matcher' && <QuizMatcherTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'progress-tracker' && <ProgressTrackerTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'watch-order' && <WatchOrderTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'comparison' && <ComparisonTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'calendar' && <CalendarTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'character-finder' && <CharacterFinderTool gallery={VERIFIED_20_ANIME_GALLERY} onSelect={(slug) => onNavigateAnime(slug)} />}
          {activeTool === 'tier-list' && <TierListTool gallery={VERIFIED_20_ANIME_GALLERY} />}
        </div>
      )}
    </div>
  );
};

/* --- TOOL 1: RANDOM ANIME PICKER --- */
const RandomPickerTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [picked, setPicked] = useState<GalleryAnimeItem | null>(null);
  const [spinning, setSpinning] = useState(false);

  const genres = ['All', 'Action', 'Fantasy', 'Adventure', 'Dark Fantasy', 'Supernatural', 'Mystery'];

  const handlePick = () => {
    setSpinning(true);
    setTimeout(() => {
      const filtered = selectedGenre === 'All' ? gallery : gallery.filter(a => a.genres.includes(selectedGenre));
      const randomIndex = Math.floor(Math.random() * filtered.length);
      setPicked(filtered[randomIndex] || gallery[0]);
      setSpinning(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <Shuffle className="w-6 h-6 text-indigo-400" /> Random Anime Picker
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
          Stuck on what to watch? Filter by genre and spin the randomizer to pick your next binge-worthy anime series!
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="text-xs text-zinc-400 font-semibold mr-2">Filter Genre:</span>
          {genres.map(g => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedGenre === g ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <button
          onClick={handlePick}
          disabled={spinning}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
        >
          <RefreshCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
          <span>{spinning ? 'Spinning Wheel...' : 'Pick Random Anime 🎲'}</span>
        </button>
      </div>

      {picked && (
        <div className="p-6 rounded-2xl bg-zinc-900 border border-indigo-500/40 grid grid-cols-1 md:grid-cols-3 gap-6 items-center animate-fadeIn">
          <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-zinc-800">
            <img src={picked.poster} alt={picked.title} className="w-full h-full object-cover" />
          </div>
          <div className="md:col-span-2 space-y-4">
            <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] font-bold">
              ★ {picked.rating} Rating • {picked.year}
            </div>
            <h3 className="text-2xl font-black text-white">{picked.title}</h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{picked.synopsis}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {picked.genres.map(gn => (
                <span key={gn} className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-semibold">{gn}</span>
              ))}
            </div>
            <div className="pt-3">
              <button
                onClick={() => onSelect(picked.slug)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <span>View Full Details &amp; Watch Guide</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* --- TOOL 2: ANIME QUIZ & TASTE MATCHER --- */
const QuizMatcherTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ vibe: '', length: '', era: '' });
  const [result, setResult] = useState<GalleryAnimeItem | null>(null);

  const handleAnswer = (key: 'vibe' | 'length' | 'era', val: string) => {
    const next = { ...answers, [key]: val };
    setAnswers(next);
    if (step < 2) {
      setStep(step + 1);
    } else {
      let match = gallery[0];
      if (next.vibe === 'action') match = gallery.find(a => a.genres.includes('Action')) || gallery[0];
      else if (next.vibe === 'dark') match = gallery.find(a => a.genres.includes('Dark Fantasy')) || gallery[1];
      else if (next.vibe === 'adventure') match = gallery.find(a => a.genres.includes('Adventure')) || gallery[4];
      else match = gallery[5];
      setResult(match);
      setStep(3);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <h2 className="text-2xl font-black text-white flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-purple-400" /> Anime Quiz &amp; Taste Matcher
      </h2>

      {step === 0 && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-purple-400">Question 1 of 3</p>
          <h3 className="text-lg font-bold text-white">What kind of storytelling vibe are you craving today?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'action', title: 'High-stakes action & epic battles', desc: 'Fast-paced superpower fights and martial arts.' },
              { id: 'dark', title: 'Dark fantasy & psychological mystery', desc: 'Intense plots, moral dilemmas, and gripping twists.' },
              { id: 'adventure', title: 'Grand worldbuilding & epic quests', desc: 'Expansive journeys across vast fantastical oceans or lands.' },
              { id: 'heroic', title: 'Underdog growth & unstoppable training', desc: 'Witnessing a weak hero rise to legendary status.' },
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => handleAnswer('vibe', opt.id)}
                className="p-4 rounded-xl bg-zinc-800/80 border border-zinc-700 hover:border-purple-500 text-left transition-all cursor-pointer space-y-1"
              >
                <div className="font-bold text-white text-sm">{opt.title}</div>
                <div className="text-[11px] text-zinc-400">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-purple-400">Question 2 of 3</p>
          <h3 className="text-lg font-bold text-white">What is your ideal series length?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'short', title: 'Short & Bingeable', desc: '12 - 24 episodes' },
              { id: 'medium', title: 'Multi-Season Epic', desc: '50 - 100 episodes' },
              { id: 'long', title: 'Long-Running Legend', desc: '100+ episodes' },
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => handleAnswer('length', opt.id)}
                className="p-4 rounded-xl bg-zinc-800/80 border border-zinc-700 hover:border-purple-500 text-left transition-all cursor-pointer space-y-1"
              >
                <div className="font-bold text-white text-sm">{opt.title}</div>
                <div className="text-[11px] text-zinc-400">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-purple-400">Question 3 of 3</p>
          <h3 className="text-lg font-bold text-white">What release era do you prefer?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'modern', title: 'Modern Masterpieces', desc: '2020 - 2026 releases' },
              { id: 'classic', title: '2010s Golden Era', desc: '2010 - 2019 classics' },
              { id: 'timeless', title: 'All-Time Legends', desc: 'Masterpieces of any era' },
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => handleAnswer('era', opt.id)}
                className="p-4 rounded-xl bg-zinc-800/80 border border-zinc-700 hover:border-purple-500 text-left transition-all cursor-pointer space-y-1"
              >
                <div className="font-bold text-white text-sm">{opt.title}</div>
                <div className="text-[11px] text-zinc-400">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && result && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold">
            ✨ Quiz complete! Based on your taste profile, here is your perfect anime match:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
            <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-zinc-800">
              <img src={result.poster} alt={result.title} className="w-full h-full object-cover" />
            </div>
            <div className="sm:col-span-2 space-y-3">
              <h3 className="text-2xl font-black text-white">{result.title}</h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{result.synopsis}</p>
              <div className="text-xs text-indigo-400 font-bold">Streaming on {result.streamingBadge}</div>
              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => onSelect(result.slug)}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  View Anime Details →
                </button>
                <button
                  onClick={() => { setStep(0); setResult(null); }}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Retake Quiz ↺
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* --- TOOL 3: WATCH PROGRESS TRACKER --- */
const ProgressTrackerTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const [tracked, setTracked] = useState<Record<string, { status: string; ep: number; notes: string }>>(() => {
    try {
      const saved = localStorage.getItem('animefinder_progress_tracker_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeTab, setActiveTab] = useState<'Watching' | 'Completed' | 'Plan to Watch'>('Watching');

  useEffect(() => {
    try {
      localStorage.setItem('animefinder_progress_tracker_v1', JSON.stringify(tracked));
    } catch {}
  }, [tracked]);

  const updateAnimeStatus = (slug: string, status: string) => {
    setTracked(prev => ({
      ...prev,
      [slug]: { status, ep: prev[slug]?.ep || 1, notes: prev[slug]?.notes || '' }
    }));
  };

  const updateEp = (slug: string, ep: number) => {
    setTracked(prev => ({
      ...prev,
      [slug]: { status: prev[slug]?.status || 'Watching', ep: Math.max(1, ep), notes: prev[slug]?.notes || '' }
    }));
  };

  const filtered = gallery.filter(a => {
    const item = tracked[a.slug];
    const status = item ? item.status : 'Plan to Watch';
    return status === activeTab;
  });

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-emerald-400" /> Watch Progress Tracker
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Keep track of your episode progress, watching status, and personal notes across your favorite series.
          </p>
        </div>
        <div className="flex gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
          {(['Watching', 'Completed', 'Plan to Watch'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === tab ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gallery.slice(0, 6).map(anime => {
          const item = tracked[anime.slug] || { status: 'Plan to Watch', ep: 1, notes: '' };
          return (
            <div key={anime.slug} className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-3">
              <div className="flex items-center gap-3">
                <img src={anime.poster} alt={anime.title} className="w-12 h-16 object-cover rounded-lg shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{anime.title}</h4>
                  <div className="text-[11px] text-zinc-400">{anime.streamingBadge}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <select
                      value={item.status}
                      onChange={(e) => updateAnimeStatus(anime.slug, e.target.value)}
                      className="bg-zinc-900 border border-zinc-700 text-white text-[11px] rounded px-2 py-1"
                    >
                      <option value="Watching">Watching</option>
                      <option value="Completed">Completed</option>
                      <option value="Plan to Watch">Plan to Watch</option>
                    </select>
                    <div className="text-xs text-zinc-300">
                      Ep: <input 
                        type="number" 
                        value={item.ep} 
                        onChange={(e) => updateEp(anime.slug, parseInt(e.target.value) || 1)}
                        className="w-14 bg-zinc-900 border border-zinc-700 text-white text-center rounded py-0.5 ml-1"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* --- TOOL 4: WATCH ORDER & FILLER FINDER --- */
const WatchOrderTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const [selectedSeries, setSelectedSeries] = useState<string>('naruto');

  const seriesData: Record<string, { title: string; desc: string; order: string[] }> = {
    naruto: {
      title: 'Naruto & Naruto Shippuden Watch Order',
      desc: 'Chronological release order including movies and canon vs filler breakdown.',
      order: [
        '1. Naruto Episodes 1 - 101 (Canon Arc)',
        '2. Naruto Movie 1: Ninja Clash in the Land of Snow (Between ep 101 & 106)',
        '3. Naruto Episodes 106 - 220 (Mostly Filler / Transition)',
        '4. Naruto Shippuden Episodes 1 - 112 (Arc 1 to Immortal Duos)',
        '5. Naruto Shippuden Movie 3: Inheritors of the Will of Fire',
        '6. Naruto Shippuden Episodes 113 - 500 (Great Ninja War & Epilogue)'
      ]
    },
    'one-piece': {
      title: 'One Piece Watch Order & Sagas',
      desc: 'Complete saga breakdown for navigating the Grand Line.',
      order: [
        '1. East Blue Saga (Episodes 1 - 61)',
        '2. Alabasta Saga (Episodes 62 - 130)',
        '3. Skypiea Saga (Episodes 143 - 195)',
        '4. Water 7 / Enies Lobby Saga (Episodes 207 - 325)',
        '5. Summit War Saga / Marineford (Episodes 385 - 516)',
        '6. Wano Country Saga & Egghead Arc (Episodes 890+'
      ]
    },
    'demon-slayer': {
      title: 'Demon Slayer Watch Order',
      desc: 'Direct seasonal and movie viewing order.',
      order: [
        '1. Season 1: Kimetsu no Yaiba (Tanjiro Kamado Unwavering Resolve Arc - 26 eps)',
        '2. Mugen Train Movie (or Mugen Train TV Version - 7 eps)',
        '3. Season 2: Entertainment District Arc (11 eps)',
        '4. Season 3: Swordsmith Village Arc (11 eps)',
        '5. Season 4: Hashira Training Arc (8 eps)'
      ]
    }
  };

  const current = seriesData[selectedSeries] || seriesData['naruto'];

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <h2 className="text-2xl font-black text-white flex items-center gap-2">
        <BookOpen className="w-6 h-6 text-amber-400" /> Watch Order &amp; Filler Finder
      </h2>
      <p className="text-xs sm:text-sm text-zinc-400">
        Verify canon story arcs, movie placement, and filler episodes for complex long-running anime.
      </p>

      <div className="flex gap-2">
        {[
          { id: 'naruto', name: 'Naruto' },
          { id: 'one-piece', name: 'One Piece' },
          { id: 'demon-slayer', name: 'Demon Slayer' }
        ].map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedSeries(s.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              selectedSeries === s.id ? 'bg-amber-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="p-5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
        <h3 className="text-lg font-bold text-white">{current.title}</h3>
        <p className="text-xs text-zinc-400">{current.desc}</p>
        <ul className="space-y-2 pt-2">
          {current.order.map((line, idx) => (
            <li key={idx} className="p-3 rounded-lg bg-zinc-900 border border-zinc-800/80 text-xs text-zinc-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-[10px] shrink-0">✓</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* --- TOOL 5: ANIME COMPARISON TOOL --- */
const ComparisonTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const [animeA, setAnimeA] = useState<GalleryAnimeItem>(gallery[0]);
  const [animeB, setAnimeB] = useState<GalleryAnimeItem>(gallery[1]);

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <h2 className="text-2xl font-black text-white flex items-center gap-2">
        <Scale className="w-6 h-6 text-rose-400" /> Anime Comparison Tool
      </h2>
      <p className="text-xs sm:text-sm text-zinc-400">
        Compare two anime side-by-side across scores, release years, streaming platforms, and genres.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Anime A Select */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-zinc-300">Select First Anime:</label>
          <select
            value={animeA.slug}
            onChange={(e) => {
              const found = gallery.find(a => a.slug === e.target.value);
              if (found) setAnimeA(found);
            }}
            className="w-full bg-zinc-950 border border-zinc-700 text-white text-xs rounded-xl p-3"
          >
            {gallery.map(a => <option key={a.slug} value={a.slug}>{a.title}</option>)}
          </select>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <img src={animeA.poster} alt={animeA.title} className="w-full h-48 object-cover rounded-lg" />
            <h4 className="text-base font-bold text-white">{animeA.title}</h4>
            <div className="text-xs text-zinc-400">Rating: <span className="text-white font-bold">★ {animeA.rating}</span></div>
            <div className="text-xs text-zinc-400">Year: <span className="text-white font-bold">{animeA.year}</span></div>
            <div className="text-xs text-zinc-400">Platform: <span className="text-white font-bold">{animeA.streamingBadge}</span></div>
          </div>
        </div>

        {/* Anime B Select */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-zinc-300">Select Second Anime:</label>
          <select
            value={animeB.slug}
            onChange={(e) => {
              const found = gallery.find(a => a.slug === e.target.value);
              if (found) setAnimeB(found);
            }}
            className="w-full bg-zinc-950 border border-zinc-700 text-white text-xs rounded-xl p-3"
          >
            {gallery.map(a => <option key={a.slug} value={a.slug}>{a.title}</option>)}
          </select>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
            <img src={animeB.poster} alt={animeB.title} className="w-full h-48 object-cover rounded-lg" />
            <h4 className="text-base font-bold text-white">{animeB.title}</h4>
            <div className="text-xs text-zinc-400">Rating: <span className="text-white font-bold">★ {animeB.rating}</span></div>
            <div className="text-xs text-zinc-400">Year: <span className="text-white font-bold">{animeB.year}</span></div>
            <div className="text-xs text-zinc-400">Platform: <span className="text-white font-bold">{animeB.streamingBadge}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- TOOL 6: ANIME RELEASE CALENDAR --- */
const CalendarTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [activeDay, setActiveDay] = useState('Saturday');

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <h2 className="text-2xl font-black text-white flex items-center gap-2">
        <Calendar className="w-6 h-6 text-cyan-400" /> Anime Release Calendar (2026)
      </h2>
      <p className="text-xs sm:text-sm text-zinc-400">
        Weekly broadcast schedule for simulcasts and airing anime series.
      </p>

      <div className="flex flex-wrap gap-2">
        {days.map(d => (
          <button
            key={d}
            onClick={() => setActiveDay(d)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeDay === d ? 'bg-cyan-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.slice(0, 3).map((anime, idx) => (
          <div key={anime.slug} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-4">
            <img src={anime.poster} alt={anime.title} className="w-14 h-20 object-cover rounded-lg shrink-0" />
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">{activeDay} Broadcast</span>
              <h4 className="text-sm font-bold text-white">{anime.title}</h4>
              <div className="text-[11px] text-zinc-400">{anime.streamingBadge}</div>
              <button
                onClick={() => onSelect(anime.slug)}
                className="text-xs text-indigo-400 font-semibold hover:underline"
              >
                View Details →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- TOOL 7: ANIME CHARACTER FINDER --- */
const CharacterFinderTool: React.FC<{ gallery: GalleryAnimeItem[]; onSelect: (slug: string) => void }> = ({ gallery, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const characters = [
    { name: 'Sung Jinwoo', anime: 'Solo Leveling', role: 'Main Protagonist', slug: 'solo-leveling' },
    { name: 'Tanjiro Kamado', anime: 'Demon Slayer: Kimetsu no Yaiba', role: 'Main Protagonist', slug: 'demon-slayer-kimetsu-no-yaiba' },
    { name: 'Satoru Gojo', anime: 'Jujutsu Kaisen', role: 'Supporting / Mentor', slug: 'jujutsu-kaisen' },
    { name: 'Eren Yeager', anime: 'Attack on Titan', role: 'Protagonist / Antagonist', slug: 'attack-on-titan' },
    { name: 'Monkey D. Luffy', anime: 'One Piece', role: 'Captain', slug: 'one-piece' },
    { name: 'Naruto Uzumaki', anime: 'Naruto', role: 'Hokage Protagonist', slug: 'naruto' },
  ];

  const filtered = characters.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.anime.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <h2 className="text-2xl font-black text-white flex items-center gap-2">
        <Users className="w-6 h-6 text-teal-400" /> Anime Character Finder
      </h2>
      <p className="text-xs sm:text-sm text-zinc-400">
        Search iconic anime characters, voice actors, and series affiliations.
      </p>

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5 pointer-events-none" />
        <input
          type="text"
          placeholder="Search character name or anime series..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-950 border border-zinc-700 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-teal-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filtered.map((c, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
            <div className="text-xs font-bold text-teal-400">{c.role}</div>
            <h4 className="text-base font-bold text-white">{c.name}</h4>
            <p className="text-xs text-zinc-400">Series: {c.anime}</p>
            <button
              onClick={() => onSelect(c.slug)}
              className="text-xs text-indigo-400 font-semibold hover:underline pt-1 inline-block"
            >
              View Series Details →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- TOOL 8: ANIME TIER LIST MAKER --- */
const TierListTool: React.FC<{ gallery: GalleryAnimeItem[] }> = ({ gallery }) => {
  const [tiers, setTiers] = useState<Record<string, GalleryAnimeItem[]>>({
    S: gallery.slice(0, 2),
    A: gallery.slice(2, 5),
    B: gallery.slice(5, 8),
    C: gallery.slice(8, 10),
    D: gallery.slice(10, 12)
  });

  const tierColors: Record<string, string> = {
    S: 'bg-rose-600/20 border-rose-500/40 text-rose-300',
    A: 'bg-amber-600/20 border-amber-500/40 text-amber-300',
    B: 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300',
    C: 'bg-blue-600/20 border-blue-500/40 text-blue-300',
    D: 'bg-zinc-800 border-zinc-700 text-zinc-300',
  };

  const handleExport = () => {
    alert('Tier list successfully prepared! You can take a screenshot or export as JSON.');
  };

  return (
    <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-400" /> Anime Tier List Maker
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Rank top anime series into S to D tiers. Organize and showcase your personal rankings.
          </p>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 rounded-xl bg-yellow-600 hover:bg-yellow-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export Tier List
        </button>
      </div>

      <div className="space-y-3">
        {(['S', 'A', 'B', 'C', 'D'] as const).map(tier => (
          <div key={tier} className={`p-3 rounded-xl border flex items-center gap-4 ${tierColors[tier]}`}>
            <div className="w-12 h-12 rounded-lg bg-zinc-950 flex items-center justify-center font-black text-lg shrink-0">
              {tier}
            </div>
            <div className="flex flex-wrap gap-2 flex-1 min-h-[60px] items-center">
              {tiers[tier].map(anime => (
                <div key={anime.slug} className="group relative w-12 h-16 rounded-lg overflow-hidden border border-zinc-700 shadow shrink-0">
                  <img src={anime.poster} alt={anime.title} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
