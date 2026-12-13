import React from 'react';
import {
  Sparkles,
  HelpCircle,
  Tv,
  Compass,
  Film,
  Flame,
  ChevronDown,
  Layers,
  Heart,
  TrendingUp,
} from 'lucide-react';
import { toAnimeSlug } from '../utils/slug';

export const SEOContent: React.FC = () => {
  const featuredTitles = [
    { title: 'Solo Leveling', year: 2024, genre: 'Action / Fantasy' },
    { title: 'Attack on Titan', year: 2013, genre: 'Action / Mystery' },
    { title: 'Demon Slayer: Kimetsu no Yaiba', year: 2019, genre: 'Action / Supernatural' },
    { title: 'JUJUTSU KAISEN', year: 2020, genre: 'Action / Supernatural' },
    { title: 'One Piece', year: 1999, genre: 'Adventure / Fantasy' },
    { title: 'Death Note', year: 2006, genre: 'Psychological / Thriller' },
    { title: 'Chainsaw Man', year: 2022, genre: 'Action / Dark Fantasy' },
    { title: 'Spy x Family', year: 2022, genre: 'Comedy / Slice of Life' },
  ];

  return (
    <details open className="mt-16 pt-8 border-t border-zinc-800/80 text-left max-w-4xl mx-auto w-full group">
      <summary className="cursor-pointer select-none list-none flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-zinc-900/70 hover:bg-zinc-900 border border-zinc-800 hover:border-cyan-500/40 transition-all text-white font-black text-sm sm:text-base shadow-lg">
        <span className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <span>Explore Anime Finder Guides, Recommendations & Streaming Details</span>
        </span>
        <ChevronDown className="w-5 h-5 text-zinc-400 group-open:rotate-180 transition-transform duration-200" />
      </summary>

      <div className="mt-8 space-y-10">
        {/* 1. Discover Your Next Anime */}
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span>Discover Your Next Anime</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Anime Finder is an intelligent anime search engine engineered to help you navigate thousands of anime series effortlessly. Whether you are a lifelong fan looking for your next binge-worthy adventure or a newcomer curious about Japanese animation, our platform cross-references verified data from AniList and community databases to match your preferences with the best available shows.
          </p>
        </section>

        {/* 2. AI Anime Recommendations */}
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-400" />
            <span>AI Anime Recommendations</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Finding a great series should not feel like trial and error. Anime Finder leverages context-aware artificial intelligence to analyze story themes, pacing, character dynamics, and community ratings. When you ask natural questions like <em>"What anime should I watch if I liked Death Note?"</em> or <em>"Fast-paced psychological thrillers under 24 episodes"</em>, our assistant generates personalized recommendations complete with match scores and spoiler-free reasoning.
          </p>
        </section>

        {/* 3. Search Anime by Genre and Mood */}
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" />
            <span>Search Anime by Genre and Mood</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Filter your search by specific tastes and viewing moods. Discover high-stakes Shounen battles, heartwarming romance comedies, thought-provoking Sci-Fi, cozy slice-of-life stories, or dark fantasy epics. You can also specify episode constraints, release eras, or audio dub preferences (including English and Hindi dubbed availability) to find the exact format that fits your schedule.
          </p>
        </section>

        {/* 4. Find Anime Similar to Your Favorites */}
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-400" />
            <span>Find Anime Similar to Your Favorites</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Loved a particular anime and craving more stories with similar worldbuilding or character chemistry? Use our similarity engine to locate titles that share thematic DNA with your favorite franchises. Compare narrative pacing, animation style, and character archetypes side-by-side to discover spiritual successors to classics.
          </p>
        </section>

        {/* 5. Explore New and Trending Anime */}
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <span>Explore New and Trending Anime</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Stay up to date with currently airing seasonal series and highly anticipated upcoming releases. Our live catalogues track broadcasting status, premiere schedules, episode releases, and viewer trends so you never miss a breakout hit or the next season of an ongoing favorite.
          </p>

          {/* Crawlable Internal Links to Real Anime Detail Pages */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            {featuredTitles.map((item) => {
              const slug = toAnimeSlug(item.title);
              return (
                <a
                  key={slug}
                  href={`/anime/${slug}`}
                  className="p-3 rounded-xl bg-zinc-950/70 hover:bg-zinc-800/90 border border-zinc-800 hover:border-indigo-500/40 text-left transition-all group/item shadow-sm"
                >
                  <span className="block font-bold text-white text-xs group-hover/item:text-indigo-300 transition-colors truncate">
                    {item.title}
                  </span>
                  <span className="block text-[10px] text-zinc-500 mt-0.5 truncate">
                    {item.genre} • {item.year}
                  </span>
                  <span className="block text-[10px] font-semibold text-cyan-400 mt-1">
                    Details & Streaming →
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* 6. Find Where to Watch Your Favorite Anime (Requirement 5) */}
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Tv className="w-5 h-5 text-emerald-400" />
            <span>Find Where to Watch Your Favorite Anime</span>
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Anime Finder makes it straightforward to discover where to stream your favorite anime series legally and safely. For every title in our catalogue, we aggregate real-time release details, seasonal broadcast statuses, episode counts, and verified streaming destinations including Crunchyroll, Netflix, Hulu, and official distributor channels. We also disclose external site directories such as AnimeXstream and AniMovie so you have complete visibility into where series may be indexed. Regional broadcasting agreements vary significantly across territories, so our streaming guide helps you identify the right platform for your region while exploring related recommendations.
          </p>
        </section>

        {/* 7. Frequently Asked Questions (Requirement 5) */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions</span>
          </h2>
          <div className="space-y-3.5">
            <div className="bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-1">Where can I find where to watch an anime?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                You can search for any anime using the search bar above or navigate directly to its dedicated detail page (for example, <code>/anime/solo-leveling</code>). Each anime page features a dedicated "Where to Watch" section listing verified legal streaming platforms such as Crunchyroll, Netflix, and Hulu, alongside external site directories.
              </p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-1">How do I check an anime's episode information?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Visit the anime's detail page to view its comprehensive Episode Guide. You will see verified total episode counts, broadcast status (such as Airing or Finished), season release years, and direct links to verified episode watch pages or official distributor listings.
              </p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-1">Can I find anime similar to my favorite series?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Yes! You can ask our AI assistant queries like "Anime like Solo Leveling" or click the "Find Similar" button on any anime detail page. Our recommendation engine cross-references themes, narrative pacing, genres, and community ratings to present curated series that share storytelling DNA with your favorites.
              </p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-1">Why might streaming availability differ by country?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Anime streaming licenses are negotiated and granted on a country-by-country or regional basis. A series licensed to Netflix or Hulu in North America might be exclusively streamed on Crunchyroll, Muse Asia, or Ani-One in other territories. We recommend confirming availability on your regional platform catalog.
              </p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl">
              <h3 className="text-sm font-bold text-white mb-1">What happens if a streaming link cannot be verified?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                We adhere to strict data integrity: if an exact episode destination or licensed streaming link cannot be independently verified, we never invent placeholder links. Instead, Anime Finder provides clear links to the anime's official information hub (such as AniList or official studio websites) so you can safely verify legitimate availability.
              </p>
            </div>
          </div>
        </section>
      </div>
    </details>
  );
};
