import React, { useState, useEffect } from 'react';
import { ArrowLeft, ExternalLink, ShieldCheck, HelpCircle, ChevronDown, Sparkles, CheckCircle2, Film, Tv, Globe, Search } from 'lucide-react';

interface WhereToWatchPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  onSearchQuery?: (q: string) => void;
}

const POPULAR_VERIFIED_ANIME = [
  { title: 'Solo Leveling', slug: 'solo-leveling', badge: 'Crunchyroll' },
  { title: 'Demon Slayer: Kimetsu no Yaiba', slug: 'demon-slayer-kimetsu-no-yaiba', badge: 'Crunchyroll / Netflix' },
  { title: 'One Piece', slug: 'one-piece', badge: 'Crunchyroll / Netflix' },
  { title: 'Jujutsu Kaisen', slug: 'jujutsu-kaisen', badge: 'Crunchyroll / Netflix' },
  { title: 'Attack on Titan', slug: 'attack-on-titan', badge: 'Crunchyroll / Hulu' },
  { title: 'Naruto', slug: 'naruto', badge: 'Crunchyroll / Netflix' },
  { title: 'Chainsaw Man', slug: 'chainsaw-man', badge: 'Crunchyroll / Hulu' },
  { title: 'Bleach', slug: 'bleach', badge: 'Hulu / Disney+' },
  { title: 'Dragon Ball', slug: 'dragon-ball', badge: 'Crunchyroll / Hulu' },
  { title: 'Spy x Family', slug: 'spy-x-family', badge: 'Crunchyroll / Netflix' },
  { title: 'Frieren: Beyond Journey\'s End', slug: 'frieren-beyond-journeys-end', badge: 'Crunchyroll' },
  { title: 'Fullmetal Alchemist: Brotherhood', slug: 'fullmetal-alchemist-brotherhood', badge: 'Crunchyroll / Hulu' },
];

