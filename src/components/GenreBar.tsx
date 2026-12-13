import React from 'react';

interface GenreBarProps {
  onSelectGenre: (genre: string) => void;
  selectedGenre: string | null;
}

const GENRES = ['Action', 'Romance', 'Psychological', 'Fantasy', 'Adventure', 'Comedy', 'Supernatural', 'Dark Fantasy'];

export const GenreBar: React.FC<GenreBarProps> = ({ onSelectGenre, selectedGenre }) => {
  return (
    <div className="flex overflow-x-auto gap-2 pb-4 pt-2 px-4 no-scrollbar">
      {GENRES.map((genre) => (
        <button
          key={genre}
          onClick={() => onSelectGenre(selectedGenre === genre ? null : genre)}
          className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
            selectedGenre === genre
              ? 'bg-indigo-600 text-white border-indigo-500'
              : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-600'
          }`}
        >
          {genre}
        </button>
      ))}
    </div>
  );
};
