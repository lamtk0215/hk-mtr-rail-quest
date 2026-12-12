import React, { useState } from 'react';
import { ArrowLeft, Copy, Check, Users, Play, Wifi, Loader2 } from 'lucide-react';
import { PLAYER_COLORS } from '../data/usaMap';
import { LobbyPlayer } from '../engine/multiplayer';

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {lang === 'en' ? 'Back' : '返回'}
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
            <Wifi className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Online Multiplayer' : '跨手機連線對戰'}
          </span>
        </div>

        <h2 className="text-2xl font-bold text-white">
          {lang === 'en' ? 'Play on Separate Phones' : '不同手機連線對戰'}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {lang === 'en'
            ? 'Each player uses their own phone with private cards and missions.'
            : '每位玩家用自己手機遊玩，手牌與目的地任務完全保密！'}
        </p>

        {/* Player Profile */}
        <div className="mt-5 space-y-3 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">
              {lang === 'en' ? 'Your Name' : '你的名稱'}
            </label>
            <input
              type="text"
              maxLength={16}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400"
              placeholder={lang === 'en' ? 'Enter name' : '輸入名稱'}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1.5">
              {lang === 'en' ? 'Train Color' : '列車顏色'}
            </label>
            <div className="flex items-center gap-2">
              {PLAYER_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleColorPick(c.id)}
                  className={`w-8 h-8 rounded-full border-2 transition cursor-pointer ${
                    colorId === c.id ? 'border-white scale-110 ring-2 ring-amber-400' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>
        </div>

        {errorText && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 font-semibold">
            {errorText}
          </div>
        )}

        {!inRoom ? (
          <div className="mt-5 space-y-4">
            <button
              disabled={status === 'connecting'}
              onClick={() => onCreateRoom(name, colorId)}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {status === 'connecting' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Users className="w-4 h-4" />
              )}
              {lang === 'en' ? 'Create New Room (Host)' : '開設新房間（做房主）'}
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-800 w-full" />
              <span className="bg-slate-900 px-3 text-xs text-slate-500 shrink-0">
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
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-center font-mono text-base tracking-widest focus:outline-none focus:border-emerald-400"
              />
              <button
                disabled={status === 'connecting' || joinCode.trim().length < 4}
                onClick={() => onJoinRoom(joinCode, name, colorId)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
              >
                {lang === 'en' ? 'Join' : '加入'}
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