const PLATFORMS_GUIDE = [
  { name: 'Crunchyroll', type: 'Subscription & Ad-Supported', tag: 'Largest Anime Library', audio: 'Subtitles & Dubs', regions: 'Worldwide', url: 'https://www.crunchyroll.com', description: 'Comprehensive licensed anime catalog with same-day simulcasts.', color: 'border-amber-500/30 text-amber-400 bg-amber-500/10' },
  { name: 'Netflix', type: 'Subscription Streaming', tag: 'Global Originals', audio: 'Multi-language', regions: 'Global', url: 'https://www.netflix.com', description: 'Home to major anime hits like Demon Slayer and Jujutsu Kaisen.', color: 'border-red-500/30 text-red-400 bg-red-500/10' },
  { name: 'HIDIVE', type: 'Subscription Streaming', tag: 'Exclusive Simuldubs', audio: 'English Dub / Sub', regions: 'North America & Global', url: 'https://www.hidive.com', description: 'Seasonal anime and romantic comedies like Oshi no Ko.', color: 'border-blue-500/30 text-blue-400 bg-blue-500/10' },
  { name: 'Amazon Prime Video', type: 'Subscription Streaming', tag: 'Blockbuster Movies', audio: 'Sub & Dub', regions: 'Global', url: 'https://www.primevideo.com', description: 'Cinematic anime films like Evangelion and Vinland Saga.', color: 'border-sky-500/30 text-sky-400 bg-sky-500/10' },
  { name: 'Disney+ / Hotstar', type: 'Subscription Streaming', tag: 'Exclusive Simulcasts', audio: 'Multi-language', regions: 'Global & South Asia', url: 'https://www.disneyplus.com', description: 'Bleach: Thousand-Year Blood War and Tokyo Revengers.', color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10' },
  { name: 'Bilibili', type: 'Freemium / Subscription', tag: 'Donghua & Anime Hub', audio: 'Multi-sub', regions: 'Southeast Asia & Global', url: 'https://www.bilibili.tv', description: 'Top platform for trending Japanese anime and Chinese animation.', color: 'border-pink-500/30 text-pink-400 bg-pink-500/10' },
  { name: 'JioCinema', type: 'Free / Premium', tag: 'South Asia Hub', audio: 'Sub & Dub', regions: 'India', url: 'https://www.jiocinema.com', description: 'Popular anime catalog for viewers in South Asia.', color: 'border-violet-500/30 text-violet-400 bg-violet-500/10' },
  { name: 'Hulu', type: 'Subscription', tag: 'US Catalog', audio: 'English Dub / Sub', regions: 'United States', url: 'https://www.hulu.com', description: 'Licensed library including Attack on Titan and My Hero Academia.', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' },
  { name: 'IQIYI', type: 'Freemium', tag: 'Pan-Asian Hub', audio: 'Multi-sub', regions: 'Global', url: 'https://www.iq.com', description: 'Major streaming destination for popular anime and Asian dramas.', color: 'border-green-500/30 text-green-400 bg-green-500/10' },
  { name: 'Tubi TV', type: 'Free Ad-Supported', tag: 'Free Series', audio: 'English', regions: 'US, CA, AU', url: 'https://tubitv.com', description: 'Free legal streaming service featuring anime series.', color: 'border-orange-500/30 text-orange-400 bg-orange-500/10' },
  { name: 'RetroCrush', type: 'Free / Subscription', tag: 'Vintage Anime', audio: 'Sub / Dub', regions: 'North America', url: 'https://www.retrocrush.tv', description: 'Classic 70s, 80s, and 90s anime masterpieces.', color: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10' },
  { name: 'Pluto TV', type: 'Free FAST', tag: 'Live Channels', audio: 'English', regions: 'Global', url: 'https://pluto.tv', description: '24/7 live anime channels and on-demand content.', color: 'border-purple-500/30 text-purple-400 bg-purple-500/10' },
  { name: 'Apple TV+', type: 'Digital Purchase', tag: 'HD Movies', audio: 'Multi-audio', regions: 'Global', url: 'https://tv.apple.com', description: 'Rent or purchase cinematic anime movies in 4K HDR.', color: 'border-zinc-500/30 text-zinc-300 bg-zinc-800/50' },
  { name: 'YouTube Anime', type: 'Free Distribution', tag: 'Muse Asia & Ani-One', audio: 'Subtitled', regions: 'Asia & Global', url: 'https://www.youtube.com', description: 'Official channels offering hundreds of free anime series.', color: 'border-red-600/30 text-red-500 bg-red-600/10' },
  { name: 'Rakuten Viki', type: 'Subscription', tag: 'Asian Dramas', audio: 'Subtitles', regions: 'Global', url: 'https://www.viki.com', description: 'Live-action anime adaptations and Asian dramas.', color: 'border-blue-600/30 text-blue-400 bg-blue-600/10' },
  { name: 'AnimeXStream', type: 'Community Portal', tag: 'Fast-Access Index', audio: 'Sub / Dub', regions: 'Global', url: 'https://animexstream.site/', description: 'Fast access streaming links across multiple servers.', color: 'border-purple-600/30 text-purple-300 bg-purple-600/10' },
  { name: 'AniMovie', type: 'AI Platform', tag: 'Smart Recommendations', audio: 'Sub / Dub', regions: 'Global', url: 'https://animovie.ai.studio', description: 'Interactive anime discovery and video streaming portal.', color: 'border-teal-500/30 text-teal-400 bg-teal-500/10' },
  { name: 'MovieBox', type: 'Streaming Index', tag: 'Video Aggregator', audio: 'Sub / Dub', regions: 'Global', url: 'https://moviebox.online', description: 'Aggregated video streaming database indexing anime.', color: 'border-indigo-600/30 text-indigo-300 bg-indigo-600/10' },
  { name: 'AniWave Hub', type: 'Community Directory', tag: 'Tracker Index', audio: 'Sub / Dub', regions: 'Global', url: 'https://aniwave.vc', description: 'Community archiving and episode tracking portal.', color: 'border-rose-500/30 text-rose-400 bg-rose-500/10' },
  { name: 'GogoAnime TV', type: 'Streaming Index', tag: 'Classic Archive', audio: 'Sub / Dub', regions: 'Global', url: 'https://gogoanimehd.io', description: 'Long-running community anime streaming index.', color: 'border-amber-600/30 text-amber-300 bg-amber-600/10' },
  { name: 'ZoroX / AniWatch', type: 'HD Directory', tag: 'High Definition', audio: 'Sub / Dub', regions: 'Global', url: 'https://zorox.to', description: 'Popular HD anime streaming catalog and community watch directory.', color: 'border-cyan-600/30 text-cyan-300 bg-cyan-600/10' },
  { name: 'AnimePahe', type: 'Compressed Directory', tag: 'Lightweight', audio: 'Sub', regions: 'Global', url: 'https://animepahe.ru', description: 'High-speed streaming portal with compressed episode encodes.', color: 'border-emerald-600/30 text-emerald-300 bg-emerald-600/10' },
  { name: '9Anime Stream', type: 'Watch Index', tag: 'Series Database', audio: 'Sub / Dub', regions: 'Global', url: 'https://9animetv.to', description: 'Extensive community catalog of trending anime.', color: 'border-violet-600/30 text-violet-300 bg-violet-600/10' },
  { name: 'AniMixPlay Hub', type: 'Streaming Portal', tag: 'Fast Player', audio: 'Sub / Dub', regions: 'Global', url: 'https://animixplay.to', description: 'Smooth web-based video player for anime episodes.', color: 'border-pink-600/30 text-pink-300 bg-pink-600/10' },
  { name: 'Kissanime Archive', type: 'Legacy Index', tag: 'Historical Catalog', audio: 'Sub / Dub', regions: 'Global', url: 'https://kissanime.com.de', description: 'Historical catalog and fan preservation portal.', color: 'border-yellow-600/30 text-yellow-300 bg-yellow-600/10' },
  { name: 'AnimeHeaven', type: 'Streaming Index', tag: 'Dub Haven', audio: 'English Dub', regions: 'Global', url: 'https://animeheaven.me', description: 'Dedicated hub for English dubbed anime series.', color: 'border-blue-700/30 text-blue-300 bg-blue-700/10' },
  { name: 'ChroAnime', type: 'Chronological Watcher', tag: 'Timeline Index', audio: 'Sub / Dub', regions: 'Global', url: 'https://chroanime.com', description: 'Watch anime in strict chronological story order.', color: 'border-indigo-700/30 text-indigo-300 bg-indigo-700/10' },
  { name: 'LiveChart.me', type: 'Schedule Directory', tag: 'Seasonal Finder', audio: 'Official Links', regions: 'Global', url: 'https://www.livechart.me', description: 'Comprehensive seasonal anime schedule and official streaming links.', color: 'border-teal-700/30 text-teal-300 bg-teal-700/10' },
  { name: 'LiveChart Watch', type: 'Streaming Map', tag: 'Territory Links', audio: 'Sub / Dub', regions: 'Global', url: 'https://www.livechart.me/streaming', description: 'Direct links to official legal streaming providers by country.', color: 'border-emerald-700/30 text-emerald-300 bg-emerald-700/10' },
  { name: 'Anilist Stream', type: 'Community Database', tag: 'External Links', audio: 'Official', regions: 'Global', url: 'https://anilist.co', description: 'Comprehensive anime database with official streaming source links.', color: 'border-sky-700/30 text-sky-300 bg-sky-700/10' },
  { name: 'MyAnimeList Watch', type: 'Official Database', tag: 'MAL Streaming', audio: 'Licensed', regions: 'Global', url: 'https://myanimelist.net', description: 'Official anime database and streaming partner directory.', color: 'border-blue-800/30 text-blue-200 bg-blue-800/10' },
  { name: 'AsianCrush', type: 'Free Streaming', tag: 'Asian Cinema', audio: 'Subtitles', regions: 'North America', url: 'https://www.asiancrush.com', description: 'Free ad-supported platform for Asian movies and anime.', color: 'border-orange-700/30 text-orange-300 bg-orange-700/10' },
  { name: 'Midnight Pulp', type: 'Streaming Service', tag: 'Cult & Anime', audio: 'Sub / Dub', regions: 'North America', url: 'https://www.midnightpulp.com', description: 'Cult classic anime and genre entertainment.', color: 'border-purple-700/30 text-purple-300 bg-purple-700/10' },
  { name: 'YuppTV Anime', type: 'OTT Platform', tag: 'South Asian Streaming', audio: 'Regional Dubs', regions: 'Global & India', url: 'https://www.yupptv.com', description: 'OTT platform with multi-channel streaming options.', color: 'border-red-700/30 text-red-300 bg-red-700/10' },
  { name: 'Tata Play Binge', type: 'Aggregator App', tag: 'OTT Bundle', audio: 'Multi-lingual', regions: 'India', url: 'https://www.tataplaybinge.com', description: 'Streaming aggregator bundling multiple anime platforms.', color: 'border-pink-700/30 text-pink-300 bg-pink-700/10' },
  { name: 'Airtel Xstream', type: 'Media Hub', tag: 'OTT Channels', audio: 'Multi-lingual', regions: 'India', url: 'https://www.airtelxstream.in', description: 'Digital entertainment platform with anime catalogs.', color: 'border-amber-700/30 text-amber-300 bg-amber-700/10' },
  { name: 'Viu Global', type: 'Streaming Service', tag: 'Asian Content', audio: 'Sub / Dub', regions: 'Asia & Middle East', url: 'https://www.viu.com', description: 'Popular streaming service for Asian shows and anime.', color: 'border-yellow-700/30 text-yellow-300 bg-yellow-700/10' },
  { name: 'MeWATCH', type: 'Mediacorp OTT', tag: 'Singapore Media', audio: 'Subtitles', regions: 'Singapore', url: 'https://www.mewatch.sg', description: 'Official Singapore media streaming service with anime.', color: 'border-emerald-800/30 text-emerald-200 bg-emerald-800/10' },
  { name: 'CatchPlay+', type: 'Movie & Anime Portal', tag: 'Cinematic Hub', audio: 'Sub / Dub', regions: 'Southeast Asia', url: 'https://www.catchplay.com', description: 'Premium movie and anime streaming service.', color: 'border-cyan-700/30 text-cyan-300 bg-cyan-700/10' },
  { name: 'Bilibili Global', type: 'International App', tag: 'Anime Simulcasts', audio: 'Multi-sub', regions: 'Worldwide', url: 'https://www.bilibili.tv/en', description: 'International portal for simulcasted anime series.', color: 'border-pink-800/30 text-pink-200 bg-pink-800/10' },
  { name: 'WeTV', type: 'Tencent Video', tag: 'Asian Animation', audio: 'Multi-sub', regions: 'Global', url: 'https://wetv.vip', description: 'Streaming service featuring top animated series and anime.', color: 'border-teal-800/30 text-teal-200 bg-teal-800/10' },
  { name: 'GagaOOLala', type: 'LGBTQ+ & Anime', tag: 'Specialized Catalog', audio: 'Subtitles', regions: 'Global', url: 'https://www.gagaoolala.com', description: 'Streaming platform with diverse niche animated series.', color: 'border-purple-800/30 text-purple-200 bg-purple-800/10' },
  { name: 'Plex TV', type: 'Free FAST Streaming', tag: 'Free Movies & Shows', audio: 'English', regions: 'Global', url: 'https://www.plex.tv', description: 'Free ad-supported streaming movies and anime.', color: 'border-yellow-800/30 text-yellow-200 bg-yellow-800/10' },
  { name: 'Roku Channel', type: 'Free Streaming', tag: 'Ad-Supported TV', audio: 'English', regions: 'US & Global', url: 'https://therokuchannel.roku.com', description: 'Free streaming channel featuring anime shows.', color: 'border-purple-900/30 text-purple-200 bg-purple-900/10' },
  { name: 'Vudu / Fandango', type: 'Storefront', tag: 'Digital Purchase', audio: 'Sub / Dub', regions: 'United States', url: 'https://www.vudu.com', description: 'Buy or rent full seasons of classic and modern anime.', color: 'border-blue-900/30 text-blue-200 bg-blue-900/10' },
  { name: 'Microsoft Movies & TV', type: 'Digital Store', tag: 'Xbox Store', audio: 'Sub / Dub', regions: 'Global', url: 'https://www.microsoft.com', description: 'Digital anime season purchases and rentals.', color: 'border-sky-900/30 text-sky-200 bg-sky-900/10' },
  { name: 'Google TV', type: 'Digital Store', tag: 'Play Movies Hub', audio: 'Sub / Dub', regions: 'Global', url: 'https://tv.google', description: 'Purchase anime series and movies directly on Google TV.', color: 'border-red-900/30 text-red-200 bg-red-900/10' },
  { name: 'Amazon Freevee', type: 'Free Streaming', tag: 'Ad-Supported TV', audio: 'English', regions: 'US, UK, DE', url: 'https://www.amazon.com/freevee', description: 'Free ad-supported video streaming with anime options.', color: 'border-sky-800/30 text-sky-200 bg-sky-800/10' },
  { name: 'Stremio Addons', type: 'Media Center', tag: 'Streaming Addon', audio: 'Sub / Dub', regions: 'Global', url: 'https://www.stremio.com', description: 'Modern media center supporting community anime streaming addons.', color: 'border-indigo-900/30 text-indigo-200 bg-indigo-900/10' },
  { name: 'Kodi Anime Addons', type: 'Media Center', tag: 'Open Source', audio: 'Sub / Dub', regions: 'Global', url: 'https://kodi.tv', description: 'Open source media player with community anime streaming plugins.', color: 'border-cyan-900/30 text-cyan-200 bg-cyan-900/10' },
  { name: 'AniLab App', type: 'Mobile Directory', tag: 'App Tracker', audio: 'Sub / Dub', regions: 'Global', url: 'https://anilab.app', description: 'Mobile application tracker for streaming releases.', color: 'border-emerald-900/30 text-emerald-200 bg-emerald-900/10' },
  { name: 'Saikou App Hub', type: 'Open Source Client', tag: 'Streaming Client', audio: 'Sub / Dub', regions: 'Global', url: 'https://saikou.me', description: 'All-in-one anime and manga streaming application hub.', color: 'border-amber-900/30 text-amber-200 bg-amber-900/10' },
  { name: 'Aniyomi App', type: 'Manga & Anime Client', tag: 'Open Source Reader/Player', audio: 'Sub / Dub', regions: 'Global', url: 'https://aniyomi.org', description: 'Fork of Tachiyomi featuring anime streaming extensions.', color: 'border-rose-900/30 text-rose-200 bg-rose-900/10' }
];

const FAQS = [
  {
    q: 'Where can I watch anime online legally?',
    a: 'You can stream anime legally through authorized license holders including Crunchyroll, Netflix, Hulu, Amazon Prime Video, Disney+, and free channels like Muse Asia and Ani-One. Anime Finder provides verified watch links for individual titles directly to their official catalog pages.'
  },
  {
    q: 'Can I watch anime online for free without breaking the law?',
    a: 'Yes! Official distributors such as Muse Asia and Ani-One stream licensed anime for free on YouTube in supported countries. Crunchyroll also offers selected ad-supported titles and sample episodes in various territories.'
  },
  {
    q: 'Where can I find English dub vs English sub anime?',
    a: 'Most authorized streaming services like Crunchyroll, Netflix, and Hulu offer both Japanese audio with English subtitles (Sub) and localized English voice acting (Dub). In Anime Finder, each anime detail page explicitly indicates whether English Dub is verified.'
  },
  {
    q: 'Why are some anime not available in my country?',
    a: 'Anime streaming rights are negotiated territory-by-territory by production committees. A show licensed to Hulu in North America might be on Netflix in Asia and Crunchyroll in Europe. Anime Finder helps verify availability across major platforms.'
  },
  {
    q: 'Does Anime Finder host or stream video files directly?',
    a: 'No. Anime Finder is an anime discovery and verification directory. We guide fans to legitimate, licensed streaming platforms and do not host, re-upload, or embed unauthorized pirated video files.'
  }
];

export const WhereToWatchPage: React.FC<WhereToWatchPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  onSearchQuery
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    document.title = 'Where to Watch Anime Online Legally – Streaming Platforms Guide | Anime Finder';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://remix-anime-finder-8939.ai.studio/where-to-watch-anime');
  }, []);

  const filteredAnime = POPULAR_VERIFIED_ANIME.filter(a =>
    a.title.toLowerCase().includes(filterQuery.toLowerCase())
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
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
          Official Streaming Directory
        </span>
      </div>

      {/* Hero Header */}
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
          Where to Watch Anime Online Legally
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Discover verified streaming platforms, regional broadcasting catalogs, and authorized viewing options for your favorite anime series. Avoid low-quality pirated streams and support the creators through official distributors.
        </p>
      </header>

      {/* Key Guarantees Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xs font-bold text-white">100% Legal &amp; Verified</h2>
            <p className="text-[11px] text-zinc-400 mt-0.5">Links point exclusively to licensed broadcasters and official distributor catalogs.</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-start gap-3">
          <Globe className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xs font-bold text-white">Regional Availability</h2>
            <p className="text-[11px] text-zinc-400 mt-0.5">Detailed territorial licensing breakdown across global streaming partners.</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-start gap-3">
          <Tv className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xs font-bold text-white">Sub &amp; Dub Coverage</h2>
            <p className="text-[11px] text-zinc-400 mt-0.5">Verified Japanese original audio, English subtitles, and English dubbing details.</p>
          </div>
        </div>
      </div>

      {/* Authorized Platforms Breakdown */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Tv className="w-5 h-5 text-indigo-400" />
              <span>Official Streaming Platforms</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Authorized services providing licensed anime simulcasts and complete catalog archives.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PLATFORMS_GUIDE.map((p) => (
            <div key={p.name} className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white">{p.name}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${p.color}`}>
                    {p.tag}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{p.description}</p>
                <div className="space-y-1 pt-1 text-[11px]">
                  <div className="text-zinc-400"><strong className="text-zinc-300">Model:</strong> {p.type}</div>
                  <div className="text-zinc-400"><strong className="text-zinc-300">Audio:</strong> {p.audio}</div>
                  <div className="text-zinc-400"><strong className="text-zinc-300">Territories:</strong> {p.regions}</div>
                </div>
              </div>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors"
              >
                <span>Visit {p.name}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Jump to Verified Anime Streaming Guides */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-800 pb-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-400" />
              <span>Verified Anime Streaming Guides</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">Explore full episode guides and verified viewing links for individual titles.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter anime..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filteredAnime.map((item) => (
            <button
              key={item.slug}
              onClick={() => onNavigateAnime(item.slug)}
              className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-800/80 transition-all text-left flex flex-col justify-between cursor-pointer group"
            >
              <div>
                <span className="font-bold text-xs text-zinc-100 group-hover:text-white line-clamp-1">
                  {item.title}
                </span>
                <span className="text-[10px] text-zinc-400 mt-0.5 block truncate">
                  {item.badge}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-indigo-400 mt-2 flex items-center gap-1">
                <span>View Streaming</span>
                <span>→</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Search Intent FAQs */}
      <section className="space-y-4">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Clear answers to common questions about legal anime streaming and availability.</p>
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
