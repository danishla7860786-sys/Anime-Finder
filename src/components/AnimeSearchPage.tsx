import React, { useState } from 'react';
import { Search, Sparkles, Filter, CheckCircle2, ArrowRight, Tv, ShieldCheck } from 'lucide-react';
import { VerifiedAnimeItem } from '../types';
import { AnimeSearchEmptyState } from './AnimeSearchEmptyState';

interface AnimeSearchPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  onNavigateTools: () => void;
  verifiedAnimeList: VerifiedAnimeItem[];
}

export const AnimeSearchPage: React.FC<AnimeSearchPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  onNavigateTools,
  verifiedAnimeList,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenreFilter, setSelectedGenreFilter] = useState<string>('All');
  const [selectedDubFilter, setSelectedDubFilter] = useState<string>('All');

  const genresList = ['All', 'Action', 'Adventure', 'Fantasy', 'Supernatural', 'Romance', 'Comedy', 'Drama', 'Sci-Fi'];

  const filteredAnime = verifiedAnimeList.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.englishTitle && item.englishTitle.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.synopsis && item.synopsis.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesGenre =
      selectedGenreFilter === 'All' || (item.genres && item.genres.includes(selectedGenreFilter));

    const matchesDub =
      selectedDubFilter === 'All' ||
      (selectedDubFilter === 'English Dub' && item.englishDub === 'Verified') ||
      (selectedDubFilter === 'Hindi Dub' && item.hindiDub === 'Verified');

    return matchesSearch && matchesGenre && matchesDub;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <button onClick={onNavigateHome} className="hover:text-indigo-400 transition-colors">Home</button>
          <span>/</span>
          <button onClick={onNavigateTools} className="hover:text-indigo-400 transition-colors">Anime Tools</button>
          <span>/</span>
          <span className="text-zinc-200">Anime Database &amp; Name Search</span>
        </div>

        {/* Header */}
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Verified Anime Database Search</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Anime Name Search &amp; Advanced Database
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
            Search across official titles, English releases, synopses, and genres. Filter by dub status, ratings, and jump straight to streaming availability.
          </p>
        </div>

        {/* Search & Filters Bar */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by anime name (e.g. Solo Leveling, One Piece, Demon Slayer)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {/* Genre Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-zinc-400 mr-2 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-indigo-400" />
                <span>Genre:</span>
              </span>
              {genresList.map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGenreFilter(g)}
                  className={`text-xs font-semibold px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    selectedGenreFilter === g
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Dub Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-400">Dub:</span>
              <select
                value={selectedDubFilter}
                onChange={(e) => setSelectedDubFilter(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Dubs</option>
                <option value="English Dub">English Dub Verified</option>
                <option value="Hindi Dub">Hindi Dub Verified</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Showing {filteredAnime.length} verified anime items</span>
            <span>Sorted by popularity &amp; relevance</span>
          </div>

          {filteredAnime.length === 0 ? (
            <AnimeSearchEmptyState
              onSelectSearch={(term) => setSearchTerm(term)}
              onSelectGenre={(genre) => setSelectedGenreFilter(genre)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAnime.map((anime) => {
                const slug = anime.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                return (
                  <div
                    key={anime.id || anime.title}
                    onClick={() => onNavigateAnime(slug)}
                    className="group bg-zinc-900 border border-zinc-800 hover:border-indigo-500/60 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01]"
                  >
                    <div className="relative h-48 bg-zinc-950 overflow-hidden">
                      {anime.poster ? (
                        <img src={anime.poster} alt={anime.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Tv className="w-12 h-12 text-zinc-700" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-300 border border-indigo-500/30">
                        ★ {anime.rating || '8.0'}
                      </div>
                      {anime.year && (
                        <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold text-zinc-300 border border-zinc-700">
                          {anime.year}
                        </div>
                      )}
                    </div>

                    <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                          {anime.title}
                        </h3>
                        {anime.englishTitle && anime.englishTitle !== anime.title && (
                          <p className="text-xs text-zinc-400 line-clamp-1">{anime.englishTitle}</p>
                        )}
                        {anime.genres && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {anime.genres.slice(0, 3).map((g) => (
                              <span key={g} className="text-[10px] font-semibold text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                                {g}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-zinc-300 line-clamp-2 pt-1 leading-relaxed">
                          {anime.synopsis || 'Explore streaming availability, episode breakdown, and trailers.'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-zinc-800 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform">
                        <span>View Where to Watch &amp; Episodes</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

