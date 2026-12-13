import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, Star, Tv, Sparkles, ExternalLink, ShieldCheck } from 'lucide-react';

export interface GalleryAnimeItem {
  id: string;
  title: string;
  englishTitle?: string;
  slug: string;
  poster: string;
  rating: number;
  year: number;
  genres: string[];
  streamingBadge: string;
  synopsis: string;
}

export const VERIFIED_20_ANIME_GALLERY: GalleryAnimeItem[] = [
  {
    id: 'solo-leveling',
    title: 'Solo Leveling',
    englishTitle: 'Solo Leveling: Arise',
    slug: 'solo-leveling',
    poster: 'https://cdn.myanimelist.net/images/anime/1105/141872l.jpg',
    rating: 8.27,
    year: 2024,
    genres: ['Action', 'Fantasy'],
    streamingBadge: 'Crunchyroll',
    synopsis: 'Sung Jinwoo transforms from the world\'s weakest E-rank hunter into an unstoppable shadow monarch through a mysterious quest system.'
  },
  {
    id: 'demon-slayer',
    title: 'Demon Slayer: Kimetsu no Yaiba',
    englishTitle: 'Demon Slayer',
    slug: 'demon-slayer-kimetsu-no-yaiba',
    poster: 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg',
    rating: 8.48,
    year: 2019,
    genres: ['Action', 'Dark Fantasy'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Tanjiro Kamado joins the Demon Slayer Corps to avenge his slaughtered family and restore humanity to his demonized sister Nezuko.'
  },
  {
    id: 'jujutsu-kaisen',
    title: 'Jujutsu Kaisen',
    englishTitle: 'Jujutsu Kaisen',
    slug: 'jujutsu-kaisen',
    poster: 'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg',
    rating: 8.60,
    year: 2020,
    genres: ['Action', 'Supernatural'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Yuji Itadori swallows a cursed finger of the King of Curses Ryomen Sukuna and enters Tokyo Jujutsu High to exorcise deadly spirits.'
  },
  {
    id: 'attack-on-titan',
    title: 'Attack on Titan',
    englishTitle: 'Attack on Titan',
    slug: 'attack-on-titan',
    poster: 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg',
    rating: 8.56,
    year: 2013,
    genres: ['Action', 'Mystery', 'Military'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'Humanity barricaded behind colossal concentric walls battles man-eating Titans in a ferocious struggle for truth and survival.'
  },
  {
    id: 'one-piece',
    title: 'One Piece',
    englishTitle: 'One Piece',
    slug: 'one-piece',
    poster: 'https://cdn.myanimelist.net/images/anime/6/73245l.jpg',
    rating: 8.73,
    year: 1999,
    genres: ['Adventure', 'Fantasy', 'Shounen'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Monkey D. Luffy and his Straw Hat crew navigate the Grand Line across oceans of adventure in search of the legendary One Piece treasure.'
  },
  {
    id: 'naruto',
    title: 'Naruto',
    englishTitle: 'Naruto & Naruto Shippuden',
    slug: 'naruto',
    poster: 'https://cdn.myanimelist.net/images/anime/13/17405l.jpg',
    rating: 8.01,
    year: 2002,
    genres: ['Action', 'Martial Arts', 'Shounen'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Spirited ninja orphan Naruto Uzumaki trains tirelessly to master ninjutsu, overcome exile, and earn the village mantle of Hokage.'
  },
  {
    id: 'chainsaw-man',
    title: 'Chainsaw Man',
    englishTitle: 'Chainsaw Man',
    slug: 'chainsaw-man',
    poster: 'https://cdn.myanimelist.net/images/anime/1806/126216l.jpg',
    rating: 8.45,
    year: 2022,
    genres: ['Action', 'Dark Fantasy'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'Denji merges with his loyal chainsaw devil Pochita and is recruited by Public Safety devil hunters to take down global paranormal threats.'
  },
  {
    id: 'bleach',
    title: 'Bleach',
    englishTitle: 'Bleach: Thousand-Year Blood War',
    slug: 'bleach',
    poster: 'https://cdn.myanimelist.net/images/anime/3/40451l.jpg',
    rating: 7.93,
    year: 2004,
    genres: ['Supernatural', 'Action', 'Swordplay'],
    streamingBadge: 'Hulu / Disney+',
    synopsis: 'Substitute Soul Reaper Ichigo Kurosaki wields his Zanpakuto to protect the living realm and Soul Society from ancient hollows and Quincy armies.'
  },
  {
    id: 'dragon-ball',
    title: 'Dragon Ball',
    englishTitle: 'Dragon Ball & Dragon Ball Z',
    slug: 'dragon-ball',
    poster: 'https://cdn.myanimelist.net/images/anime/1887/92111l.jpg',
    rating: 8.16,
    year: 1986,
    genres: ['Martial Arts', 'Adventure', 'Fantasy'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'Goku sets out on a martial arts journey across Earth and space, battling interplanetary warriors to safeguard the seven mystical Dragon Balls.'
  },
  {
    id: 'frieren',
    title: 'Frieren: Beyond Journey\'s End',
    englishTitle: 'Frieren: Beyond Journey\'s End',
    slug: 'frieren-beyond-journeys-end',
    poster: 'https://cdn.myanimelist.net/images/anime/1015/138075l.jpg',
    rating: 9.38,
    year: 2023,
    genres: ['Adventure', 'Drama', 'Fantasy'],
    streamingBadge: 'Crunchyroll',
    synopsis: 'After defeating the Demon King, centuries-old elf mage Frieren embarks on a contemplative journey to understand the brevity and warmth of human life.'
  },
  {
    id: 'death-note',
    title: 'Death Note',
    englishTitle: 'Death Note',
    slug: 'death-note',
    poster: 'https://cdn.myanimelist.net/images/anime/9/9453l.jpg',
    rating: 8.62,
    year: 2006,
    genres: ['Supernatural', 'Suspense', 'Psychological'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Genius student Light Yagami finds a Shinigami notebook capable of killing anyone whose name is written inside, igniting a cat-and-mouse duel with detective L.'
  },
  {
    id: 'spy-family',
    title: 'Spy x Family',
    englishTitle: 'Spy x Family',
    slug: 'spy-x-family',
    poster: 'https://cdn.myanimelist.net/images/anime/1441/122795l.jpg',
    rating: 8.49,
    year: 2022,
    genres: ['Comedy', 'Slice of Life', 'Action'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Undercover agent Twilight creates a counterfeit family consisting of a telepathic daughter and an assassin wife, none aware of each other\'s secret identities.'
  },
  {
    id: 'fmab',
    title: 'Fullmetal Alchemist: Brotherhood',
    englishTitle: 'Fullmetal Alchemist: Brotherhood',
    slug: 'fullmetal-alchemist-brotherhood',
    poster: 'https://cdn.myanimelist.net/images/anime/1223/96541l.jpg',
    rating: 9.09,
    year: 2009,
    genres: ['Action', 'Adventure', 'Military'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'Two alchemist brothers Edward and Alphonse Elric search for the legendary Philosopher\'s Stone to restore their bodies after a catastrophic taboo ritual.'
  },
  {
    id: 'my-hero-academia',
    title: 'My Hero Academia',
    englishTitle: 'My Hero Academia',
    slug: 'my-hero-academia',
    poster: 'https://cdn.myanimelist.net/images/anime/10/78745l.jpg',
    rating: 7.86,
    year: 2016,
    genres: ['Action', 'School', 'Super Power'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'In a society where 80% have Quirks, powerless Izuku Midoriya inherits the power of the greatest hero All Might to attend UA High.'
  },
  {
    id: 'hunter-x-hunter',
    title: 'Hunter x Hunter (2011)',
    englishTitle: 'Hunter x Hunter',
    slug: 'hunter-x-hunter-2011',
    poster: 'https://cdn.myanimelist.net/images/anime/1337/99013l.jpg',
    rating: 9.04,
    year: 2011,
    genres: ['Adventure', 'Fantasy', 'Shounen'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'Gon Freecss embarks on a dangerous expedition to take the Hunter Exam and track down his legendary absent father Ging.'
  },
  {
    id: 'steins-gate',
    title: 'Steins;Gate',
    englishTitle: 'Steins;Gate',
    slug: 'steins-gate',
    poster: 'https://cdn.myanimelist.net/images/anime/1935/127974l.jpg',
    rating: 9.07,
    year: 2011,
    genres: ['Sci-Fi', 'Psychological', 'Suspense'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'Self-proclaimed mad scientist Rintaro Okabe accidentally invents a microwave that transmits messages back through time, spiraling across worldlines.'
  },
  {
    id: 'sword-art-online',
    title: 'Sword Art Online',
    englishTitle: 'Sword Art Online',
    slug: 'sword-art-online',
    poster: 'https://cdn.myanimelist.net/images/anime/11/39717l.jpg',
    rating: 7.20,
    year: 2012,
    genres: ['Action', 'Video Game', 'Fantasy'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'Players logged into the revolutionary NerveGear VRMMO are trapped in a deadly virtual world where in-game death results in physical death in reality.'
  },
  {
    id: 'tokyo-ghoul',
    title: 'Tokyo Ghoul',
    englishTitle: 'Tokyo Ghoul',
    slug: 'tokyo-ghoul',
    poster: 'https://cdn.myanimelist.net/images/anime/5/64449l.jpg',
    rating: 7.78,
    year: 2014,
    genres: ['Dark Fantasy', 'Horror', 'Supernatural'],
    streamingBadge: 'Crunchyroll / Hulu',
    synopsis: 'College student Ken Kaneki survives a deadly encounter with a flesh-eating ghoul only to wake up as Tokyo\'s first human-ghoul hybrid.'
  },
  {
    id: 'vinland-saga',
    title: 'Vinland Saga',
    englishTitle: 'Vinland Saga',
    slug: 'vinland-saga',
    poster: 'https://cdn.myanimelist.net/images/anime/1500/103005l.jpg',
    rating: 8.75,
    year: 2019,
    genres: ['Action', 'Historical', 'Drama'],
    streamingBadge: 'Netflix / Crunchyroll',
    synopsis: 'Young Viking Thorfinn enters the service of cunning mercenary Askeladd, plotting vengeance for his father\'s death amidst medieval English wars.'
  },
  {
    id: 'mob-psycho-100',
    title: 'Mob Psycho 100',
    englishTitle: 'Mob Psycho 100',
    slug: 'mob-psycho-100',
    poster: 'https://cdn.myanimelist.net/images/anime/8/80356l.jpg',
    rating: 8.49,
    year: 2016,
    genres: ['Action', 'Comedy', 'Supernatural'],
    streamingBadge: 'Crunchyroll / Netflix',
    synopsis: 'All-powerful psychic middle schooler Shigeo "Mob" Kageyama tries to live an ordinary youth without letting his emotional threshold reach 100% explosion.'
  }
];

interface AutoAnimeGalleryProps {
  onNavigateAnime: (slug: string) => void;
}

export const AutoAnimeGallery: React.FC<AutoAnimeGalleryProps> = ({ onNavigateAnime }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const total = VERIFIED_20_ANIME_GALLERY.length;
  const currentAnime = VERIFIED_20_ANIME_GALLERY[activeIndex];

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-advance slideshow every 4.5 seconds
  useEffect(() => {
    // Check if user has reduced-motion enabled
    const prefersReducedMotion = typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isPaused || prefersReducedMotion) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      handleNext();
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, handleNext]);

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      aria-label="Verified Anime Showcase Gallery"
      className="w-full max-w-5xl mx-auto px-4 my-8 text-left"
    >
      {/* Header with Counter and Play/Pause Controls */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Featured Anime Showcase</span>
            <span className="text-[11px] font-semibold text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded-full border border-zinc-700/60">
              20 Real Anime Works
            </span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Auto-advancing verified anime with authentic artwork. Click any title to view episodes &amp; streaming.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Play/Pause Button */}
          <button
            onClick={() => setIsPaused(!isPaused)}
            aria-label={isPaused ? 'Resume auto-advance' : 'Pause auto-advance'}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          {/* Prev/Next Controls */}
          <button
            onClick={handlePrev}
            aria-label="Previous anime image"
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-bold text-zinc-400 min-w-[40px] text-center">
            {activeIndex + 1} / {total}
          </span>
          <button
            onClick={handleNext}
            aria-label="Next anime image"
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Feature Slide Card */}
      <div
        onClick={() => onNavigateAnime(currentAnime.slug)}
        className="group relative overflow-hidden rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-indigo-500/60 shadow-2xl hover:shadow-[0_20px_40px_rgba(99,102,241,0.25)] transition-all duration-300 hover:scale-[1.015] cursor-pointer"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[320px] sm:min-h-[380px]">
          {/* Artwork Stage with Ken Burns Subtle Scale */}
          <div className="relative md:col-span-5 lg:col-span-4 overflow-hidden bg-zinc-900 flex items-center justify-center">
            {imageErrors[currentAnime.id] ? (
              <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center bg-zinc-900">
                <Tv className="w-12 h-12 text-zinc-600 mb-2" />
                <span className="text-sm font-bold text-zinc-300">{currentAnime.title}</span>
                <span className="text-xs text-zinc-500 mt-1">Official Artwork Loading</span>
              </div>
            ) : (
              <img
                src={currentAnime.poster}
                alt={`Official key artwork poster for ${currentAnime.title}`}
                loading="eager"
                onError={() => handleImageError(currentAnime.id)}
                className="w-full h-full object-cover object-center max-h-[420px] transition-transform duration-1000 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent md:hidden" />
          </div>

          {/* Details Content Stage */}
          <div className="relative md:col-span-7 lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-bold">
                  ★ {currentAnime.rating} / 10
                </span>
                <span className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300 text-xs font-medium">
                  {currentAnime.year}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{currentAnime.streamingBadge}</span>
                </span>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-indigo-300 transition-colors tracking-tight">
                  {currentAnime.title}
                </h3>
                {currentAnime.englishTitle && currentAnime.englishTitle !== currentAnime.title && (
                  <p className="text-xs text-zinc-400 font-medium mt-0.5">
                    {currentAnime.englishTitle}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {currentAnime.genres.map((g) => (
                  <span key={g} className="text-[11px] font-semibold text-zinc-400 bg-zinc-900 px-2.5 py-0.5 rounded-full border border-zinc-800">
                    {g}
                  </span>
                ))}
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-3 pt-1">
                {currentAnime.synopsis}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80">
              <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                <span>View Full Episode &amp; Streaming Guide</span>
                <span>→</span>
              </span>
              <span className="text-[10px] text-zinc-500">
                Slide {activeIndex + 1} of 20
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 20 Thumbnail Dots / Slider Nav */}
      <div className="flex items-center justify-center gap-1.5 mt-4 overflow-x-auto py-2">
        {VERIFIED_20_ANIME_GALLERY.map((anime, idx) => (
          <button
            key={anime.id}
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show ${anime.title} (Slide ${idx + 1})`}
            className={`transition-all rounded-full cursor-pointer ${
              idx === activeIndex
                ? 'w-7 h-2 bg-indigo-500 ring-2 ring-indigo-500/30'
                : 'w-2 h-2 bg-zinc-700 hover:bg-zinc-500'
            }`}
            title={anime.title}
          />
        ))}
      </div>
    </section>
  );
};
