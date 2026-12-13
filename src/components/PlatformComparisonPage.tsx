import React, { useState, useEffect } from 'react';
import { ArrowLeft, Scale, ShieldCheck, AlertTriangle, ExternalLink, HelpCircle, ChevronDown, Check, X } from 'lucide-react';

interface PlatformComparisonPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
}

const COMPARISON_ROWS = [
  {
    feature: 'AI-Powered Smart Recommendations',
    animeFinder: true,
    anilist: false,
    crunchyroll: false,
    externalDirectories: false,
  },
  {
    feature: 'Verified Official Streaming Links',
    animeFinder: true,
    anilist: false,
    crunchyroll: true,
    externalDirectories: false,
  },
  {
    feature: 'Episode Progress Tracker ("Mark as Watched")',
    animeFinder: true,
    anilist: true,
    crunchyroll: true,
    externalDirectories: false,
  },
  {
    feature: '100% Legal & Safe (No unauthorized streams)',
    animeFinder: true,
    anilist: true,
    crunchyroll: true,
    externalDirectories: false,
  },
  {
    feature: 'Sub & Dub Audio Verification',
    animeFinder: true,
    anilist: false,
    crunchyroll: true,
    externalDirectories: false,
  },
  {
    feature: 'Personal Watchlist & Favorites',
    animeFinder: true,
    anilist: true,
    crunchyroll: true,
    externalDirectories: false,
  },
];

const PLATFORM_PROFILES = [
  {
    name: 'Anime Finder',
    role: 'AI Recommendation Engine & Verified Legal Streaming Directory',
    status: 'Legal Directory & Tracker',
    badge: 'Our Platform',
    badgeColor: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
    description: 'Combines natural language AI recommendations, verified episode-level streaming guides to official distributors, and progress tracking with zero unauthorized file hosting.',
  },
  {
    name: 'AniList & MyAnimeList',
    role: 'Global Anime Metadata & Community Databases',
    status: 'Official Community Catalog',
    badge: 'Metadata Partner',
    badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
    description: 'Premier community databases for anime scoring, reviews, forum discussions, and comprehensive credit tracking. Anime Finder integrates official AniList & MAL IDs to provide authenticated data.',
  },
  {
    name: 'Crunchyroll, Netflix & Hulu',
    role: 'Licensed Anime Broadcasters & Streaming Providers',
    status: 'Official Video Broadcasters',
    badge: 'Authorized Licensees',
    badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
    description: 'The legitimate rights holders and subscription video services that fund, license, and deliver high-definition simulcasts and official English dubs worldwide.',
  },
  {
    name: 'External Search Mentions (AnimeXstream, MovieBox, Churulle)',
    role: 'Third-Party Directories & External Platforms',
    status: 'Independent Third Parties',
    badge: 'Third-Party Entities',
    badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
    description: 'Anime enthusiasts often search for third-party directories or external aggregators. Anime Finder is completely independent and unaffiliated with these entities, emphasizing safe, verified, legal streaming through authorized broadcasters.',
  },
];

const FAQS = [
  {
    q: 'Is Anime Finder affiliated with AnimeXstream, MovieBox, or Churulle?',
    a: 'No. Anime Finder is an independent anime discovery platform and is not affiliated, sponsored, or endorsed by AnimeXstream, MovieBox, Churulle, or any third-party streaming sites. We help fans discover anime and navigate to verified legal providers.'
  },
  {
    q: 'How does Anime Finder compare to AniList?',
    a: 'AniList is a fantastic, comprehensive anime metadata database and community tracker. Anime Finder complements this by adding conversational AI recommendation search, instant "where to watch" regional availability verification, and direct broadcaster catalog linking.'
  },
  {
    q: 'Why should I use legal streaming instead of pirate sites?',
    a: 'Legal streaming services like Crunchyroll, Netflix, Hulu, and Muse Asia provide reliable high-definition video, professional subtitles and dubbing, and ensure your device remains safe from malicious popups and malware. Most importantly, official streaming directly supports Japanese studios and animators.'
  },
  {
    q: 'Is Anime Finder free to use?',
    a: 'Yes! Anime Finder is completely free for exploring anime, discovering recommendations, and verifying where to watch series legally.'
  }
];

export const PlatformComparisonPage: React.FC<PlatformComparisonPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Anime Platforms & Streaming Alternatives Guide | Anime Finder';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://remix-anime-finder-8939.ai.studio/anime-platforms-comparison');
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
        <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
          Independent Platform Guide
        </span>
      </div>

      {/* Hero Header */}
      <header className="space-y-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
          Anime Platforms, Trackers &amp; Alternatives: An Objective Guide
        </h1>
        <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          An objective overview of anime discovery engines, community databases, and licensed streaming platforms. Understand what each platform offers and how to choose safe, legal, and verified viewing options.
        </p>
      </header>

      {/* Unaffiliated Notice Banner */}
      <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-xs text-zinc-300 leading-relaxed">
          <strong className="text-white block font-bold mb-0.5">Independent Editorial Directory Notice</strong>
          Anime Finder is an independent anime discovery engine. We do not host video files and maintain no affiliation, sponsorship, or association with third-party sites such as AnimeXstream, MovieBox, or Churulle. All streaming recommendations link strictly to authorized, licensed services.
        </div>
      </div>

      {/* Platform Profiles */}
      <section className="space-y-4">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-indigo-400" />
            <span>Platform Categories &amp; Profiles</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Understanding the different roles of discovery engines, databases, and broadcasters.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PLATFORM_PROFILES.map((p) => (
            <div key={p.name} className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">{p.name}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${p.badgeColor}`}>
                  {p.badge}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-indigo-400">{p.role}</div>
              <p className="text-xs text-zinc-300 leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="space-y-4">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-indigo-400" />
            <span>Feature Comparison Matrix</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Comparison of features across anime services and directories.</p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/90 text-zinc-300 font-bold border-b border-zinc-800">
              <tr>
                <th className="p-3.5">Capability / Feature</th>
                <th className="p-3.5 text-indigo-400">Anime Finder</th>
                <th className="p-3.5">AniList</th>
                <th className="p-3.5">Crunchyroll</th>
                <th className="p-3.5 text-zinc-500">External Sites</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 bg-zinc-900/40">
              {COMPARISON_ROWS.map((row, idx) => (
                <tr key={idx} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="p-3.5 font-medium text-zinc-200">{row.feature}</td>
                  <td className="p-3.5">
                    {row.animeFinder ? <Check className="w-4 h-4 text-emerald-400 font-bold" /> : <X className="w-4 h-4 text-zinc-600" />}
                  </td>
                  <td className="p-3.5">
                    {row.anilist ? <Check className="w-4 h-4 text-emerald-400" /> : <X className="w-4 h-4 text-zinc-600" />}
                  </td>
                  <td className="p-3.5">
                    {row.crunchyroll ? <Check className="w-4 h-4 text-emerald-400" /> : <X className="w-4 h-4 text-zinc-600" />}
                  </td>
                  <td className="p-3.5">
                    {row.externalDirectories ? <Check className="w-4 h-4 text-emerald-400" /> : <X className="w-4 h-4 text-zinc-600" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <div className="border-b border-zinc-800 pb-3">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Common questions about anime directories, AniList, and streaming alternatives.</p>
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
