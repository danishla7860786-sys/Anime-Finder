import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, Flame, Heart, Compass, Star, HelpCircle, ChevronDown, CheckCircle2, ArrowRight } from 'lucide-react';

interface AnimeRecommendationsPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  onRunSearchPrompt: (prompt: string) => void;
}

interface RecGroup {
  id: string;
  title: string;
  badge: string;
  badgeColor: string;
  description: string;
  animeList: {
    title: string;
    slug: string;
    poster: string;
    rating: number;
    matchReason: string;
  }[];
}

const RECOMMENDATION_COLLECTIONS: RecGroup[] = [
  {
    id: 'solo-leveling-fans',
    title: 'Anime Like Solo Leveling (Fast Progression & Supernatural Action)',
    badge: 'Popular Comparison',
    badgeColor: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
    description: 'If you loved Sung Jinwoo\'s rapid evolution, dark dungeon crawls, and shadow summons, these high-stakes series match the energy.',
    animeList: [
      {
        title: 'Jujutsu Kaisen',
        slug: 'jujutsu-kaisen',
        poster: 'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg',
        rating: 8.60,
        matchReason: 'Intense hand-to-hand and domain combat with dark supernatural stakes.'
      },
      {
        title: 'Chainsaw Man',
        slug: 'chainsaw-man',
        poster: 'https://cdn.myanimelist.net/images/anime/1806/126216l.jpg',
        rating: 8.45,
        matchReason: 'Gritty monster-hunting battles, high-velocity pacing, and devil contracts.'
      },
      {
        title: 'Attack on Titan',
        slug: 'attack-on-titan',
        poster: 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg',
        rating: 8.56,
        matchReason: 'Relentless desperation, mystery survival, and monumental power shifts.'
      }
    ]
  },
  {
    id: 'naruto-fans',
    title: 'Anime Like Naruto (Classic Shounen & Epic Journeys)',
    badge: 'Shounen Cornerstones',
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
    description: 'Expansive worldbuilding, unforgettable rivalries, and determined underdogs striving to protect their friends and master forbidden arts.',
    animeList: [
      {
        title: 'One Piece',
        slug: 'one-piece',
        poster: 'https://cdn.myanimelist.net/images/anime/6/73245l.jpg',
        rating: 8.73,
        matchReason: 'Unmatched long-form storytelling, deep lore, and camaraderie across seas.'
      },
      {
        title: 'Bleach',
        slug: 'bleach',
        poster: 'https://cdn.myanimelist.net/images/anime/3/40451l.jpg',
        rating: 7.93,
        matchReason: 'Big Three companion with iconic transformations and spiritual warfare.'
      },
      {
        title: 'Hunter x Hunter (2011)',
        slug: 'hunter-x-hunter-2011',
        poster: 'https://cdn.myanimelist.net/images/anime/1337/99013l.jpg',
        rating: 9.04,
        matchReason: 'Masterclass tactical Nen power system and layered adventure arcs.'
      }
    ]
  },
  {
    id: 'beginners',
    title: 'Best Anime for Beginners (Instantly Engaging)',
    badge: 'Starter Guide',
    badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
    description: 'Accessible, universally acclaimed shows with compelling hooks and fast starts that make perfect first anime watches.',
    animeList: [
      {
        title: 'Death Note',
        slug: 'death-note',
        poster: 'https://cdn.myanimelist.net/images/anime/9/9453l.jpg',
        rating: 8.62,
        matchReason: 'Gripping psychological crime thriller accessible to anyone who loves drama.'
      },
      {
        title: 'Demon Slayer: Kimetsu no Yaiba',
        slug: 'demon-slayer-kimetsu-no-yaiba',
        poster: 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg',
        rating: 8.48,
        matchReason: 'Flawless visual animation, heartfelt sibling bond, and straightforward story.'
      },
      {
        title: 'Spy x Family',
        slug: 'spy-x-family',
        poster: 'https://cdn.myanimelist.net/images/anime/1441/122795l.jpg',
        rating: 8.49,
        matchReason: 'Charming blend of covert spy comedy, family warmth, and light action.'
      }
    ]
  },
  {
    id: 'romance',
    title: 'Best Romance & Comedy Anime (Heartwarming & Fun)',
    badge: 'Romance & Humor',
    badgeColor: 'border-rose-500/30 text-rose-400 bg-rose-500/10',
    description: 'High school romantic comedies, sharp wit, wholesome character chemistry, and heartwarming emotional moments.',
    animeList: [
      {
        title: 'Kaguya-sama: Love Is War',
        slug: 'kaguya-sama-love-is-war',
        poster: 'https://cdn.myanimelist.net/images/anime/1295/106591l.jpg',
        rating: 8.41,
        matchReason: 'Brilliant mind-game romantic comedy between two genius student council leaders.'
      },
      {
        title: 'Horimiya',
        slug: 'horimiya',
        poster: 'https://cdn.myanimelist.net/images/anime/1695/111486l.jpg',
        rating: 8.20,
        matchReason: 'Genuinely sweet and realistic high school romance between contrasting peers.'
      },
      {
        title: 'Toradora!',
        slug: 'toradora',
        poster: 'https://cdn.myanimelist.net/images/anime/13/22123l.jpg',
        rating: 8.08,
        matchReason: 'Classic emotional coming-of-age romance with memorable character arcs.'
      }
    ]
  }
];

