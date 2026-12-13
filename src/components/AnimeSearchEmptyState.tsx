import React from 'react';
import { SearchX, Sparkles, TrendingUp, Compass } from 'lucide-react';

interface AnimeSearchEmptyStateProps {
  onSelectSearch: (term: string) => void;
  onSelectGenre: (genre: string) => void;
}

const POPULAR_SEARCHES = ['Solo Leveling', 'One Piece', 'Naruto', 'Jujutsu Kaisen', 'Demon Slayer'];
const DISCOVERY_GENRES = ['Action', 'Fantasy', 'Romance', 'Comedy', 'Thriller'];

export const AnimeSearchEmptyState: React.FC<AnimeSearchEmptyStateProps> = ({
  onSelectSearch,
  onSelectGenre,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-8 bg-zinc-900 border border-zinc-800 rounded-3xl shadow-inner">
      <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center">
        <SearchX className="w-10 h-10 text-zinc-500" />
      </div>
      
      <div className="space-y-2">
        <h3 className="text-2xl font-black text-white">No Results Found</h3>
        <p className="text-zinc-400 max-w-sm">Try adjusting your search terms, or explore popular anime and genres below.</p>
      </div>

      <div className="w-full max-w-xl space-y-6">
        {/* Popular Searches */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-zinc-300 flex items-center justify-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Popular Searches
          </h4>
          <div className="flex flex-wrap justify-center gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                onClick={() => onSelectSearch(term)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-full text-xs font-bold transition-all cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Genre Discovery */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-zinc-300 flex items-center justify-center gap-2">
            <Compass className="w-4 h-4 text-indigo-400" />
            Genre Discovery
          </h4>
          <div className="flex flex-wrap justify-center gap-2">
            {DISCOVERY_GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => onSelectGenre(genre)}
                className="px-4 py-2 border border-zinc-700 hover:border-indigo-500 text-zinc-300 hover:text-indigo-300 rounded-full text-xs font-bold transition-all cursor-pointer"
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
