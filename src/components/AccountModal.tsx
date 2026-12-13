import React, { useState } from 'react';
import { UserAccount, VerifiedAnimeItem } from '../types';
import {
  X,
  Bookmark,
  ExternalLink,
  Film,
  Trash2,
  LogOut,
  User,
  ShieldCheck,
  Sparkles,
  PlayCircle,
  Calendar,
  Clock,
  Upload,
  Camera,
} from 'lucide-react';

interface AccountModalProps {
  isOpen: boolean;
  user: UserAccount | null;
  savedAnimeList: VerifiedAnimeItem[];
  searchHistoryCount: number;
  recentSearches: string[];
  onClose: () => void;
  onLogout: () => void;
  onSelectAnime: (title: string) => void;
  onRemoveFavorite: (id: string) => void;
  onUpdateUser?: (updatedUser: UserAccount) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  user,
  savedAnimeList,
  searchHistoryCount,
  recentSearches,
  onClose,
  onLogout,
  onSelectAnime,
  onRemoveFavorite,
  onUpdateUser,
}) => {
  const [activeTab, setActiveTab] = React.useState<'bookmarks' | 'history' | 'settings' | 'performance'>('bookmarks');
  const [adImpressions, setAdImpressions] = React.useState<any[]>([]);
  const [loadingImpressions, setLoadingImpressions] = React.useState<any>(false);
  const [profilePic, setProfilePic] = useState<string | undefined>(user?.profilePicture);
  const [picError, setPicError] = useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      setProfilePic(user.profilePicture);
    }
  }, [user]);

  React.useEffect(() => {
    if (activeTab === 'performance' && user) {
      setLoadingImpressions(true);
      fetch(`/api/ad-performance/${user.id}`)
        .then(res => res.json())
        .then(data => {
            setAdImpressions(data);
            setLoadingImpressions(false);
        })
        .catch(err => {
            console.error('Error fetching impressions:', err);
            setLoadingImpressions(false);
        });
    }
  }, [activeTab, user]);
  
  if (!isOpen || !user) return null;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPicError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setPicError('Please upload a valid JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setPicError('Image size must be under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setProfilePic(base64);
      const updated = { ...user, profilePicture: base64 };
      if (onUpdateUser) {
        onUpdateUser(updated);
      }
      try {
        await fetch('/api/auth/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ profilePicture: base64 }),
        });
      } catch (err) {}
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-zinc-800 bg-zinc-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-zinc-800 border border-indigo-500/40 overflow-hidden flex items-center justify-center text-indigo-400 font-extrabold text-base flex-shrink-0 shadow-md">
              {profilePic ? (
                <img src={profilePic} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span>{user.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">{user.name}</h3>
              <p className="text-xs text-zinc-400">{user.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg bg-zinc-800/80 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Header */}
        <div className="flex border-b border-zinc-800 text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`flex-1 p-3 font-bold ${activeTab === 'bookmarks' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-zinc-500'}`}
          >
            Bookmarks
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 p-3 font-bold ${activeTab === 'history' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-zinc-500'}`}
          >
            History
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 p-3 font-bold ${activeTab === 'settings' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-zinc-500'}`}
          >
            Settings
          </button>
          <button
            onClick={() => setActiveTab('performance')}
            className={`flex-1 p-3 font-bold ${activeTab === 'performance' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-zinc-500'}`}
          >
            Ads
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'bookmarks' ? (
            <>
              {/* User Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-950/80 border border-zinc-800 p-3 rounded-xl flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <div>
                    <div className="text-[10px] text-zinc-400 font-bold uppercase">Questions Asked</div>
                    <div className="text-sm font-black text-white">{searchHistoryCount} Queries</div>
                  </div>
                </div>

                <div className="bg-zinc-950/80 border border-zinc-800 p-3 rounded-xl flex items-center gap-3">
                  <Bookmark className="w-5 h-5 text-amber-400" />
                  <div>
                    <div className="text-[10px] text-zinc-400 font-bold uppercase">Saved Bookmarks</div>
                    <div className="text-sm font-black text-white">{user.favorites?.length || 0} Anime</div>
                  </div>
                </div>
              </div>

              {/* Saved Bookmarks List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Saved &amp; Favorite Anime</span>
                  </div>
                  <span className="text-[10px] text-zinc-500">{user.favorites?.length || 0} items</span>
                </div>

                {savedAnimeList.length > 0 ? (
                  <div className="space-y-2.5">
                    {savedAnimeList.map((anime, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 rounded-xl flex items-center justify-between gap-3 group transition-all"
                      >
                        <div
                          onClick={() => {
                            onSelectAnime(anime.title);
                            onClose();
                          }}
                          className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                        >
                          <div className="w-10 h-12 rounded-lg bg-zinc-900 overflow-hidden flex-shrink-0">
                            {anime.poster ? (
                              <img
                                src={anime.poster}
                                alt={`${anime.title} bookmarked anime poster`}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="origin"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-600">
                                <Film className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-extrabold text-xs sm:text-sm text-white group-hover:text-indigo-400 truncate transition-colors">
                              {anime.title}
                            </h4>
                            <div className="text-[10px] text-zinc-400 flex items-center gap-2">
                              <span>{anime.year}</span>
                              <span>•</span>
                              <span>{anime.episodes}</span>
                              <span>•</span>
                              <span className="text-emerald-400">{anime.status}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectAnime(anime.title);
                              onClose();
                            }}
                            className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                          >
                            Ask / Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFavorite(String(anime.id || anime.title))}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-zinc-900 transition-colors"
                            title="Remove bookmark"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center rounded-xl bg-zinc-950/40 border border-zinc-800/80 text-zinc-500 text-xs">
                    <Bookmark className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
                    <p>No saved anime bookmarks yet.</p>
                  </div>
                )}
              </div>
            </>
          ) : activeTab === 'history' ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Recent Search History</span>
                </div>
              </div>
              
              {recentSearches.length > 0 ? (
                <div className="space-y-2">
                  {recentSearches.slice(0, 5).map((term, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        onSelectAnime(term);
                        onClose();
                      }}
                      className="p-3 bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 rounded-xl flex items-center gap-3 cursor-pointer group transition-all"
                    >
                      <PlayCircle className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400" />
                      <span className="text-sm font-semibold text-zinc-300 group-hover:text-white">
                        {term}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center rounded-xl bg-zinc-950/40 border border-zinc-800/80 text-zinc-500 text-xs">
                  <Clock className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
                  <p>No search history yet.</p>
                </div>
              )}
            </div>
          ) : activeTab === 'settings' ? (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3">
                  Account Profile Picture
                </h4>
                <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-950/80 border border-zinc-800">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-lg">
                    {profilePic ? (
                      <img src={profilePic} alt="User Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-zinc-500" />
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-all shadow-md">
                      <Upload className="w-4 h-4" />
                      <span>Change Avatar</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="hidden" />
                    </label>
                    <p className="text-[11px] text-zinc-400">Upload a square JPEG, PNG, or WEBP image under 2MB.</p>
                    {picError && <p className="text-xs text-rose-400">{picError}</p>}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Account Details</h4>
                <div className="space-y-2 text-xs text-zinc-300">
                  <div className="flex justify-between py-2 border-b border-zinc-800/60">
                    <span className="text-zinc-500">Name:</span>
                    <span className="font-bold text-white">{user.name}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-zinc-800/60">
                    <span className="text-zinc-500">Email:</span>
                    <span className="font-bold text-white">{user.email}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-zinc-500">Member Since:</span>
                    <span className="font-bold text-white">{new Date(user.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3">
                Ad Impressions &amp; Monetization Analytics
              </h4>
              {loadingImpressions ? (
                <div className="py-8 text-center text-zinc-500 text-xs">Loading analytics...</div>
              ) : adImpressions.length > 0 ? (
                <div className="space-y-2">
                  {adImpressions.map((imp, idx) => (
                    <div key={idx} className="p-3 bg-zinc-950/80 border border-zinc-800 rounded-xl text-xs flex justify-between items-center">
                      <span className="text-zinc-300 font-semibold">{imp.adNetwork || 'Monetization Ad'}</span>
                      <span className="text-zinc-500">{new Date(imp.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center rounded-xl bg-zinc-950/40 border border-zinc-800/80 text-zinc-500 text-xs">
                  <p>No ad impression logs recorded for this session.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Logout */}
        <div className="p-4 sm:p-5 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-between">
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