const FAQS = [
  {
    q: 'How does Anime Finder generate recommendations?',
    a: 'Anime Finder combines structured metadata (genres, episode count, official studio credits, MyAnimeList scoring) with natural language AI. You can ask specific questions like "Funny romance anime under 24 episodes" or "Anime like Solo Leveling" to receive personalized answers.'
  },
  {
    q: 'What is the absolute best anime for a complete beginner to watch?',
    a: 'Death Note is widely considered the best starter anime for suspense lovers due to its realistic setting and gripping intellectual cat-and-mouse duel. For fantasy and action, Demon Slayer: Kimetsu no Yaiba offers accessible storytelling with world-class animation.'
  },
  {
    q: 'Can I find recommendations tailored to my preferred language (English Dub vs Sub)?',
    a: 'Yes! Anime Finder verifies English dubbing and subtitle availability on authorized platforms, so you can filter specifically for English-dubbed shows.'
  }
];

export const AnimeRecommendationsPage: React.FC<AnimeRecommendationsPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  onRunSearchPrompt
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Anime Recommendations – Best Anime to Watch by Genre & Mood | Anime Finder';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://remix-anime-finder-8939.ai.studio/anime-recommendations');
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
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
          Curated Discovery Guide
        </span>
      </div>

      {/* Hero Header */}
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
          Anime Recommendations &amp; Top Picks
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Find what to watch next based on your favorite series, preferred genres, and viewing mood. Explore curated collections with verified episode guides and official streaming links.
        </p>
      </header>

      {/* Interactive AI Prompt Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-purple-950/50 to-zinc-900 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base font-bold text-white flex items-center justify-center sm:justify-start gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Looking for Something Custom?</span>
          </h3>
          <p className="text-xs text-zinc-300">
            Ask our natural-language AI to recommend series based on episode count, dark tone, comedy, or specific plot elements.
          </p>
        </div>
        <button
          onClick={() => {
            onNavigateHome();
          }}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer shrink-0 shadow-lg shadow-indigo-600/30"
        >
          Ask Anime Finder AI →
        </button>
      </div>

      {/* Curated Recommendation Groups */}
      <div className="space-y-10">
        {RECOMMENDATION_COLLECTIONS.map((col) => (
          <section key={col.id} className="space-y-4">
            <div className="border-b border-zinc-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-white">{col.title}</h2>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${col.badgeColor}`}>
                    {col.badge}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">{col.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {col.animeList.map((anime) => (
                <div
                  key={anime.slug}
                  onClick={() => onNavigateAnime(anime.slug)}
                  className="rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-indigo-500/50 overflow-hidden cursor-pointer group flex flex-col justify-between transition-all"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-zinc-950">
                    <img
                      src={anime.poster}
                      alt={`Cover artwork for ${anime.title}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/80 text-[10px] font-bold text-amber-300">
                      ★ {anime.rating}
                    </div>
                  </div>

                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">
                        {anime.title}
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        {anime.matchReason}
                      </p>
                    </div>
                    <div className="pt-2 text-xs font-semibold text-indigo-400 flex items-center justify-between">
                      <span>View Anime &amp; Streaming</span>
                      <span>→</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* FAQs */}
      <section className="space-y-4 pt-6">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Recommendation FAQs</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Common questions about anime recommendations and finding similar shows.</p>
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
