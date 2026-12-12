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
  const isEn = lang === 'en';
  return (
    <div className="min-h-screen bg-[#101827] text-[#F8FAFC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="relative z-10 w-full max-w-lg bg-[#1E293B] border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <button
          onClick={onToggleLang}
          className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-[#263449] hover:bg-slate-700 border border-slate-600 text-xs font-bold text-[#14B8A6] cursor-pointer transition"
        >
          {isEn ? '繁中' : 'EN'}
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-[#14B8A6] text-[11px] font-bold tracking-widest uppercase mb-4">
            {isEn ? 'HONG KONG STRATEGY BOARD GAME' : '香港港鐵策略桌遊'}
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            MTR RUSH
          </h1>
          <div className="mt-1.5 text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[#14B8A6]">
            {isEn ? 'PLAN YOUR ROUTE. OWN THE CITY.' : '規劃路線・稱霸全城'}
          </div>
          <p className="mt-3 text-sm text-[#94A3B8] max-w-md">
            {isEn
              ? 'Compete across 36 authentic Hong Kong MTR stations, claim iconic railway lines, and outsmart rivals on a live metropolitan map.'
              : '穿梭 36 個真實香港港鐵車站，佔領港鐵幹線、完成秘密目的地任務，與好友或電腦即時鬥智！'}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2.5 w-full text-center">
            <div className="bg-[#263449] border border-slate-700/70 rounded-xl p-2.5">
              <div className="text-lg font-extrabold text-[#14B8A6]">20</div>
              <div className="text-[11px] text-[#94A3B8]">{isEn ? 'Interchanges' : '轉車樞紐站'}</div>
            </div>
            <div className="bg-[#263449] border border-slate-700/70 rounded-xl p-2.5">
              <div className="text-lg font-extrabold text-white">2–5</div>
              <div className="text-[11px] text-[#94A3B8]">{isEn ? 'Players' : '位玩家對戰'}</div>
            </div>
            <div className="bg-[#263449] border border-slate-700/70 rounded-xl p-2.5">
              <div className="text-lg font-extrabold text-amber-400">6</div>
              <div className="text-[11px] text-[#94A3B8]">{isEn ? 'Line Bonuses' : '地鐵路線挑戰'}</div>
            </div>
          </div>

          <div className="mt-7 w-full space-y-2.5">
            {hasSavedGame && (
              <button
                onClick={onContinueGame}
                className="w-full flex items-center justify-center gap-2.5 py-3 px-5 rounded-xl bg-[#263449] hover:bg-slate-700 border border-[#14B8A6]/50 text-white font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#14B8A6]" />
                {isEn ? 'Continue Saved Game' : '繼續上次遊戲'}
              </button>
            )}

            <button
              onClick={onOpenOnline}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-[#14B8A6] hover:bg-teal-400 text-slate-950 font-extrabold shadow-lg transition cursor-pointer"
            >
              <Wifi className="w-5 h-5" />
              {isEn ? 'Online Multiplayer' : '跨手機連線對戰'}
            </button>

            <button
              onClick={onNewGame}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-[#263449] hover:bg-slate-700 border border-slate-600 text-white font-bold transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current text-[#14B8A6]" />
              {isEn ? 'Pass & Play / Solo vs CPU' : '同機對戰 / 單人挑戰電腦'}
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={onOpenHowToPlay}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#101827] hover:bg-slate-800 text-[#F8FAFC] text-sm font-medium border border-slate-700 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#14B8A6]" />
                {isEn ? 'How to Play' : '玩法說明'}
              </button>
              <button
                onClick={onOpenHistory}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#101827] hover:bg-slate-800 text-[#F8FAFC] text-sm font-medium border border-slate-700 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                {isEn ? 'Game History' : '對戰紀錄'}
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4 text-xs text-[#94A3B8]">
            <span className="flex items-center gap-1">
              <Train className="w-3.5 h-3.5 text-[#14B8A6]" /> {isEn ? '30 Trains / Player' : '每人 30 列列車'}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#14B8A6]" /> {isEn ? '36 MTR Stations' : '36 個港鐵車站'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
