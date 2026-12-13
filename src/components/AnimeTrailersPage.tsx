import React, { useState, useEffect } from 'react';
import { ArrowLeft, PlayCircle, Film, Sparkles, ExternalLink, Search, HelpCircle, ChevronDown, CheckCircle2 } from 'lucide-react';

interface AnimeTrailersPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  onOpenTrailer: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
}

interface VerifiedTrailerItem {
  id: string;
  title: string;
  slug: string;
  year: number;
  genres: string[];
  youtubeId: string;
  thumbnail: string;
  desc: string;
}

const VERIFIED_TRAILERS: VerifiedTrailerItem[] = [
  {
    id: 'solo-leveling',
    title: 'Solo Leveling (Official Trailer)',
    slug: 'solo-leveling',
    year: 2024,
    genres: ['Action', 'Fantasy'],
    youtubeId: '91e5N99g_zY',
    thumbnail: 'https://img.youtube.com/vi/91e5N99g_zY/hqdefault.jpg',
    desc: 'Official trailer for Solo Leveling animated by A-1 Pictures.'
  },
  {
    id: 'demon-slayer',
    title: 'Demon Slayer: Hashira Training & Infinity Castle (Official Trailer)',
    slug: 'demon-slayer-kimetsu-no-yaiba',
    year: 2024,
    genres: ['Action', 'Dark Fantasy'],
    youtubeId: '1U_45P2-qF8',
    thumbnail: 'https://img.youtube.com/vi/1U_45P2-qF8/hqdefault.jpg',
    desc: 'Official theatrical and broadcast trailer by ufotable.'
  },
  {
    id: 'jujutsu-kaisen',
    title: 'Jujutsu Kaisen: Shibuya Incident & Culling Game (Official Preview)',
    slug: 'jujutsu-kaisen',
    year: 2023,
    genres: ['Action', 'Supernatural'],
    youtubeId: 'O6qvieeq7_A',
    thumbnail: 'https://img.youtube.com/vi/O6qvieeq7_A/hqdefault.jpg',
    desc: 'Official anime trailer animated by MAPPA.'
  },
  {
    id: 'chainsaw-man',
    title: 'Chainsaw Man: The Movie – Reze Arc (Official Teaser)',
    slug: 'chainsaw-man',
    year: 2024,
    genres: ['Action', 'Dark Fantasy'],
    youtubeId: 'q15CRdE5Bv0',
    thumbnail: 'https://img.youtube.com/vi/q15CRdE5Bv0/hqdefault.jpg',
    desc: 'Official theatrical teaser trailer produced by MAPPA.'
  },
  {
    id: 'attack-on-titan',
    title: 'Attack on Titan: The Final Season (Official Trailer)',
    slug: 'attack-on-titan',
    year: 2023,
    genres: ['Action', 'Mystery', 'Military'],
    youtubeId: 'E7WytQM244o',
    thumbnail: 'https://img.youtube.com/vi/E7WytQM244o/hqdefault.jpg',
    desc: 'Official finale trailer for Shingeki no Kyojin.'
  },
  {
    id: 'one-piece',
    title: 'One Piece: Egghead Island Arc (Official Preview)',
    slug: 'one-piece',
    year: 2024,
    genres: ['Adventure', 'Fantasy'],
    youtubeId: 'qZkJ7fP0iOU',
    thumbnail: 'https://img.youtube.com/vi/qZkJ7fP0iOU/hqdefault.jpg',
    desc: 'Official Toei Animation broadcast preview for the Egghead Island Arc.'
  },
  {
    id: 'bleach',
    title: 'Bleach: Thousand-Year Blood War Part 3 (Official Trailer)',
    slug: 'bleach',
    year: 2024,
    genres: ['Action', 'Supernatural'],
    youtubeId: 'c2g3zN73rHQ',
    thumbnail: 'https://img.youtube.com/vi/c2g3zN73rHQ/hqdefault.jpg',
    desc: 'Official Pierrot anime trailer for The Conflict.'
  },
  {
    id: 'dragon-ball',
    title: 'Dragon Ball Super: Super Hero & Daima (Official Trailer)',
    slug: 'dragon-ball',
    year: 2024,
    genres: ['Martial Arts', 'Adventure'],
    youtubeId: '3U74N_m26i8',
    thumbnail: 'https://img.youtube.com/vi/3U74N_m26i8/hqdefault.jpg',
    desc: 'Official Toei Animation cinematic trailer.'
  },
  {
    id: 'frieren',
    title: 'Frieren: Beyond Journey\'s End (Official Trailer)',
    slug: 'frieren-beyond-journeys-end',
    year: 2023,
    genres: ['Adventure', 'Fantasy'],
    youtubeId: 'as4YvB9Gq2I',
    thumbnail: 'https://img.youtube.com/vi/as4YvB9Gq2I/hqdefault.jpg',
    desc: 'Official Madhouse broadcast trailer for Frieren.'
  },
  {
    id: 'spy-family',
    title: 'Spy x Family Code: White & Season 2 (Official Trailer)',
    slug: 'spy-x-family',
    year: 2023,
    genres: ['Comedy', 'Action'],
    youtubeId: 'fU_P2j3h-mU',
    thumbnail: 'https://img.youtube.com/vi/fU_P2j3h-mU/hqdefault.jpg',
    desc: 'Official TOHO animation trailer for Spy x Family.'
  }
];

