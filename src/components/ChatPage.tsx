import React, { useState } from 'react';
import { SearchTurn, UserAccount } from '../types';
import { ChatTurnView } from './ChatTurnView';
import { MessageSquare, Plus, Zap, Sparkles, Compass, ArrowRight, Menu, X, Home } from 'lucide-react';

interface ChatPageProps {
  history: SearchTurn[];
  query: string;
  setQuery: (q: string) => void;
  loading: boolean;
  onFormSubmit: (e: React.FormEvent) => void;
  onSubmitPrompt?: (promptText: string) => void;
  onRetry?: (query: string, turnId: string) => void;
  onClearConversation: () => void;
  user: UserAccount | null;
  favorites: string[];
  watched: string[];
  onToggleFavorite: (animeId: string) => void;
  onToggleWatched: (animeId: string) => void;
  onRefreshPlatformCheck: (title: string) => Promise<void>;
  onOpenTrailer: (videoId?: string | null, embedUrl?: string | null, title?: string) => void;
  onOpenDetail: (anime: any) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onNavigateHome: () => void;
}

export const ChatPage: React.FC<ChatPageProps> = (props) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const quickPrompts = [
    "Recommend anime like Solo Leveling with overpowered MC",
    "Gojo vs Sukuna: who is stronger with official manga facts?",
    "Which anime are airing or releasing in 2026?",
    "Explain the complete watch order for Fate series"
  ];

  const handleQuickPromptClick = (promptText: string) => {
    if (props.onSubmitPrompt) {
      props.onSubmitPrompt(promptText);
    } else {
      props.setQuery(promptText);
    }
  };

  return (
    <div className="flex h-screen bg-[#030614] text-slate-100 overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar - ChatGPT Inspired Left Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#050a1f] border-r border-slate-800/80 flex flex-col p-4 gap-4 transition-transform duration-300 lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Top Header & New Chat */}
        <div className="flex items-center justify-between gap-2">
          <button 
            type="button"
            onClick={() => {
              props.onClearConversation();
              setSidebarOpen(false);
            }}
            className="flex items-center justify-center gap-2 flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat Session</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-2.5 rounded-xl bg-slate-900 text-slate-400 hover:text-white lg:hidden border border-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conversation History List */}
        <div className="flex-1 overflow-y-auto space-y-2 py-2 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-2 mb-2">
            Recent Conversations ({props.history.length})
          </div>
          {props.history.length === 0 ? (
            <div className="text-center py-8 px-4 text-slate-400 text-xs">
              No active chat turns yet. Ask a question below in English, Urdu, Roman Urdu, Hindi, or Japanese!
            </div>
          ) : (
            props.history.map((turn, idx) => (
              <div 
                key={turn.id || idx}
                onClick={() => {
                  setSidebarOpen(false);
                  const el = document.getElementById(`turn-${turn.id}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-900/50 hover:bg-slate-800/80 border border-slate-800/50 hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs transition-all cursor-pointer truncate"
              >
                <MessageSquare className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                <span className="truncate flex-1">{turn.query}</span>
              </div>
            ))
          )}
        </div>

        {/* Footer Navigation */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2">
          <button 
            type="button"
            onClick={() => {
              props.onNavigateHome();
              setSidebarOpen(false);
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-indigo-400" />
            <span>Return to Anime Finder Home</span>
          </button>
        </div>
      </aside>

      {/* Main Conversation Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#030614]">
        {/* Mobile Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#050a1f]/90 border-b border-slate-800/80 backdrop-blur-md lg:hidden z-20">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 font-black text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Anime Intelligence AI</span>
          </div>
          <button
            type="button"
            onClick={props.onNavigateHome}
            className="p-2 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-xs font-bold"
          >
            Home
          </button>
        </div>

        {/* Conversation Turns Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8 scrollbar-thin scrollbar-thumb-slate-800">
          {props.history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-12 px-4 space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-2xl shadow-indigo-600/20">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Anime Intelligence AI
                </h1>
                <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
                  Powered by live AniList, MyAnimeList, and real-time search grounding. Ask about classics to 2026 releases, character battles, story explanations, watch orders, or describe an anime you forgot.
                </p>
              </div>

              {/* Quick Prompt Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-4">
                {quickPrompts.map((promptText) => (
                  <button
                    type="button"
                    key={promptText}
                    onClick={() => handleQuickPromptClick(promptText)}
                    className="p-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-left text-xs text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-between group shadow-md"
                  >
                    <span>{promptText}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            props.history.map((turn, index) => (
              <ChatTurnView
                key={turn.id || index}
                turn={turn}
                turnIndex={index}
                isUserLoggedIn={Boolean(props.user)}
                isFirstTurnAndGuest={index === 0 && !props.user}
                favorites={props.favorites}
                watched={props.watched}
                userProfilePicture={props.user?.profilePicture || localStorage.getItem('animefinder_user_dp')}
                userName={props.user?.name || (props.user?.profilePicture || localStorage.getItem('animefinder_user_dp') ? 'You' : 'Guest')}
                onRetry={props.onRetry}
                onFollowUpClick={props.onSubmitPrompt}
                onOpenAuth={props.onOpenAuth}
                onToggleFavorite={props.onToggleFavorite}
                onToggleWatched={props.onToggleWatched}
                onRefreshPlatformCheck={props.onRefreshPlatformCheck}
                onOpenTrailer={props.onOpenTrailer}
                onOpenDetail={props.onOpenDetail}
              />
            ))
          )}
        </div>

        {/* Sticky Input Composer at Bottom */}
        <div className="p-4 sm:p-6 bg-[#030614]/95 border-t border-slate-800/80 backdrop-blur-md">
          <form onSubmit={props.onFormSubmit} className="max-w-4xl mx-auto">
            <div className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-2xl shadow-2xl p-2.5 focus-within:border-indigo-500 transition-all">
              <input
                type="text"
                value={props.query}
                onChange={(e) => props.setQuery(e.target.value)}
                disabled={props.loading}
                placeholder="Ask anything in English, Roman Urdu, Urdu, Hindi, or Japanese..."
                className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button 
                type="submit"
                disabled={props.loading || !props.query.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95 flex-shrink-0"
              >
                {props.loading ? (
                  <>
                    <Zap className="w-4 h-4 animate-spin text-purple-200" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <MessageSquare className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
            {props.history.length > 0 && props.history[props.history.length - 1].verificationStatus === 'ERROR' && (
              <div className="text-red-400 text-xs mt-2 px-2">
                {props.history[props.history.length - 1].error || props.history[props.history.length - 1].answer}
              </div>
            )}
            <div className="flex items-center justify-between px-2 pt-2 text-[10px] text-slate-500">
              <span>Live AniList, MyAnimeList &amp; grounded search answers with verified source citations.</span>
              <span>Press Enter to submit</span>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
