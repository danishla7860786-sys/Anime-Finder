import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Sparkles, Search, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, Tv, Film, Play } from 'lucide-react';
import { VerifiedAnimeItem } from '../types';

interface AnimeScreenshotSearchPageProps {
  onNavigateHome: () => void;
  onNavigateAnime: (slug: string) => void;
  onNavigateSearch: () => void;
  onNavigateTools: () => void;
}

export const AnimeScreenshotSearchPage: React.FC<AnimeScreenshotSearchPageProps> = ({
  onNavigateHome,
  onNavigateAnime,
  onNavigateSearch,
  onNavigateTools,
}) => {
  const [imageUrl, setImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<any[] | null>(null);
  const [anilistInfo, setAnilistInfo] = useState<Record<number, any>>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setImageUrl('');
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewDataUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl && !selectedFile && !previewDataUrl) {
      setError('Please provide an image URL or upload an image screenshot.');
      return;
    }

    setLoading(true);
    setError(null);
    setSearchResults(null);

    try {
      let bodyData: any = {};
      if (previewDataUrl) {
        bodyData.imageBase64 = previewDataUrl;
      } else if (imageUrl) {
        bodyData.imageUrl = imageUrl;
      }

      const response = await fetch('/api/search-by-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to identify screenshot.');
      }

      const results = data.result?.result || [];
      setSearchResults(results);

      // Fetch additional AniList info for matches if available
      for (const resItem of results) {
        if (resItem.anilist && typeof resItem.anilist === 'number') {
          fetchAnilistDetails(resItem.anilist);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while communicating with trace.moe API.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnilistDetails = async (idMalOrAnilist: number) => {
    if (anilistInfo[idMalOrAnilist]) return;
    try {
      const res = await fetch(`https://graphql.anilist.co`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          query: `query ($id: Int) { Media (id: $id, type: ANIME) { id title { romaji english } coverImage { large } episodes genres averageScore siteUrl } }`,
          variables: { id: idMalOrAnilist },
        }),
      });
      const json = await res.json();
      if (json.data?.Media) {
        setAnilistInfo((prev) => ({ ...prev, [idMalOrAnilist]: json.data.Media }));
      }
    } catch (e) {
      console.error('Failed to fetch AniList data', e);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-4 py-8 sm:py-12">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Breadcrumb / Top Navigation */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <button onClick={onNavigateHome} className="hover:text-indigo-400 transition-colors">Home</button>
          <span>/</span>
          <button onClick={onNavigateTools} className="hover:text-indigo-400 transition-colors">Anime Tools</button>
          <span>/</span>
          <span className="text-zinc-200">Screenshot Search</span>
        </div>

        {/* Header Section */}
        <div className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Powered by trace.moe API</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Search Anime by Screenshot
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
            Upload any anime screenshot, frame, or paste an image URL to instantly identify the exact anime title, episode number, timestamp, and similarity score.
          </p>
        </div>

        {/* Search Input Box */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* File Upload Box */}
              <div className="flex flex-col justify-center items-center border-2 border-dashed border-zinc-700 hover:border-indigo-500 rounded-xl p-6 transition-colors bg-zinc-950/50 relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {previewDataUrl ? (
                  <div className="space-y-3 text-center">
                    <img src={previewDataUrl} alt="Uploaded screenshot preview" className="max-h-36 mx-auto rounded-lg object-contain" />
                    <span className="text-xs text-indigo-400 font-semibold block">{selectedFile?.name || 'Selected Screenshot'}</span>
                    <span className="text-[11px] text-zinc-500">Click or drag another image to replace</span>
                  </div>
                ) : (
                  <div className="space-y-3 text-center pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto text-indigo-400">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-200">Upload screenshot image</p>
                      <p className="text-xs text-zinc-400 mt-1">PNG, JPG, WEBP up to 10MB</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Image URL Input */}
              <div className="flex flex-col justify-center space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-300">
                  <LinkIcon className="w-4 h-4 text-indigo-400" />
                  <span>Or paste image direct URL</span>
                </div>
                <input
                  type="url"
                  placeholder="https://example.com/anime-screenshot.jpg"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    if (e.target.value) {
                      setSelectedFile(null);
                      setPreviewDataUrl(e.target.value);
                    }
                  }}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors"
                />
                <p className="text-xs text-zinc-500">
                  Tip: For best results, crop out black bars or subtitles if possible, though trace.moe handles most frames automatically.
                </p>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || (!imageUrl && !previewDataUrl)}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/30"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Searching trace.moe database...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Identify Anime Screenshot</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Search Results Display */}
        {searchResults && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Identification Results ({searchResults.length} matches found)</span>
            </h2>

            {searchResults.length === 0 ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                <h3 className="text-lg font-bold">No Exact Match Found</h3>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  The trace.moe engine could not find a high-confidence match for this image. Try uploading a clearer screenshot without heavy filters or text overlays.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {searchResults.map((item, idx) => {
                  const similarity = (item.similarity * 100).toFixed(1);
                  const anilist = anilistInfo[item.anilist];
                  const title = anilist?.title?.english || anilist?.title?.romaji || item.filename || `Anime ID ${item.anilist}`;
                  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

                  return (
                    <div key={idx} className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl p-6 flex flex-col md:flex-row gap-6 transition-all shadow-xl">
                      {/* Frame preview / Cover */}
                      <div className="relative w-full md:w-56 h-36 bg-zinc-950 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <img src={item.image} alt="Matched frame preview" className="w-full h-full object-cover" />
                        ) : (
                          <Tv className="w-10 h-10 text-zinc-700" />
                        )}
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
                          {similarity}% Match
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-bold">
                            Episode {item.episode || '1'}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 text-xs font-mono">
                            Timestamp: {formatTime(item.from)} → {formatTime(item.to)}
                          </span>
                          {anilist?.averageScore && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                              ★ {anilist.averageScore / 10} / 10
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-bold text-white">{title}</h3>

                        {anilist?.genres && (
                          <div className="flex flex-wrap gap-1">
                            {anilist.genres.map((g: string) => (
                              <span key={g} className="text-[10px] font-semibold text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                                {g}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-4 pt-2">
                          <button
                            onClick={() => onNavigateAnime(slug)}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <span>View Where to Watch &amp; Details</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>

                          {item.video && (
                            <a
                              href={item.video}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                            >
                              <Play className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Play Matched Scene Clip</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Quick Links Footer */}
        <div className="pt-8 border-t border-zinc-800 flex flex-wrap justify-between items-center gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Looking for name-based search instead?</span>
          </div>
          <button onClick={onNavigateSearch} className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1">
            <span>Go to Anime Name Search &amp; Database</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