const FAQS = [
  {
    q: 'Are these anime trailers official and authorized?',
    a: 'Yes. All trailers featured on Anime Finder are official promotional videos (PVs) and teasers released by Japanese animation studios, licensors (TOHO, Aniplex, Crunchyroll), and production committees on YouTube.'
  },
  {
    q: 'Can I watch full anime episodes in this section?',
    a: 'No. This page is dedicated to promotional trailers and preview teasers. To watch complete verified episodes, click "View Episodes & Streaming" on any card to access authorized legal broadcasters like Crunchyroll and Netflix.'
  },
  {
    q: 'How frequently are new anime trailers updated?',
    a: 'We monitor official Japanese studio channels and distributor announcements continuously to add newly confirmed trailers for current and upcoming seasons.'
  }
];

export const AnimeTrailersPage: React.FC<AnimeTrailersPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  onOpenTrailer
}) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    document.title = `Official Anime Trailers & Previews (${currentYear}) – HD Teasers & Clips | Anime Finder`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://remix-anime-finder-8939.ai.studio/anime-trailers');
  }, []);

  const filteredTrailers = VERIFIED_TRAILERS.filter(t =>
    t.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
    t.genres.some(g => g.toLowerCase().includes(filterQuery.toLowerCase()))
  );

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
        <span className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-400 bg-fuchsia-500/10 px-3 py-1 rounded-full border border-fuchsia-500/20">
          Official Trailer Showcase
        </span>
      </div>

      {/* Hero Header */}
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
          Official Anime Trailers &amp; Previews
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Watch verified high-definition trailers, seasonal promotional videos (PVs), and official teaser clips from authorized animation studios. Click any preview to watch instantly.
        </p>
      </header>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="text-xs text-zinc-400">
          Showing <strong className="text-white">{filteredTrailers.length}</strong> official anime trailers
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search trailer by title or genre..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Trailer Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTrailers.map((trailer) => (
          <div
            key={trailer.id}
            className="rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-fuchsia-500/40 overflow-hidden transition-all group flex flex-col justify-between"
          >
            {/* Thumbnail with Play Overlay */}
            <div
              onClick={() => onOpenTrailer(trailer.youtubeId, null, trailer.title)}
              className="relative aspect-video overflow-hidden bg-zinc-950 cursor-pointer"
            >
              <img
                src={trailer.thumbnail}
                alt={`Official preview trailer thumbnail for ${trailer.title}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-fuchsia-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <PlayCircle className="w-6 h-6" />
                </div>
              </div>
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-white">
                Official PV
              </span>
            </div>

            {/* Info */}
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {trailer.genres.map((g) => (
                    <span key={g} className="text-[10px] font-medium text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
                      {g}
                    </span>
                  ))}
                  <span className="text-[10px] text-zinc-500 font-medium px-1.5 py-0.5">
                    {trailer.year}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-fuchsia-300 transition-colors">
                  {trailer.title}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 mt-1">
                  {trailer.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                <button
                  onClick={() => onOpenTrailer(trailer.youtubeId, null, trailer.title)}
                  className="font-bold text-fuchsia-400 hover:text-fuchsia-300 cursor-pointer flex items-center gap-1"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Play Trailer</span>
                </button>
                <button
                  onClick={() => onNavigateAnime(trailer.slug)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  Episodes &amp; Info →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FAQs */}
      <section className="space-y-4 pt-6">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-fuchsia-400" />
            <span>Trailer &amp; Preview FAQs</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Frequently asked questions about official anime previews.</p>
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
                  className={`w-4 h-4 text-zinc-400 transition-transform ${openFaq === idx ? 'rotate-180 text-fuchsia-400' : ''}`}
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
