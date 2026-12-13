import React from 'react';
import { Sparkles, Tv } from 'lucide-react';

interface AnimeLoadingSkeletonProps {
  message?: string;
}

export const AnimeLoadingSkeleton: React.FC<AnimeLoadingSkeletonProps> = ({
  message = 'Loading anime data & streaming availability...',
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-6 text-center bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 rounded-3xl shadow-2xl my-8 w-full">
      <div className="relative">
        <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-500 rounded-full blur-xl opacity-50 animate-pulse" />
        <div className="relative w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-cyan-400 shadow-2xl">
          <Tv className="w-8 h-8 animate-bounce" />
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-base font-bold text-white flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
          <span>{message}</span>
        </h3>
        <p className="text-xs text-zinc-400 max-w-xs mx-auto">
          Cross-referencing verified anime database, episodes, and legal streaming links...
        </p>
      </div>
      <div className="w-48 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="w-full h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 animate-[shimmer_1.5s_infinite]"
          style={{ backgroundSize: '200% 100%' }}
        />
      </div>
    </div>
  );
};
