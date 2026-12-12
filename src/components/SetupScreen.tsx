import React, { useState } from 'react';
import { ArrowLeft, Play, Users, Bot, User } from 'lucide-react';
import { PLAYER_COLORS } from '../data/usaMap';
import { PlayerSetupInput } from '../engine/gameLogic';
import { CyberBackground } from './CyberBackground';

interface SetupScreenProps {
  lang?: 'zh' | 'en';
  onBack: () => void;
  onStartGame: (players: PlayerSetupInput[]) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  lang = 'zh',
  onBack,
  onStartGame,
}) => {
  const isEn = lang === 'en';
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [players, setPlayers] = useState<PlayerSetupInput[]>([
    { name: isEn ? 'Player 1' : '玩家 1', colorId: 'crimson', isBot: false },
    { name: isEn ? 'CPU 2' : '電腦 2', colorId: 'cobalt', isBot: true },
    { name: isEn ? 'CPU 3' : '電腦 3', colorId: 'emerald', isBot: true },
    { name: isEn ? 'CPU 4' : '電腦 4', colorId: 'amber', isBot: true },
    { name: isEn ? 'CPU 5' : '電腦 5', colorId: 'violet', isBot: true },
  ]);

  const activePlayers = players.slice(0, playerCount);

  const handleNameChange = (idx: number, name: string) => {
    setPlayers((prev) => prev.map((p, i) => (i === idx ? { ...p, name } : p)));
  };

  const handleToggleBot = (idx: number) => {
    setPlayers((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const nextIsBot = !p.isBot;
        const defaultName = nextIsBot
          ? isEn ? `CPU ${idx + 1}` : `電腦 ${idx + 1}`
          : isEn ? `Player ${idx + 1}` : `玩家 ${idx + 1}`;
        return { ...p, isBot: nextIsBot, name: defaultName };
      })
    );
  };

  const handleColorChange = (idx: number, colorId: string) => {
    setPlayers((prev) => {
      const next = [...prev];
      const existingIdx = next.findIndex((p, i) => i !== idx && p.colorId === colorId);
      if (existingIdx !== -1) {
        next[existingIdx] = { ...next[existingIdx], colorId: next[idx].colorId };
      }
      next[idx] = { ...next[idx], colorId };
      return next;
    });
  };

  const handleStart = () => {
    onStartGame(activePlayers);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F8FAFC] flex flex-col items-center px-4 py-6 sm:py-8 relative overflow-hidden">
      <CyberBackground />

      <div className="relative z-10 w-full max-w-xl flex flex-col">
        {/* Frameless Cyberpunk HUD Top Nav */}
        <div className="flex items-center justify-between pb-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-[#00F5D4] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {isEn ? 'Back' : '返回'}
          </button>
          <div className="flex items-center gap-2 text-[#00F5D4] font-bold text-xs tracking-[0.2em] uppercase">
            <Users className="w-4 h-4" />
            {isEn ? 'MATCH SETUP' : '對戰設定'}
          </div>
        </div>
        <div className="h-[1px] w-full bg-gradient-to-r from-[#00F5D4]/80 via-[#9B5DE5]/50 to-transparent mb-5" />

        <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white">
          {isEn ? 'SELECT PLAYERS & CPU' : '設定玩家與電腦對手'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          {isEn
            ? '2–5 players. Toggle any slot to CPU to play solo or with friends.'
            : '支援 2–5 位玩家，可自由切換真人或電腦對手（支援單人對戰電腦）。'}
        </p>

        {/* Chamfered Player Count Selector */}
        <div className="mt-5">
          <label className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#00F5D4]/90 block mb-2">
            {isEn ? 'PLAYERS' : '玩家人數'}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[2, 3, 4, 5].map((count) => {
              const active = playerCount === count;
              return (
                <button
                  key={count}
                  onClick={() => setPlayerCount(count)}
                  className={`cyber-chamfer-sm py-2.5 font-extrabold text-sm transition cursor-pointer ${
                    active
                      ? 'bg-[#00F5D4] text-[#070B14] shadow-[0_0_18px_rgba(0,245,212,0.5)]'
                      : 'bg-[#0B1325]/75 backdrop-blur-sm text-slate-300 border border-slate-700/80 hover:border-[#00F5D4]/60 hover:text-white'
                  }`}
                >
                  {isEn ? `${count}P` : `${count} 人`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Translucent Glass Faction Pods (P1..P5) */}
        <div className="mt-5 space-y-3">
          {activePlayers.map((player, idx) => {
            const factionHex =
              PLAYER_COLORS.find((c) => c.id === player.colorId)?.hex ?? '#00F5D4';
            return (
              <div
                key={idx}
                className="cyber-chamfer p-3.5 bg-[#0B1325]/70 backdrop-blur-md border transition-all"
                style={{
                  borderColor: `${factionHex}99`,
                  boxShadow: `0 0 18px ${factionHex}26`,
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <span
                      className="text-xs font-black italic w-6 shrink-0"
                      style={{ color: factionHex }}
                    >
                      P{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={player.name}
                      maxLength={18}
                      onChange={(e) => handleNameChange(idx, e.target.value)}
                      placeholder={isEn ? `Player ${idx + 1}` : `玩家 ${idx + 1}`}
                      className="flex-1 min-w-0 bg-[#070B14]/80 border border-slate-700/80 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00F5D4]"
                    />
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleToggleBot(idx)}
                        className={`cyber-chamfer-sm px-2.5 py-2 text-xs font-bold flex items-center gap-1 shrink-0 transition cursor-pointer ${
                          player.isBot
                            ? 'bg-[#9B5DE5]/25 border border-[#9B5DE5] text-[#E0AAFF] shadow-[0_0_12px_rgba(155,93,229,0.3)]'
                            : 'bg-[#00F5D4]/15 border border-[#00F5D4]/60 text-[#00F5D4]'
                        }`}
                      >
                        {player.isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                        {player.isBot ? (isEn ? 'CPU' : '電腦') : (isEn ? 'Human' : '真人')}
                      </button>
                    )}
                  </div>

                  {/* Hexagonal Energy Crystal Color Selector */}
                  <div className="flex items-center gap-2 pl-8 sm:pl-0">
                    {PLAYER_COLORS.map((c) => {
                      const selected = player.colorId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleColorChange(idx, c.id)}
                          title={c.name}
                          className="relative flex items-center justify-center w-7 h-7 cursor-pointer transition-transform hover:scale-110"
                        >
                          {selected && (
                            <span
                              className="absolute inset-0 rounded-full animate-ping opacity-40"
                              style={{ backgroundColor: c.hex }}
                            />
                          )}
                          <span
                            className={`cyber-hex block transition-all ${
                              selected ? 'w-6 h-6 scale-110' : 'w-5 h-5 opacity-50 hover:opacity-90'
                            }`}
                            style={{
                              backgroundColor: c.hex,
                              boxShadow: selected ? `0 0 12px ${c.hex}` : 'none',
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chamfered Glowing Launch Button */}
        <button
          onClick={handleStart}
          className="cyber-chamfer mt-7 w-full flex items-center justify-center gap-2.5 py-3.5 px-5 bg-[#00F5D4] hover:bg-[#38FFDF] active:scale-[0.97] active:brightness-110 text-[#070B14] font-black text-base tracking-wider shadow-[0_0_24px_rgba(0,245,212,0.45)] transition cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          {isEn ? 'LAUNCH MATCH' : '即刻開車'}
        </button>
      </div>
    </div>
  );
};
