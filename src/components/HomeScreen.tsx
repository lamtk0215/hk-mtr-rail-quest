import React from 'react';
import { Train, Play, BookOpen, Trophy, RotateCcw, MapPin, Wifi } from 'lucide-react';

interface HomeScreenProps {
  hasSavedGame: boolean;
  lang: 'zh' | 'en';
  onToggleLang: () => void;
  onContinueGame: () => void;
  onNewGame: () => void;
  onOpenOnline: () => void;
  onOpenHowToPlay: () => void;
  onOpenHistory: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  hasSavedGame,
  lang,
  onToggleLang,
  onContinueGame,
  onNewGame,
  onOpenOnline,
  onOpenHowToPlay,
  onOpenHistory,
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative ambient gradients */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-red-600/20 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-lg bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onToggleLang}
          className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 cursor-pointer transition"
        >
          {lang === 'zh' ? 'EN' : '繁中'}
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold tracking-wider uppercase mb-4">
            <span>🚇</span> {lang === 'en' ? 'HK MTR Edition' : '香港地鐵特別版'} <span>🇭🇰</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
            HK MTR Rail Quest
          </h1>
          <div className="mt-1 text-lg font-semibold text-red-400">
            {lang === 'en' ? 'Hong Kong Subway Board Game' : '香港地鐵大冒險'}
          </div>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-md">
            {lang === 'en'
              ? 'Claim MTR routes across 35 Hong Kong stations, complete destination missions, and conquer 6 MTR Line Challenges!'
              : '穿梭港島、九龍、新界及大嶼山 35 個港鐵車站！佔領路線、完成目的地任務，挑戰 6 大地鐵幹線與港鐵特別事件卡。'}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 w-full text-center">
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-lg font-bold text-red-400">19</div>
              <div className="text-[11px] text-slate-400">{lang === 'en' ? 'Interchanges' : '轉車樞紐站'}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-lg font-bold text-sky-400">2–5</div>
              <div className="text-[11px] text-slate-400">{lang === 'en' ? 'Players' : '位玩家對戰'}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-lg font-bold text-amber-400">6</div>
              <div className="text-[11px] text-slate-400">{lang === 'en' ? 'Line Challenges' : '地鐵路線挑戰'}</div>
            </div>
          </div>

          <div className="mt-7 w-full space-y-3">
            {hasSavedGame && (
              <button
                onClick={onContinueGame}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-900/30 transition cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                {lang === 'en' ? 'Continue Saved Game' : '繼續上次遊戲'}
              </button>
            )}

            <button
              onClick={onOpenOnline}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold shadow-lg shadow-emerald-900/30 transition cursor-pointer"
            >
              <Wifi className="w-5 h-5" />
              {lang === 'en' ? 'Online Multiplayer (Separate Phones)' : '跨手機連線對戰 Online'}
            </button>

            <button
              onClick={onNewGame}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-bold shadow-lg shadow-red-900/30 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              {lang === 'en' ? 'Pass & Play (Same Phone)' : '同機多人對戰 Pass & Play'}
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onOpenHowToPlay}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium border border-slate-700 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-400" />
                玩法說明 Rules
              </button>
              <button
                onClick={onOpenHistory}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium border border-slate-700 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                對戰紀錄 History
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Train className="w-3.5 h-3.5" /> 每人 30 列列車
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> 35 個港鐵車站
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
