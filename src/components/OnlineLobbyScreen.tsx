import React, { useState } from 'react';
import { ArrowLeft, Copy, Check, Users, Play, Wifi, Loader2 } from 'lucide-react';
import { PLAYER_COLORS } from '../data/usaMap';
import { LobbyPlayer } from '../engine/multiplayer';
import { CyberBackground } from './CyberBackground';

interface OnlineLobbyScreenProps {
  lang: 'zh' | 'en';
  initialRoomCode?: string;
  roomCode: string;
  isHost: boolean;
  status: 'idle' | 'connecting' | 'connected' | 'error';
  errorText: string | null;
  lobbyPlayers: LobbyPlayer[];
  myPeerId: string;
  onCreateRoom: (name: string, colorId: string) => void;
  onJoinRoom: (code: string, name: string, colorId: string) => void;
  onUpdateProfile: (name: string, colorId: string) => void;
  onAddBot: () => void;
  onRemoveBot: (botPeerId: string) => void;
  onStartOnlineGame: () => void;
  onBack: () => void;
}

export const OnlineLobbyScreen: React.FC<OnlineLobbyScreenProps> = ({
  lang,
  initialRoomCode = '',
  roomCode,
  isHost,
  status,
  errorText,
  lobbyPlayers,
  myPeerId,
  onCreateRoom,
  onJoinRoom,
  onUpdateProfile,
  onAddBot,
  onRemoveBot,
  onStartOnlineGame,
  onBack,
}) => {
  const [name, setName] = useState(lang === 'en' ? 'Player' : '玩家');
  const [colorId, setColorId] = useState(PLAYER_COLORS[0].id);
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [copied, setCopied] = useState(false);

  const inRoom = status === 'connected' && Boolean(roomCode);
  const factionHex = PLAYER_COLORS.find((c) => c.id === colorId)?.hex ?? '#00F5D4';

  const handleCopyInvite = () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleColorPick = (newColorId: string) => {
    setColorId(newColorId);
    if (inRoom) onUpdateProfile(name, newColorId);
  };

  const handleNameChange = (newName: string) => {
    setName(newName);
    if (inRoom) onUpdateProfile(newName, colorId);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F8FAFC] flex flex-col items-center px-4 py-6 sm:py-8 relative overflow-hidden">
      <CyberBackground />

      <div className="relative z-10 w-full max-w-lg flex flex-col">
        {/* Frameless Cyberpunk HUD Top Nav */}
        <div className="flex items-center justify-between pb-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-[#00F5D4] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {lang === 'en' ? 'Back' : '返回'}
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.18em] uppercase text-[#00F5D4]">
            <Wifi className="w-3.5 h-3.5" />
            {lang === 'en' ? 'ONLINE LOBBY' : '跨手機連線大廳'}
          </span>
        </div>
        <div className="h-[1px] w-full bg-gradient-to-r from-[#00F5D4]/80 via-[#9B5DE5]/50 to-transparent mb-5" />

        <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight text-white">
          {lang === 'en' ? 'ONLINE MULTIPLAYER' : '不同手機連線對戰'}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {lang === 'en'
            ? 'Each player uses their own phone with private cards and missions.'
            : '每位玩家用自己手機遊玩，手牌與目的地任務完全保密。'}
        </p>

        {/* Translucent Glass Profile Pod */}
        <div
          className="cyber-chamfer mt-5 space-y-3 bg-[#0B1325]/75 backdrop-blur-md border p-4 transition-all"
          style={{
            borderColor: `${factionHex}99`,
            boxShadow: `0 0 18px ${factionHex}26`,
          }}
        >
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#00F5D4]/90 block mb-1">
              {lang === 'en' ? 'Your Name' : '你的名稱'}
            </label>
            <input
              type="text"
              maxLength={16}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-[#070B14]/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00F5D4]"
              placeholder={lang === 'en' ? 'Enter name' : '輸入名稱'}
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#00F5D4]/90 block mb-1.5">
              {lang === 'en' ? 'Faction Color' : '列車陣營色'}
            </label>
            <div className="flex items-center gap-2.5">
              {PLAYER_COLORS.map((c) => {
                const selected = colorId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => handleColorPick(c.id)}
                    className="relative flex items-center justify-center w-8 h-8 cursor-pointer transition-transform hover:scale-110"
                    title={c.name}
                  >
                    {selected && (
                      <span
                        className="absolute inset-0 rounded-full animate-ping opacity-40"
                        style={{ backgroundColor: c.hex }}
                      />
                    )}
                    <span
                      className={`cyber-hex block transition-all ${
                        selected ? 'w-7 h-7 scale-110' : 'w-5 h-5 opacity-55 hover:opacity-95'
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

        {errorText && (
          <div className="mt-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-semibold">
            {errorText}
          </div>
        )}

        {!inRoom ? (
          <div className="mt-5 space-y-4">
            <button
              disabled={status === 'connecting'}
              onClick={() => onCreateRoom(name, colorId)}
              className="cyber-chamfer w-full py-3.5 px-4 bg-[#00F5D4] hover:bg-[#38FFDF] active:scale-[0.97] text-[#070B14] font-black text-sm shadow-[0_0_22px_rgba(0,245,212,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
            >
              {status === 'connecting' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Users className="w-4 h-4" />
              )}
              {lang === 'en' ? 'CREATE ROOM (HOST)' : '開設新房間（做房主）'}
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-800 w-full" />
              <span className="px-3 text-xs text-slate-500 shrink-0">
                {lang === 'en' ? 'OR JOIN A ROOM' : '或加入朋友房間'}
              </span>
              <div className="border-t border-slate-800 w-full" />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder={lang === 'en' ? '4-digit code' : '輸入 4 位房間號碼'}
                className="flex-1 px-3 py-2.5 rounded-md bg-[#0B1325]/80 backdrop-blur-sm border border-slate-700 text-white text-center font-mono text-base tracking-widest focus:outline-none focus:border-[#FF6B00]"
              />
              <button
                disabled={status === 'connecting' || joinCode.trim().length < 4}
                onClick={() => onJoinRoom(joinCode, name, colorId)}
                className="cyber-chamfer-sm px-6 py-2.5 bg-[#FF6B00] hover:bg-orange-400 disabled:opacity-40 text-[#070B14] font-black text-sm cursor-pointer transition"
              >
                {lang === 'en' ? 'JOIN' : '加入'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {/* Room Code & Invite Link */}
            <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-4 text-center">
              <div className="text-xs text-slate-400">
                {lang === 'en' ? 'Room Code (Share with friends)' : '房間號碼（傳給朋友加入）'}
              </div>
              <div className="text-4xl font-mono font-extrabold tracking-[0.25em] text-amber-400 mt-1">
                {roomCode}
              </div>
              <button
                onClick={handleCopyInvite}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied
                  ? lang === 'en' ? 'Link Copied!' : '已複製邀請連結！'
                  : lang === 'en' ? 'Copy Invite Link' : '複製邀請連結（WhatsApp 分享）'}
              </button>
            </div>

            {/* Connected Players List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-bold text-slate-400">
                  {lang === 'en'
                    ? `Connected Players (${lobbyPlayers.length}/5)`
                    : `已連線玩家 (${lobbyPlayers.length}/5)`}
                </div>
                {isHost && lobbyPlayers.length < 5 && (
                  <button
                    onClick={onAddBot}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-300 text-xs font-bold cursor-pointer transition"
                  >
                    + {lang === 'en' ? 'Add CPU' : '加入電腦'}
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {lobbyPlayers.map((p) => {
                  const colorHex = PLAYER_COLORS.find((c) => c.id === p.colorId)?.hex ?? '#ef4444';
                  return (
                    <div
                      key={p.peerId}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: colorHex }} />
                        <span className="font-semibold text-white">{p.name}</span>
                        {p.peerId === myPeerId && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                            {lang === 'en' ? 'You' : '你'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {p.isHost && (
                          <span className="text-[11px] font-bold text-amber-400">
                            {lang === 'en' ? 'Host' : '房主'}
                          </span>
                        )}
                        {isHost && p.isBot && (
                          <button
                            onClick={() => onRemoveBot(p.peerId)}
                            className="text-xs px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {isHost ? (
              <button
                disabled={lobbyPlayers.length < 2}
                onClick={onStartOnlineGame}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {lobbyPlayers.length < 2
                  ? lang === 'en' ? 'Waiting for at least 1 friend...' : '等待至少 1 位朋友加入...'
                  : lang === 'en' ? 'Start Online Game' : '開始連線對戰'}
              </button>
            ) : (
              <div className="text-center text-xs text-amber-300 py-2 bg-amber-500/10 rounded-xl border border-amber-500/30">
                {lang === 'en' ? 'Waiting for Host to start the game...' : '等待房主按開始遊戲...'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
