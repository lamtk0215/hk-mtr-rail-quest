import React, { useState } from 'react';
import { ArrowLeft, Play, Users, Bot, User } from 'lucide-react';
import { PLAYER_COLORS } from '../data/usaMap';
import { PlayerSetupInput } from '../engine/gameLogic';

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {isEn ? 'Back' : '返回'}
          </button>
          <div className="flex items-center gap-2 text-red-400 font-semibold text-sm">
            <Users className="w-4 h-4" />
            {isEn ? 'Match Setup' : '對戰設定'}
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          {isEn ? 'Select Players & CPU' : '設定玩家與電腦對手'}
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          {isEn
            ? 'Play with 2–5 players. Toggle any slot to CPU to play solo or with friends.'
            : '支援 2–5 位玩家，可自由切換真人或電腦對手（支援單人對戰電腦）。'}
        </p>

        {/* Player count selector */}
        <div className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
            {isEn ? 'Number of Players' : '玩家人數'}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[2, 3, 4, 5].map((count) => (
              <button
                key={count}
                onClick={() => setPlayerCount(count)}
                className={`py-2.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
                  playerCount === count
                    ? 'bg-red-600 text-white border-red-400 shadow-md shadow-red-900/40'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {isEn ? `${count} Players` : `${count} 人`}
              </button>
            ))}
          </div>
        </div>

        {/* Player inputs */}
        <div className="mt-6 space-y-3">
          {activePlayers.map((player, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-xs font-bold text-slate-500 w-5 shrink-0">
                  P{idx + 1}
                </span>
                <input
                  type="text"
                  value={player.name}
                  maxLength={18}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  placeholder={isEn ? `Player ${idx + 1}` : `玩家 ${idx + 1}`}
                  className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleToggleBot(idx)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold border flex items-center gap-1 shrink-0 transition cursor-pointer ${
                      player.isBot
                        ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {player.isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    {player.isBot ? (isEn ? 'CPU' : '電腦') : (isEn ? 'Human' : '真人')}
                  </button>
                )}
              </div>

              {/* Color Swatches */}
              <div className="flex items-center gap-1.5 pl-7 sm:pl-0">
                {PLAYER_COLORS.map((c) => {
                  const selected = player.colorId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleColorChange(idx, c.id)}
                      title={c.name}
                      className={`w-6 h-6 rounded-full transition cursor-pointer ${
                        selected
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110'
                          : 'opacity-50 hover:opacity-90'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleStart}
          className="mt-7 w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-bold text-base shadow-lg shadow-red-900/30 transition cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          {isEn ? 'Start Game' : '開始香港地鐵大冒險'}
        </button>
      </div>
    </div>
  );
};
