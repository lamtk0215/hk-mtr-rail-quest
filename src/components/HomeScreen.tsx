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
    <div className="min-h-screen bg-[#070B14] text-[#F8FAFC] flex flex-col items-center justify-center px-5 py-8 relative overflow-hidden">
      {/* Full-Screen Glowing Cyberpunk Metro Circuit Map Background */}
      <svg
        className="pointer-events-none fixed inset-0 w-full h-full"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="bgVignette" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="#0B1325" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#070B14" stopOpacity="0.88" />
          </radialGradient>
        </defs>

        {/* Subtle Dark Grid */}
        <g stroke="#1E293B" strokeWidth="0.7" opacity="0.35">
          {[120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
            <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="800" />
          ))}
          {[100, 200, 300, 400, 500, 600, 700].map((y) => (
            <line key={`hy-${y}`} x1="0" y1={y} x2="1200" y2={y} />
          ))}
        </g>

        {/* Base 45-degree Geometric Subway Tracks */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.38">
          {/* Electric Cyan Line */}
          <path d="M -40 180 L 240 180 L 380 320 L 820 320 L 960 180 L 1240 180" stroke="#00F5D4" strokeWidth="3.5" />
          {/* Neon Purple Line */}
          <path d="M 160 -40 L 160 260 L 340 440 L 340 620 L 520 800" stroke="#9B5DE5" strokeWidth="3.5" />
          <path d="M 1040 -40 L 1040 240 L 860 420 L 860 640 L 700 800" stroke="#9B5DE5" strokeWidth="3.5" />
          {/* Blaze Orange Line */}
          <path d="M -40 620 L 220 620 L 380 460 L 820 460 L 980 620 L 1240 620" stroke="#FF6B00" strokeWidth="3.5" />
        </g>

        {/* Animated Flowing Energy Pulses along the Tracks */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#neonGlow)">
          <path
            d="M -40 180 L 240 180 L 380 320 L 820 320 L 960 180 L 1240 180"
            stroke="#00F5D4"
            strokeWidth="3.5"
            className="animate-circuit-cyan"
          />
          <path
            d="M 160 -40 L 160 260 L 340 440 L 340 620 L 520 800"
            stroke="#9B5DE5"
            strokeWidth="3.5"
            className="animate-circuit-purple"
          />
          <path
            d="M 1040 -40 L 1040 240 L 860 420 L 860 640 L 700 800"
            stroke="#9B5DE5"
            strokeWidth="3.5"
            className="animate-circuit-purple"
          />
          <path
            d="M -40 620 L 220 620 L 380 460 L 820 460 L 980 620 L 1240 620"
            stroke="#FF6B00"
            strokeWidth="3.5"
            className="animate-circuit-orange"
          />
        </g>

        {/* Glowing Interchange Nodes */}
        <g filter="url(#neonGlow)">
          <circle cx="240" cy="180" r="6" fill="#070B14" stroke="#00F5D4" strokeWidth="2.5" />
          <circle cx="960" cy="180" r="6" fill="#070B14" stroke="#00F5D4" strokeWidth="2.5" />
          <circle cx="160" cy="260" r="6" fill="#070B14" stroke="#9B5DE5" strokeWidth="2.5" />
          <circle cx="1040" cy="240" r="6" fill="#070B14" stroke="#9B5DE5" strokeWidth="2.5" />
          <circle cx="340" cy="440" r="7" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
          <circle cx="860" cy="420" r="7" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
          <circle cx="220" cy="620" r="6" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
          <circle cx="980" cy="620" r="6" fill="#070B14" stroke="#FF6B00" strokeWidth="2.5" />
        </g>

        {/* Soft Center Readability Vignette */}
        <rect width="1200" height="800" fill="url(#bgVignette)" />
      </svg>

      {/* Top-Right Language Switcher (Floating, Frameless) */}
      <button
        onClick={onToggleLang}
        className="fixed top-4 right-4 z-20 px-3 py-1.5 rounded-md bg-[#0B1221]/75 backdrop-blur-md border border-[#00F5D4]/40 hover:border-[#00F5D4] text-xs font-bold text-[#00F5D4] tracking-wider cursor-pointer transition shadow-[0_0_12px_rgba(0,245,212,0.2)]"
      >
        {isEn ? '繁中' : 'EN'}
      </button>

      {/* Frameless Content Stack */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
        {/* Minimal Top Category Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00F5D4]/10 backdrop-blur-sm border border-[#00F5D4]/40 text-[#00F5D4] text-[11px] font-bold tracking-[0.22em] uppercase mb-3">
          {isEn ? 'RAILWAY STRATEGY GAME' : '鐵路策略遊戲'}
        </div>

        {/* Italic Dual-Tone Neon Title (No Tagline Below) */}
        <h1 className="text-5xl sm:text-6xl font-black italic tracking-tight text-white cyber-neon-title select-none">
          METRO RUSH
        </h1>

        {/* Sleek Cyber Maglev High-Speed Train Clash Visual */}
        <div className="mt-5 w-full">
          <svg
            viewBox="0 0 440 96"
            className="w-full h-[88px] sm:h-[96px] block overflow-visible"
            role="img"
            aria-label="Two sleek cyber high-speed trains clashing at the central interchange reticle"
          >
            <defs>
              <linearGradient id="cyanTrail" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00F5D4" stopOpacity="0" />
                <stop offset="100%" stopColor="#00F5D4" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="orangeTrail" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#FF6B00" stopOpacity="0" />
                <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.85" />
              </linearGradient>
              <filter id="clashGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Glowing Cyber Track Rail */}
            <line x1="12" y1="68" x2="428" y2="68" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <line x1="20" y1="68" x2="215" y2="68" stroke="#00F5D4" strokeWidth="1.5" opacity="0.65" />
            <line x1="225" y1="68" x2="420" y2="68" stroke="#FF6B00" strokeWidth="1.5" opacity="0.65" />

            {/* Minimalist Glowing Crosshair Reticle at Center (No Pill Label) */}
            <g transform="translate(220, 52)" opacity="0.85" filter="url(#clashGlow)">
              <circle r="14" fill="none" stroke="#9B5DE5" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1="-20" y1="0" x2="-10" y2="0" stroke="#00F5D4" strokeWidth="1.5" />
              <line x1="10" y1="0" x2="20" y2="0" stroke="#FF6B00" strokeWidth="1.5" />
              <line x1="0" y1="-20" x2="0" y2="-10" stroke="#F8FAFC" strokeWidth="1.5" />
              <line x1="0" y1="10" x2="0" y2="20" stroke="#F8FAFC" strokeWidth="1.5" />
            </g>

            {/* Left Sleek Cyber Maglev Train (Electric Cyan) */}
            <g className="animate-train-left">
              <g transform="translate(116, 36)">
                {/* Motion Trail */}
                <polygon points="-58,12 6,6 6,24 -42,22" fill="url(#cyanTrail)" opacity="0.55" />
                <line x1="-68" y1="16" x2="-4" y2="16" stroke="#00F5D4" strokeWidth="2" opacity="0.7" />
                {/* Angled Aerodynamic Maglev Body */}
                <polygon
                  points="4,6 68,6 92,16 96,26 84,30 0,30"
                  fill="#0D1B2A"
                  stroke="#00F5D4"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Glowing Neon Light Strip */}
                <polygon points="8,20 88,20 84,24 6,24" fill="#00F5D4" filter="url(#clashGlow)" />
                {/* Sleek Angled Cockpit Visor */}
                <polygon points="56,10 74,10 86,16 62,16" fill="#00F5D4" opacity="0.85" />
                <polygon points="16,10 48,10 46,15 14,15" fill="#94A3B8" opacity="0.4" />
              </g>
            </g>

            {/* Right Sleek Cyber Maglev Train (Blaze Orange) */}
            <g className="animate-train-right">
              <g transform="translate(228, 36)">
                {/* Motion Trail */}
                <polygon points="154,12 90,6 90,24 138,22" fill="url(#orangeTrail)" opacity="0.55" />
                <line x1="100" y1="16" x2="164" y2="16" stroke="#FF6B00" strokeWidth="2" opacity="0.7" />
                {/* Angled Aerodynamic Maglev Body */}
                <polygon
                  points="92,6 28,6 4,16 0,26 12,30 96,30"
                  fill="#1C1412"
                  stroke="#FF6B00"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Glowing Neon Light Strip */}
                <polygon points="8,20 88,20 90,24 12,24" fill="#FF6B00" filter="url(#clashGlow)" />
                {/* Sleek Angled Cockpit Visor */}
                <polygon points="40,10 22,10 10,16 34,16" fill="#FF6B00" opacity="0.85" />
                <polygon points="80,10 48,10 50,15 82,15" fill="#94A3B8" opacity="0.4" />
              </g>
            </g>

            {/* Sharp Geometric Neon Lightning Sparks at Collision Point */}
            <g className="animate-spark-clash" transform="translate(220, 52)" filter="url(#clashGlow)">
              <polyline
                points="-3,-26 4,-10 -2,-4 6,8 -4,24"
                fill="none"
                stroke="#00F5D4"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="14,-18 2,-5 10,2 -12,18"
                fill="none"
                stroke="#FF6B00"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="-16,-14 -4,-2 -14,8"
                fill="none"
                stroke="#F72585"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon points="0,-9 4,0 0,9 -4,0" fill="#FFFFFF" />
            </g>
          </svg>
        </div>

        {/* Frameless Cyberpunk HUD Stats Bar */}
        <div className="mt-2 w-full flex items-center justify-center gap-4 sm:gap-6 py-2.5 text-xs">
          <div className="flex flex-col items-center">
            <span className="text-lg font-black text-[#00F5D4] leading-none">20</span>
            <span className="text-[11px] text-slate-400 mt-1">{isEn ? 'Interchanges' : '轉車站'}</span>
          </div>
          <span className="h-7 w-[1px] bg-gradient-to-b from-transparent via-[#00F5D4]/60 to-transparent" />
          <div className="flex flex-col items-center">
            <span className="text-lg font-black text-white leading-none">2–5</span>
            <span className="text-[11px] text-slate-400 mt-1">{isEn ? 'Players' : '位玩家'}</span>
          </div>
          <span className="h-7 w-[1px] bg-gradient-to-b from-transparent via-[#FF6B00]/60 to-transparent" />
          <div className="flex flex-col items-center">
            <span className="text-lg font-black text-[#FF6B00] leading-none">6</span>
            <span className="text-[11px] text-slate-400 mt-1">{isEn ? 'Line Bonuses' : '路線挑戰'}</span>
          </div>
        </div>

        {/* Chamfered Cyberpunk Action Buttons with Neon Glow & Charge Feedback */}
        <div className="mt-5 w-full space-y-3">
          {hasSavedGame && (
            <button
              onClick={onContinueGame}
              className="cyber-chamfer w-full flex items-center justify-center gap-2 py-3 px-5 bg-[#0B1325]/80 backdrop-blur-sm border border-[#9B5DE5]/70 hover:bg-[#9B5DE5]/20 active:scale-[0.98] text-white font-bold text-sm transition cursor-pointer shadow-[0_0_16px_rgba(155,93,229,0.25)]"
            >
              <RotateCcw className="w-4 h-4 text-[#9B5DE5]" />
              {isEn ? 'Continue Saved Game' : '繼續上次遊戲'}
            </button>
          )}

          <button
            onClick={onOpenOnline}
            className="cyber-chamfer w-full flex items-center justify-center gap-2.5 py-3.5 px-5 bg-[#00F5D4] hover:bg-[#38FFDF] active:scale-[0.97] active:brightness-110 text-[#070B14] font-black text-base tracking-wide transition cursor-pointer shadow-[0_0_24px_rgba(0,245,212,0.45)]"
          >
            <Wifi className="w-5 h-5" />
            {isEn ? 'Online Multiplayer' : '跨手機連線對戰'}
          </button>

          <button
            onClick={onNewGame}
            className="cyber-chamfer w-full flex items-center justify-center gap-2.5 py-3.5 px-5 bg-[#0B1325]/85 backdrop-blur-sm border-2 border-[#FF6B00] hover:bg-[#FF6B00] hover:text-[#070B14] active:scale-[0.97] text-[#FF6B00] font-extrabold text-base tracking-wide transition cursor-pointer shadow-[0_0_20px_rgba(255,107,0,0.3)]"
          >
            <Play className="w-5 h-5 fill-current" />
            {isEn ? 'Pass & Play / Solo vs CPU' : '同機對戰 / 單人挑戰電腦'}
          </button>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={onOpenHowToPlay}
              className="cyber-chamfer flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0B1325]/75 backdrop-blur-sm hover:bg-slate-800/80 active:scale-[0.97] text-slate-200 text-sm font-semibold border border-slate-700/80 hover:border-[#00F5D4]/60 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#00F5D4]" />
              {isEn ? 'How to Play' : '玩法說明'}
            </button>
            <button
              onClick={onOpenHistory}
              className="cyber-chamfer flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0B1325]/75 backdrop-blur-sm hover:bg-slate-800/80 active:scale-[0.97] text-slate-200 text-sm font-semibold border border-slate-700/80 hover:border-[#FF6B00]/60 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-[#FF6B00]" />
              {isEn ? 'Game History' : '對戰紀錄'}
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-7 flex items-center gap-5 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Train className="w-3.5 h-3.5 text-[#00F5D4]" /> {isEn ? '30 Trains / Player' : '每人 30 列列車'}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" /> {isEn ? '36 Stations' : '36 個全港車站'}
          </span>
        </div>
      </div>
    </div>
  );
};
