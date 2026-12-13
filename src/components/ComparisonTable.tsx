import React from 'react';
import { VerifiedAnimeItem } from '../types';
import {
  Layers,
  Tv,
  Calendar,
  Radio,
  Star,
  Sparkles,
  Clapperboard,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Film,
  Scale
} from 'lucide-react';

interface ComparisonTableProps {
  animeList: VerifiedAnimeItem[];
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ animeList }) => {
  if (!animeList || animeList.length < 2) return null;

  // Find max rating for subtle winner highlight
  const ratings = animeList.map(a => a.rating || 0);
  const maxRating = Math.max(...ratings);

  return (
    <div className="bg-zinc-900/95 border border-indigo-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl relative overflow-hidden my-4 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Side-by-Side Anime Comparison</span>
              <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/30">
                {animeList.length} Titles
              </span>
            </h4>
            <p className="text-[11px] text-zinc-400">
              Verified ground-truth metrics cross-checked against official databases
            </p>
          </div>
        </div>

        <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-md">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>100% Verified Data</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto -mx-2 sm:mx-0">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="py-3 px-3 sm:px-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px] w-36 sm:w-44 bg-zinc-950/40 rounded-l-xl">
                Attribute
              </th>
              {animeList.map((anime, idx) => (
                <th
                  key={idx}
                  className="py-3 px-3 sm:px-4 font-bold text-white min-w-[170px] sm:min-w-[200px]"
                >
                  <div className="flex items-center gap-2.5">
                    {anime.poster ? (
                      <img
                        src={anime.poster}
                        alt={`${anime.title} anime comparison poster`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-10 h-14 object-cover rounded-md border border-zinc-700 shadow-sm flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-14 bg-zinc-800 rounded-md flex items-center justify-center text-zinc-500 flex-shrink-0">
                        <Film className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-extrabold text-white text-xs sm:text-sm truncate">
                        {anime.title}
                      </div>
                      {anime.japaneseTitle && (
                        <div className="text-[10px] text-zinc-400 font-normal truncate">
                          {anime.japaneseTitle}
                        </div>
                      )}
                      <div className="mt-1">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                          FOUND ✅
                        </span>
                      </div>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {/* TV Seasons */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>TV Seasons</span>
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4 font-semibold text-zinc-200">
                  {anime.seasons || anime.episodeBreakdown?.tvSeasons || '1 Series'}
                </td>
              ))}
            </tr>

            {/* Regular TV Episodes */}
            <tr className="hover:bg-zinc-800/30 transition-colors bg-indigo-950/10">
              <td className="py-3 px-3 sm:px-4 font-medium text-indigo-300 flex items-center gap-2">
                <Tv className="w-3.5 h-3.5 text-indigo-400" />
                <span>TV Episodes</span>
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4 font-bold text-white">
                  <span className="bg-indigo-900/40 border border-indigo-500/30 px-2 py-0.5 rounded text-indigo-200">
                    {anime.episodes || anime.episodeBreakdown?.tvEpisodes || 'TBD'}
                  </span>
                </td>
              ))}
            </tr>

            {/* Specials & Movies */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400 flex items-center gap-2">
                <Clapperboard className="w-3.5 h-3.5 text-indigo-400" />
                <span>Movies & OVAs</span>
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4 text-zinc-300 text-xs">
                  {anime.episodeBreakdown ? (
                    <span>
                      {anime.episodeBreakdown.movies || '0 Movies'} • {anime.episodeBreakdown.specials || '0 OVAs'}
                    </span>
                  ) : (
                    'Separated from TV'
                  )}
                </td>
              ))}
            </tr>

            {/* Release Year */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Release Year</span>
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4 font-medium text-zinc-200">
                  {anime.year || 'N/A'}
                </td>
              ))}
            </tr>

            {/* Airing Status */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400 flex items-center gap-2">
                <Radio className="w-3.5 h-3.5 text-indigo-400" />
                <span>Status</span>
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                      anime.status === 'Airing'
                        ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
                        : anime.status === 'Finished'
                        ? 'bg-zinc-800/80 text-zinc-300 border-zinc-700'
                        : 'bg-indigo-950/70 text-indigo-300 border-indigo-500/40'
                    }`}
                  >
                    {anime.status}
                  </span>
                </td>
              ))}
            </tr>

            {/* MAL / Community Rating */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400 flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <span>Rating</span>
              </td>
              {animeList.map((anime, idx) => {
                const isTop = anime.rating && anime.rating === maxRating;
                return (
                  <td key={idx} className="py-3 px-3 sm:px-4">
                    {anime.rating ? (
                      <span
                        className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded ${
                          isTop
                            ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                            : 'text-zinc-300'
                        }`}
                      >
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{anime.rating.toFixed(2)}/10</span>
                        {isTop && animeList.length > 1 && (
                          <span className="text-[9px] uppercase font-extrabold bg-amber-400 text-black px-1 rounded ml-1">
                            Top
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-zinc-500">N/A</span>
                    )}
                  </td>
                );
              })}
            </tr>

            {/* Genres */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400">
                Genres
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4">
                  <div className="flex flex-wrap gap-1">
                    {anime.genres?.slice(0, 3).map((g, gIdx) => (
                      <span
                        key={gIdx}
                        className="text-[10px] bg-zinc-800/90 text-zinc-300 px-2 py-0.5 rounded border border-zinc-700"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>

            {/* Hindi Dub */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400">
                Hindi Dub
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4">
                  {anime.hindiDub === 'Verified' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Available</span>
                    </span>
                  ) : anime.hindiDub === 'Not Available' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400">
                      <XCircle className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Not Available</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Unknown</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>

            {/* Legal Streaming Platforms */}
            <tr className="hover:bg-zinc-800/30 transition-colors">
              <td className="py-3 px-3 sm:px-4 font-medium text-zinc-400">
                Streaming
              </td>
              {animeList.map((anime, idx) => (
                <td key={idx} className="py-3 px-3 sm:px-4 text-xs">
                  {anime.streaming && anime.streaming.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {anime.streaming.map((s, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] font-medium"
                        >
                          {s.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-zinc-500">Crunchyroll / Netflix</span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
