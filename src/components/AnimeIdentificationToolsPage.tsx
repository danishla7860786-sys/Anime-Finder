import React from 'react';
import { Sparkles, Search, Upload, Camera, Database, ExternalLink, ArrowRight, ShieldCheck, CheckCircle2, Film } from 'lucide-react';

interface AnimeIdentificationToolsPageProps {
  onNavigateHome: () => void;
  onNavigateScreenshotSearch: () => void;
  onNavigateSearch: () => void;
  onNavigateTracker: () => void;
  onNavigateWhereToWatch: () => void;
}

export const AnimeIdentificationToolsPage: React.FC<AnimeIdentificationToolsPageProps> = ({
  onNavigateHome,
  onNavigateScreenshotSearch,
  onNavigateSearch,
  onNavigateTracker,
  onNavigateWhereToWatch,
}) => {
  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <button onClick={onNavigateHome} className="hover:text-indigo-400 transition-colors">Home</button>
          <span>/</span>
          <span className="text-zinc-200">Anime Identification Tools</span>
        </div>

        {/* Hero Section */}
        <div className="space-y-4 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Advanced Anime Finder Suite</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Anime Identification &amp; Discovery Tools
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-3xl leading-relaxed">
            Never wonder what anime a screenshot or clip comes from again. Explore our suite of identification tools, database search, and verified streaming guides.
          </p>
        </div>

        {/* Core Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tool 1: Screenshot Search */}
          <div className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/60 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 transition-all shadow-xl group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Camera className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">
                  1. Search Anime by Screenshot
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Upload an image file or paste an image URL. Powered by the trace.moe recognition engine to pinpoint the exact episode and timestamp within seconds.
                </p>
              </div>
            </div>
            <button
              onClick={onNavigateScreenshotSearch}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/30"
            >
              <span>Launch Screenshot Search Tool</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Tool 2: Name & Database Search */}
          <div className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/60 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 transition-all shadow-xl group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Database className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  2. Anime Database &amp; Name Search
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Browse our verified catalog of 40+ top anime series with advanced filters for genres, release years, English/Hindi dub availability, and streaming platforms.
                </p>
              </div>
            </div>
            <button
              onClick={onNavigateSearch}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-emerald-600/30"
            >
              <span>Explore Anime Database</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* External Discovery Tools Directory */}
        <div className="space-y-6 pt-6 border-t border-zinc-800">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-indigo-400" />
              <span>Helpful External Tools Directory</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Trusted external anime scene search, database, and tracking platforms. Note: These services are independently operated and not officially affiliated with Anime Finder.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* trace.moe */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-base">trace.moe</h3>
                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Active API</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Specialized visual search engine for anime scenes. Matches exact frames even with heavy cropping or low resolution.
              </p>
              <a
                href="https://trace.moe"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold"
              >
                <span>Visit trace.moe official site</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* AniList */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-base">AniList</h3>
                <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Database</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Comprehensive anime community platform and tracking database with detailed character profiles and airing schedules.
              </p>
              <a
                href="https://anilist.co"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold"
              >
                <span>Visit AniList official site</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* AnimeTrace */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-base">AnimeTrace</h3>
                <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Character AI</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Character and artwork recognition tool specifically designed to identify anime characters from fanart and illustrations.
              </p>
              <a
                href="https://animetrace.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold"
              >
                <span>Visit AnimeTrace platform</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
