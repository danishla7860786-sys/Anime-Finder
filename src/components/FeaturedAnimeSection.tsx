import React, { useState, useEffect } from 'react';
import { VerifiedAnimeItem } from '../types';
import { Star, Sparkles, Eye, ArrowRight, Play, Calendar } from 'lucide-react';

interface FeaturedAnimeSectionProps {
  onSelectAnime: (anime: VerifiedAnimeItem) => void;
  onFindSimilar: (title: string) => void;
}

const FEATURED_ITEMS: VerifiedAnimeItem[] = [
  {
    id: 'feat-52299',
    mal_id: 52299,
    title: 'Solo Leveling',
    englishTitle: 'Solo Leveling',
    japaneseTitle: '俺だけレベルアップな件',
    poster: 'https://cdn.myanimelist.net/images/anime/1911/141074l.jpg',
    verificationStatus: 'SUCCESS',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/151807-6P9Xw1i242bH.jpg',
    rating: 8.4,
    year: 2024,
    episodes: '12 Episodes',
    status: 'Finished',
    genres: ['Action', 'Adventure', 'Fantasy'],
    synopsis: 'In a world where hunters battle deadly monsters in dimensional gates, weakest E-rank hunter Sung Jin-woo awakens a secret quest system that allows him to level up without limit.'
  },
  {
    id: 'feat-16498',
    mal_id: 16498,
    title: 'Attack on Titan',
    englishTitle: 'Attack on Titan',
    japaneseTitle: '進撃の巨人',
    poster: 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg',
    verificationStatus: 'SUCCESS',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmnei.jpg',
    rating: 8.5,
    year: 2013,
    episodes: '25 Episodes',
    status: 'Finished',
    genres: ['Action', 'Fantasy', 'Mystery', 'Drama'],
    synopsis: 'When man-eating titans breach humanity\'s protective outer walls, Eren Yeager vows to eliminate every single titan from the face of the Earth.'
  },
  {
    id: 'feat-38000',
    mal_id: 38000,
    title: 'Demon Slayer: Kimetsu no Yaiba',
    englishTitle: 'Demon Slayer: Kimetsu no Yaiba',
    japaneseTitle: '鬼滅の刃',
    poster: 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg',
    verificationStatus: 'SUCCESS',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-YfZhKBUDDS6L.jpg',
    rating: 8.4,
    year: 2019,
    episodes: '26 Episodes',
    status: 'Finished',
    genres: ['Action', 'Fantasy', 'Historical'],
    synopsis: 'Tanjiro Kamado sets out on a perilous path to join the Demon Slayer Corps and seek a cure for his sister Nezuko, who was turned into a demon.'
  },
  {
    id: 'feat-52991',
    mal_id: 52991,
    title: 'Frieren: Beyond Journey\'s End',
    englishTitle: 'Frieren: Beyond Journey\'s End',
    japaneseTitle: '葬送のフリーレン',
    poster: 'https://cdn.myanimelist.net/images/anime/1015/138075l.jpg',
    verificationStatus: 'SUCCESS',
    bannerImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-8qW1P3o9jH2K.jpg',
    rating: 9.3,
    year: 2023,
    episodes: '28 Episodes',
    status: 'Finished',
    genres: ['Adventure', 'Drama', 'Fantasy'],
    synopsis: 'After the hero party defeats the Demon King, elf mage Frieren embarks on a nostalgic pilgrimage across the realm to understand humanity and honor her companions.'
  }
];

export const FeaturedAnimeSection: React.FC<FeaturedAnimeSectionProps> = ({
  onSelectAnime,
  onFindSimilar,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Automatic change every 6.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % FEATURED_ITEMS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = FEATURED_ITEMS[currentIndex];

  return (
    <div className="w-full relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl my-6 text-left">
      {/* Background artwork crossfade */}
      <div className="relative w-full h-[360px] sm:h-[400px] overflow-hidden">
        {FEATURED_ITEMS.map((item, idx) => (
          <img
            key={item.id}
            src={item.bannerImage || item.poster || ''}
            alt={item.title}
            className={`absolute inset-0 w-full h-full object-cover object-center filter brightness-50 transition-opacity duration-1000 ${
              idx === currentIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100 pointer-events-none'
            }`}
          />
        ))}

        {/* Gradient overlays for contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-transparent" />

        {/* Foreground Content */}
        <div className="relative z-10 p-6 sm:p-10 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6 h-full">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-6 max-w-2xl">
            {/* Large Poster */}
            <div className="relative w-28 sm:w-36 aspect-[2/3] rounded-2xl overflow-hidden border-2 border-cyan-400/50 shadow-2xl shadow-cyan-500/20 flex-shrink-0 group">
              <img
                src={current.poster || ''}
                alt={current.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Meta and Description */}
            <div className="space-y-2 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500 text-white shadow-md shadow-cyan-500/30">
                  Featured Spotlight
                </span>
                {current.rating && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{Number(current.rating).toFixed(1)} / 10</span>
                  </span>
                )}
                {current.year && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-900/90 text-zinc-300 border border-zinc-700">
                    {current.year}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight drop-shadow-md">
                {current.title}
              </h3>

              {current.genres && (
                <p className="text-xs font-semibold text-cyan-300">
                  {current.genres.join(' • ')}
                </p>
              )}

              <p className="text-xs sm:text-sm text-zinc-300 line-clamp-2 sm:line-clamp-3 leading-relaxed max-w-xl">
                {current.synopsis}
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectAnime(current)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Explore Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => onFindSimilar(current.title)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Find Similar</span>
                </button>
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex items-center gap-2 pb-2">
            {FEATURED_ITEMS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  idx === currentIndex ? 'w-8 h-2 bg-cyan-400 shadow-md shadow-cyan-400/50' : 'w-2 h-2 bg-zinc-700 hover:bg-zinc-500'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
