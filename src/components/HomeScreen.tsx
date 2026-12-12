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
    <div className="min-h-screen hk-mosaic-bg text-[#F8FAFC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle Dark Subway Route Veins Background */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full opacity-20"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path d="M -40 160 L 320 160 L 460 300 L 1240 300" fill="none" stroke="#14B8A6" strokeWidth="4" />
        <path d="M -40 620 L 280 620 L 440 460 L 820 460 L 960 600 L 1240 600" fill="none" stroke="#F97316" strokeWidth="4" />
        <path d="M 220 -40 L 220 260 L 380 420 L 380 840" fill="none" stroke="#3B82F6" strokeWidth="3.5" />
        <path d="M 940 -40 L 940 240 L 780 400 L 780 840" fill="none" stroke="#A855F7" strokeWidth="3.5" />
        <circle cx="460" cy="300" r="8" fill="#101827" stroke="#14B8A6" strokeWidth="3" />
        <circle cx="780" cy="460" r="8" fill="#101827" stroke="#F97316" strokeWidth="3" />
        <circle cx="380" cy="420" r="7" fill="#101827" stroke="#3B82F6" strokeWidth="3" />
      </svg>

      <div className="relative z-10 w-full max-w-lg bg-[#1E293B]/95 backdrop-blur border border-slate-700/80 rounded-2xl p-5 sm:p-7 shadow-2xl">
        {/* Language Toggle */}
        <button
          onClick={onToggleLang}
          className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-[#263449] hover:bg-slate-700 border border-slate-600 text-xs font-bold text-[#14B8A6] cursor-pointer transition"
        >
          {isEn ? '繁中' : 'EN'}
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-[#14B8A6] text-[11px] font-bold tracking-widest uppercase mb-3">
            {isEn ? 'HONG KONG METRO BOARD GAME' : '全港地鐵策略桌遊'}
          </div>

          {/* Neon Sign Title */}
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white hk-neon-title">
            METRO RUSH
          </h1>
          <div className="mt-1 text-xs sm:text-sm font-bold tracking-[0.2em] uppercase text-[#14B8A6]">
            {isEn ? 'PLAN YOUR ROUTE. OWN THE CITY.' : '規劃路線・稱霸全城'}
          </div>

          {/* Animated Q-Version Trains Clashing at Central Interchange */}
          <div className="mt-4 w-full rounded-xl bg-[#101827] border border-slate-700/80 overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 420 112"
              className="w-full h-[96px] sm:h-[108px] block"
              role="img"
              aria-label="Two cartoon subway trains racing to claim the central interchange station"
            >
              {/* Subway tunnel mosaic accent */}
              <rect width="420" height="112" fill="#0F172A" />
              <line x1="0" y1="84" x2="420" y2="84" stroke="#334155" strokeWidth="4" />
              <line x1="0" y1="90" x2="420" y2="90" stroke="#1E293B" strokeWidth="3" strokeDasharray="10 8" />

              {/* Central Interchange Station Sign */}
              <g transform="translate(210, 26)">
                <rect x="-42" y="-12" width="84" height="20" rx="10" fill="#1E293B" stroke="#14B8A6" strokeWidth="1.5" />
                <text y="1" textAnchor="middle" fill="#F8FAFC" fontSize="9.5" fontWeight="800" letterSpacing="1">
                  {isEn ? 'INTERCHANGE' : '中央轉車站'}
                </text>
                <line x1="0" y1="8" x2="0" y2="56" stroke="#334155" strokeWidth="2" strokeDasharray="3 3" />
                <circle cx="0" cy="58" r="6" fill="#F8FAFC" stroke="#EF4444" strokeWidth="2.5" />
              </g>

              {/* Left Q-Version Train (Teal Faction) */}
              <g className="animate-train-left">
                <g transform="translate(132, 46)">
                  {/* Speed lines */}
                  <line x1="-26" y1="10" x2="-8" y2="10" stroke="#14B8A6" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                  <line x1="-20" y1="20" x2="-6" y2="20" stroke="#5EEAD4" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
                  {/* Body */}
                  <rect x="0" y="2" width="66" height="32" rx="10" fill="#14B8A6" stroke="#F8FAFC" strokeWidth="2.2" />
                  {/* Front cabin window */}
                  <rect x="44" y="8" width="16" height="12" rx="4" fill="#0F172A" />
                  <rect x="10" y="9" width="13" height="10" rx="3" fill="#CCFBF1" opacity="0.85" />
                  <rect x="27" y="9" width="13" height="10" rx="3" fill="#CCFBF1" opacity="0.85" />
                  {/* Stripe + Headlight */}
                  <rect x="2" y="24" width="62" height="4" fill="#0F766E" />
                  <circle cx="62" cy="26" r="2.8" fill="#FEF08A" />
                  {/* Wheels */}
                  <circle cx="16" cy="36" r="4.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
                  <circle cx="50" cy="36" r="4.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
                </g>
              </g>

              {/* Right Q-Version Train (Orange Faction) */}
              <g className="animate-train-right">
                <g transform="translate(222, 46)">
                  {/* Speed lines */}
                  <line x1="74" y1="10" x2="92" y2="10" stroke="#F97316" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
                  <line x1="72" y1="20" x2="86" y2="20" stroke="#FDBA74" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
                  {/* Body */}
                  <rect x="0" y="2" width="66" height="32" rx="10" fill="#F97316" stroke="#F8FAFC" strokeWidth="2.2" />
                  {/* Front cabin window */}
                  <rect x="6" y="8" width="16" height="12" rx="4" fill="#0F172A" />
                  <rect x="26" y="9" width="13" height="10" rx="3" fill="#FFEDD5" opacity="0.85" />
                  <rect x="43" y="9" width="13" height="10" rx="3" fill="#FFEDD5" opacity="0.85" />
                  {/* Stripe + Headlight */}
                  <rect x="2" y="24" width="62" height="4" fill="#C2410C" />
                  <circle cx="4" cy="26" r="2.8" fill="#FEF08A" />
                  {/* Wheels */}
                  <circle cx="16" cy="36" r="4.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
                  <circle cx="50" cy="36" r="4.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
                </g>
              </g>

              {/* Comic Spark / Lightning Clash in Center */}
              <g className="animate-spark-clash" transform="translate(210, 62)">
                <polygon
                  points="0,-20 5,-6 18,-10 8,0 16,12 3,6 -4,18 -6,4 -18,6 -8,-4 -14,-16 -2,-8"
                  fill="#FACC15"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <polygon
                  points="0,-10 3,-2 9,-4 4,2 7,8 1,4 -2,9 -3,2 -9,3 -4,-2 -6,-8 -1,-4"
                  fill="#FFFFFF"
                />
              </g>
            </svg>
          </div>

          {/* Compact Ticket-Stub Stats Strip */}
          <div className="mt-4 w-full relative flex items-center justify-around py-2 px-4 rounded-xl bg-[#263449] border border-dashed border-slate-600 text-xs">
            {/* Ticket stub notches */}
            <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1E293B] border-r border-slate-600" />
            <span className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#1E293B] border-l border-slate-600" />

            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[#14B8A6] text-sm">20</span>
              <span className="text-[#94A3B8] font-medium">{isEn ? 'Interchanges' : '轉車站'}</span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-white text-sm">2–5</span>
              <span className="text-[#94A3B8] font-medium">{isEn ? 'Players' : '位玩家'}</span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-amber-400 text-sm">6</span>
              <span className="text-[#94A3B8] font-medium">{isEn ? 'Line Bonuses' : '路線挑戰'}</span>
            </div>
          </div>

          {/* 3D Pressable Game Action Buttons */}
          <div className="mt-5 w-full space-y-3">
            {hasSavedGame && (
              <button
                onClick={onContinueGame}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#263449] hover:bg-slate-700 border border-slate-600 border-b-4 border-b-slate-900 active:border-b active:translate-y-[3px] text-white font-bold transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#14B8A6]" />
                {isEn ? 'Continue Saved Game' : '繼續上次遊戲'}
              </button>
            )}

            <button
              onClick={onOpenOnline}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-[#14B8A6] hover:bg-teal-400 border-b-4 border-teal-700 active:border-b-0 active:translate-y-[4px] text-slate-950 font-extrabold shadow-lg shadow-teal-950/40 transition cursor-pointer"
            >
              <Wifi className="w-5 h-5" />
              {isEn ? 'Online Multiplayer' : '跨手機連線對戰'}
            </button>

            <button
              onClick={onNewGame}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-[#F97316] hover:bg-orange-400 border-b-4 border-orange-800 active:border-b-0 active:translate-y-[4px] text-slate-950 font-extrabold shadow-lg shadow-orange-950/40 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              {isEn ? 'Pass & Play / Solo vs CPU' : '同機對戰 / 單人挑戰電腦'}
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <button
                onClick={onOpenHowToPlay}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#101827] hover:bg-slate-800 text-[#F8FAFC] text-sm font-semibold border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[2px] transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#14B8A6]" />
                {isEn ? 'How to Play' : '玩法說明'}
              </button>
              <button
                onClick={onOpenHistory}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#101827] hover:bg-slate-800 text-[#F8FAFC] text-sm font-semibold border border-slate-700 border-b-[3px] border-b-slate-950 active:border-b active:translate-y-[2px] transition cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                {isEn ? 'Game History' : '對戰紀錄'}
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4 text-xs text-[#94A3B8]">
            <span className="flex items-center gap-1">
              <Train className="w-3.5 h-3.5 text-[#14B8A6]" /> {isEn ? '30 Trains / Player' : '每人 30 列列車'}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#F97316]" /> {isEn ? '36 Stations' : '36 個全港車站'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
