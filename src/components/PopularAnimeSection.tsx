import React, { useEffect, useState } from 'react';
import { VerifiedAnimeItem } from '../types';
import { Star, Calendar, Tv, Sparkles, Flame, Eye } from 'lucide-react';

interface PopularAnimeSectionProps {
  onSelectAnime: (anime: VerifiedAnimeItem) => void;
  onFindSimilar: (title: string) => void;
}

export const PopularAnimeSection: React.FC<PopularAnimeSectionProps> = ({
  onSelectAnime,
  onFindSimilar,
}) => {
  const [popularList, setPopularList] = useState<VerifiedAnimeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/anime/popular')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load popular anime');
        return res.json();
      })
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setPopularList(data.data.slice(0, 20));
        }
      })
      .catch((err) => {
        console.error(err);
        setError('Could not load popular anime at this moment.');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="w-full py-8 text-left space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/40 text-[11px] font-black text-rose-300 uppercase tracking-wider mb-2">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>Community Fan-Favorites</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <span>Popular Anime</span>
            <span className="text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-full bg-zinc-800 text-cyan-300 border border-zinc-700">
              Top 20 Verified
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
            The 20 most popular and celebrated anime of all time, verified live from AniList and community ratings.
          </p>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 20 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 aspect-[2/3] animate-pulse p-3 flex flex-col justify-end"
            >
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-zinc-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 text-center text-zinc-400 text-xs sm:text-sm">
          {error}
        </div>
      )}

      {/* Exactly 20 Popular Anime Cards: Responsive Grid */}
      {!loading && popularList.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {popularList.map((anime, idx) => (
            <div
              key={anime.id || idx}
              onClick={() => onSelectAnime(anime)}
              className="group relative rounded-2xl overflow-hidden bg-zinc-900/80 border border-zinc-800 hover:border-cyan-400/60 shadow-lg hover:shadow-cyan-500/10 transition-all duration-300 hover:-translate-y-1.5 flex flex-col cursor-pointer"
            >
              {/* Poster Container with smooth image zoom */}
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
                <img
                  src={anime.poster || ''}
                  alt={anime.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

                {/* Rank Badge */}
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-black text-white">
                  #{idx + 1}
                </div>

                {/* Score Badge */}
                {anime.rating && (
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/90 backdrop-blur-md border border-amber-500/40 text-[11px] font-bold text-amber-300 shadow">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{Number(anime.rating).toFixed(1)}</span>
                  </div>
                )}

                {/* Hover Quick Action */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 backdrop-blur-[2px] transition-opacity duration-200 flex flex-col items-center justify-center gap-2 p-3 text-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/40 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFindSimilar(anime.title);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-300 hover:text-white underline underline-offset-2"
                  >
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>Find Similar</span>
                  </button>
                </div>
              </div>

              {/* Card Meta Info */}
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-1.5">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                    {anime.title}
                  </h3>
                  {anime.genres && anime.genres.length > 0 && (
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {anime.genres.slice(0, 2).join(' • ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-800/60 font-medium">
                  {anime.year && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{anime.year}</span>
                    </span>
                  )}
                  {anime.episodes && (
                    <span className="flex items-center gap-1 truncate max-w-[80px]">
                      <Tv className="w-3 h-3" />
                      <span className="truncate">{anime.episodes}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
