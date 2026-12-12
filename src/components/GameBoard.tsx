import React, { useState, useMemo } from 'react';
import {
  Train,
  Sparkles,
  Ticket,
  BookOpen,
  Home,
  Flag,
  Layers,
  CheckCircle2,
  MapPin,
  Route as RouteIcon,
} from 'lucide-react';
import { GameState, Route, TrainColor } from '../types/game';
import {
  CITY_MAP,
  ROUTES,
  TRAIN_CARD_STYLES,
  ROUTE_POINTS_BY_LENGTH,
  getCityLabel,
  getCardLabel,
} from '../data/usaMap';
import { NBA_ROAD_TRIPS } from '../data/missionsAndEvents';
import {
  canClaimRoute,
  getValidColorsForRoute,
  getRouteEffectiveCost,
  getPlayerLiveScore,
  isPlayerBot,
} from '../engine/gameLogic';
import { USAMap } from './USAMap';
import { PlayerShapeIcon, getPlayerShape } from './PlayerShapeIcon';

interface GameBoardProps {
  game: GameState;
  lang: 'zh' | 'en';
  onToggleLang: () => void;
  localPlayerId?: string;
  roomCode?: string;
  onDrawFaceUp: (index: number) => void;
  onDrawDeck: () => void;
  onClaimRoute: (routeId: string, chosenColor?: TrainColor) => void;
  onStartDrawMissions: () => void;
  onConfirmMissions: (keptIds: string[]) => void;
  onDrawEvent: () => void;
  onFinishEarly: () => void;
  onOpenHowToPlay: () => void;
  onGoHome: () => void;
}

type SideTab = 'cards' | 'missions' | 'routes';

const HAND_ORDER: TrainColor[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'purple',
  'white',
  'wild',
];

export const GameBoard: React.FC<GameBoardProps> = ({
  game,
  lang,
  onToggleLang,
  localPlayerId,
  roomCode,
  onDrawFaceUp,
  onDrawDeck,
  onClaimRoute,
  onStartDrawMissions,
  onConfirmMissions,
  onDrawEvent,
  onFinishEarly,
  onOpenHowToPlay,
  onGoHome,
}) => {
  const [activeTab, setActiveTab] = useState<SideTab>('cards');
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [chosenPayColor, setChosenPayColor] = useState<TrainColor | undefined>(undefined);
  const [highlightedCities, setHighlightedCities] = useState<string[]>([]);
  const [selectedMissionIds, setSelectedMissionIds] = useState<string[]>([]);
  const [isFullMap, setIsFullMap] = useState(false);
  const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(false);
  const [pendingDrawChoice, setPendingDrawChoice] = useState<
    { type: 'faceUp'; index: number; card: TrainColor } | { type: 'deck' } | null
  >(null);

  const activePlayer = game.players[game.currentPlayerIndex];
  const isBotTurn = isPlayerBot(activePlayer);
  const isMyTurn = !isBotTurn && (!localPlayerId || activePlayer.id === localPlayerId);
  // In online mode, always display THIS player's own private hand & missions
  const currentPlayer =
    (localPlayerId ? game.players.find((p) => p.id === localPlayerId) : undefined) ??
    activePlayer;
  const isViewingBot = isPlayerBot(currentPlayer);
  const getCityDisplayName = (id: string) => getCityLabel(id, lang);
  const canStartAction = isMyTurn && game.turnState === 'choosing';
  const isDrawingSecond = isMyTurn && game.turnState === 'drawing_second';

  const handCounts = useMemo(() => {
    const counts: Record<TrainColor, number> = {
      red: 0,
      blue: 0,
      green: 0,
      yellow: 0,
      orange: 0,
      purple: 0,
      white: 0,
      wild: 0,
    };
    for (const c of currentPlayer.hand) counts[c] += 1;
    return counts;
  }, [currentPlayer.hand]);

  const claimableRoutes = useMemo(() => {
    return ROUTES.filter((r) =>
      canClaimRoute(currentPlayer, r, game.claimedRoutes)
    );
  }, [currentPlayer, game.claimedRoutes]);

  const handleSelectRoute = (route: Route) => {
    setSelectedRoute(route);
    const valid = getValidColorsForRoute(currentPlayer, route);
    setChosenPayColor(valid[0]);
  };

  const handleConfirmClaim = () => {
    if (!selectedRoute) return;
    onClaimRoute(selectedRoute.id, chosenPayColor);
    setSelectedRoute(null);
    setChosenPayColor(undefined);
  };

  const toggleMissionPick = (id: string) => {
    setSelectedMissionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmMissionModal = () => {
    if (selectedMissionIds.length === 0) return;
    onConfirmMissions(selectedMissionIds);
    setSelectedMissionIds([]);
  };

  const selectedRouteValidColors = selectedRoute
    ? getValidColorsForRoute(currentPlayer, selectedRoute)
    : [];
  const selectedRouteClaimable =
    selectedRoute &&
    canStartAction &&
    canClaimRoute(currentPlayer, selectedRoute, game.claimedRoutes);

  return (
    <div className="w-screen h-dvh overflow-hidden bg-[#101827] text-[#F8FAFC] flex flex-col">
      {/* Top Header Bar (Respects iPhone left/right safe areas in landscape; never wraps in landscape) */}
      <header className="shrink-0 z-30 bg-[#1E293B] border-b border-slate-700/80 py-1.5 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <div className="max-w-[1680px] landscape:max-w-none mx-auto flex flex-wrap landscape:flex-nowrap items-center justify-between gap-2">
          {/* Brand + Active Turn Indicator */}
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-[#14B8A6] text-xs font-extrabold tracking-wider">
              METRO RUSH
            </span>
            <PlayerShapeIcon
              shape={getPlayerShape(game.currentPlayerIndex, activePlayer.shape)}
              color={activePlayer.colorHex}
              size={18}
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-white text-sm sm:text-base">
                {lang === 'en' ? `${activePlayer.name}'s Turn` : `${activePlayer.name} 的回合`}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#263449] text-slate-300 font-semibold">
                {lang === 'en' ? `Turn ${game.turnNumber}` : `第 ${game.turnNumber} 回合`}
              </span>
              {roomCode && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/40 font-mono font-bold">
                  #{roomCode}
                </span>
              )}
              {isBotTurn ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#9B5DE5]/25 text-[#E0AAFF] border border-[#9B5DE5]/60 font-bold animate-pulse">
                  🤖 {lang === 'en' ? `${activePlayer.name} thinking...` : `${activePlayer.name} 思考中...`}
                </span>
              ) : !isMyTurn && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  {lang === 'en' ? 'Waiting...' : '等待對手...'}
                </span>
              )}
              {game.finalRoundTurnsLeft !== null && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold animate-pulse">
                  {lang === 'en'
                    ? `Final (${game.finalRoundTurnsLeft})`
                    : `最後回合 (${game.finalRoundTurnsLeft})`}
                </span>
              )}
            </div>
          </div>

          {/* Mobile / Tablet Compact Leaderboard Strip (Hidden on lg+ where Left Sidebar shows full leaderboard) */}
          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
            {[...game.players]
              .sort((a, b) => getPlayerLiveScore(b) - getPlayerLiveScore(a))
              .map((p, rankIdx) => {
                const origIdx = game.players.findIndex((pl) => pl.id === p.id);
                const isCurrent = origIdx === game.currentPlayerIndex;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs border shrink-0 transition ${
                      isCurrent
                        ? 'bg-[#263449] border-[#14B8A6] text-white shadow'
                        : 'bg-[#101827] border-slate-700/80 text-slate-400'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-500">#{rankIdx + 1}</span>
                    <PlayerShapeIcon shape={getPlayerShape(origIdx, p.shape)} color={p.colorHex} size={13} />
                    <span className="font-semibold truncate max-w-[58px]">{p.name}</span>
                    <span className="font-bold text-[#14B8A6]">{getPlayerLiveScore(p)}</span>
                  </div>
                );
              })}
          </div>

          {/* Utility Buttons + Fixed-Position Landscape Drawer Toggle */}
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleLang}
              className="px-2 py-1.5 rounded-lg bg-[#263449] hover:bg-slate-700 text-[#14B8A6] text-xs font-bold cursor-pointer"
              title="Switch Language 切換語言"
            >
              {lang === 'zh' ? 'EN' : '繁'}
            </button>
            <button
              onClick={onOpenHowToPlay}
              className="p-1.5 rounded-lg bg-[#263449] hover:bg-slate-700 text-slate-200 cursor-pointer"
              title={lang === 'en' ? 'How to Play' : '玩法說明'}
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              onClick={onFinishEarly}
              className="p-1.5 rounded-lg bg-[#263449] hover:bg-slate-700 text-amber-400 cursor-pointer"
              title={lang === 'en' ? 'End Game' : '結束遊戲並計分'}
            >
              <Flag className="w-4 h-4" />
            </button>
            <button
              onClick={onGoHome}
              className="p-1.5 rounded-lg bg-[#263449] hover:bg-slate-700 text-slate-200 cursor-pointer"
              title={lang === 'en' ? 'Home' : '返回首頁'}
            >
              <Home className="w-4 h-4" />
            </button>
            {!isFullMap && (
              <button
                type="button"
                onClick={() => setIsDrawerCollapsed((v) => !v)}
                className={`hidden landscape:inline-flex items-center justify-center w-[84px] py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition shrink-0 ${
                  isDrawerCollapsed
                    ? 'bg-[#00F5D4] text-[#070B14] hover:bg-teal-300 shadow-[0_0_12px_rgba(0,245,212,0.4)]'
                    : 'bg-[#263449] text-[#00F5D4] hover:bg-slate-700 border border-[#00F5D4]/40'
                }`}
              >
                {isDrawerCollapsed
                  ? lang === 'en'
                    ? `◀ (${currentPlayer.hand.length})`
                    : `◀ 展開(${currentPlayer.hand.length})`
                  : lang === 'en'
                  ? '▶ Hide'
                  : '▶ 收埋'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Event / Bonus Toast Banner */}
      {game.lastEventBanner && (
        <div className="shrink-0 bg-[#14B8A6]/15 border-b border-[#14B8A6]/30 px-3 py-1 text-center text-xs font-semibold text-teal-200 truncate">
          🚇 {game.lastEventBanner}
        </div>
      )}

      {/* Portrait-Only Single-Row Hand Bar (In Landscape, full multi-row hand lives inside the Right Drawer) */}
      <div className="shrink-0 landscape:hidden bg-[#1E293B]/70 border-b border-slate-800 px-3 sm:px-4 py-1.5">
        <div className="max-w-[1680px] mx-auto flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-bold text-slate-300 shrink-0 flex items-center gap-1">
            🃏 {lang === 'en' ? `Hand (${currentPlayer.hand.length}):` : `手牌 (${currentPlayer.hand.length}):`}
          </span>
          {isViewingBot ? (
            <span className="text-[11px] font-semibold text-[#E0AAFF] flex items-center gap-1.5">
              🔒 {lang === 'en'
                ? `${currentPlayer.name} holds ${currentPlayer.hand.length} hidden cards`
                : `${currentPlayer.name} 持有 ${currentPlayer.hand.length} 張手牌（已加密隱藏）`}
            </span>
          ) : currentPlayer.hand.length === 0 ? (
            <span className="text-[11px] text-slate-500">
              {lang === 'en' ? 'No cards' : '暫無車票卡'}
            </span>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              {(['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'white', 'wild'] as TrainColor[])
                .filter((c) => handCounts[c] > 0)
                .map((color) => {
                  const st = TRAIN_CARD_STYLES[color];
                  const labelText = getCardLabel(color, lang);
                  return (
                    <span
                      key={`bar-${color}`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold shadow-sm ${st.bg} ${st.border} ${st.text}`}
                    >
                      <span>{labelText}</span>
                      <span className="px-1 rounded bg-black/25 text-[10px]">
                        ×{handCounts[color]}
                      </span>
                    </span>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Main Content — Edge-to-Edge Fullscreen Map + Collapsible Right Drawer in Landscape; Frozen Map in Portrait */}
      <main
        className={`relative flex-1 min-h-0 w-full mx-auto flex flex-col gap-2 p-2 landscape:p-0 landscape:block landscape:max-w-none ${
          isFullMap
            ? 'max-w-[1680px]'
            : 'max-w-[1680px] lg:grid lg:grid-cols-[215px_1fr_320px] lg:p-2'
        }`}
      >
        {/* Desktop Left Live Leaderboard Sidebar (Portrait/Tall Desktop lg+) */}
        {!isFullMap && (
          <aside className="hidden lg:flex landscape:hidden xl:landscape:flex flex-col bg-[#1E293B] border border-slate-700/80 rounded-xl p-3 overflow-y-auto gap-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8] pb-1 border-b border-slate-700/80">
              {lang === 'en' ? 'Live Leaderboard' : '即時排行榜'}
            </div>
            {[...game.players]
              .sort((a, b) => getPlayerLiveScore(b) - getPlayerLiveScore(a))
              .map((p, rankIdx) => {
                const origIdx = game.players.findIndex((pl) => pl.id === p.id);
                const isActive = origIdx === game.currentPlayerIndex;
                const isSelf = p.id === (localPlayerId ?? currentPlayer.id);
                return (
                  <div
                    key={p.id}
                    className={`p-2.5 rounded-xl border transition ${
                      isActive
                        ? 'bg-[#263449] border-[#14B8A6] shadow-md'
                        : 'bg-[#101827]/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-extrabold text-[#94A3B8] w-4">
                          #{rankIdx + 1}
                        </span>
                        <PlayerShapeIcon shape={getPlayerShape(origIdx, p.shape)} color={p.colorHex} size={16} />
                        <span className="font-bold text-xs text-white truncate">{p.name}</span>
                      </div>
                      <span className="text-sm font-extrabold text-[#14B8A6]">
                        {getPlayerLiveScore(p)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#94A3B8]">
                      <span className="truncate">
                        📍 {p.currentStationId ? getCityDisplayName(p.currentStationId) : (lang === 'en' ? 'Ready' : '未出發')}
                      </span>
                      <span className="flex items-center gap-0.5 shrink-0">
                        <Train className="w-3 h-3" /> {p.trainsRemaining}
                      </span>
                    </div>
                    {(isActive || isSelf) && (
                      <div className="mt-1 flex items-center gap-1">
                        {isActive && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#14B8A6]/20 text-[#14B8A6] font-bold">
                            {lang === 'en' ? 'ACTIVE TURN' : '目前回合'}
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-200 font-bold">
                            {lang === 'en' ? 'YOU' : '你'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </aside>
        )}

        {/* Map Column (Frozen at top in portrait!) */}
        <div className={`min-w-0 flex flex-col gap-2 ${isFullMap ? 'flex-1 min-h-0' : 'shrink-0 md:h-full landscape:h-full'}`}>
          <div
            className={`w-full rounded-xl overflow-hidden shadow-inner ${
              isFullMap
                ? 'flex-1 min-h-0'
                : 'h-[36vh] min-h-[210px] max-h-[340px] md:h-full md:max-h-none landscape:h-full landscape:max-h-none'
            }`}
          >
            <USAMap
              players={game.players}
              currentPlayer={currentPlayer}
              activePlayerId={activePlayer.id}
              localPlayerId={localPlayerId}
              claimedRoutes={game.claimedRoutes}
              canAct={canStartAction}
              selectedRouteId={selectedRoute?.id ?? null}
              highlightedCities={highlightedCities}
              onSelectRoute={handleSelectRoute}
              isFullMap={isFullMap}
              onToggleFullMap={() => setIsFullMap((v) => !v)}
              lang={lang}
            />
          </div>

          {/* Selected Route Claim Bar */}
          {selectedRoute && (
            <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white text-sm sm:text-base">
                    {getCityDisplayName(selectedRoute.from)} ↔{' '}
                    {getCityDisplayName(selectedRoute.to)}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
                    {lang === 'en'
                      ? `Length ${selectedRoute.length} (${ROUTE_POINTS_BY_LENGTH[selectedRoute.length]} pts)`
                      : `長度 ${selectedRoute.length}（+${ROUTE_POINTS_BY_LENGTH[selectedRoute.length]} 分）`}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {selectedRoute.color === 'gray'
                      ? lang === 'en' ? 'Any Color' : '任意顏色'
                      : getCardLabel(selectedRoute.color, lang)}
                  </span>
                  {(CITY_MAP[selectedRoute.from]?.isNBA ||
                    CITY_MAP[selectedRoute.to]?.isNBA) && (
                    <span className="text-xs px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-semibold">
                      🚇 +
                      {(CITY_MAP[selectedRoute.from]?.isNBA ? 1 : 0) +
                        (CITY_MAP[selectedRoute.to]?.isNBA ? 1 : 0)}{' '}
                      {lang === 'en' ? 'Interchange Bonus' : '轉車站獎'}
                    </span>
                  )}
                </div>

                {game.claimedRoutes[selectedRoute.id] ? (
                  <div className="text-xs text-slate-400 mt-1">
                    {lang === 'en' ? 'Already claimed by ' : '已被佔領：'}
                    <strong className="text-white">
                      {game.players.find((p) => p.id === game.claimedRoutes[selectedRoute.id])
                        ?.name ?? (lang === 'en' ? 'Player' : '玩家')}
                    </strong>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 mt-1">
                    {lang === 'en'
                      ? `Cost: ${getRouteEffectiveCost(selectedRoute, currentPlayer)} cards • ${selectedRoute.length} train pieces`
                      : `需要：${getRouteEffectiveCost(selectedRoute, currentPlayer)} 張車票 • ${selectedRoute.length} 列列車`}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {selectedRouteClaimable && selectedRouteValidColors.length > 1 && (
                  <div className="flex items-center gap-1">
                    {selectedRouteValidColors.map((col) => (
                      <button
                        key={col}
                        onClick={() => setChosenPayColor(col)}
                        className={`px-2 py-1 rounded text-xs font-bold border cursor-pointer ${
                          TRAIN_CARD_STYLES[col].bg
                        } ${TRAIN_CARD_STYLES[col].text} ${
                          chosenPayColor === col
                            ? 'ring-2 ring-amber-300 border-white'
                            : 'opacity-70 border-transparent'
                        }`}
                      >
                        {getCardLabel(col, lang)}
                      </button>
                    ))}
                  </div>
                )}

                {selectedRouteClaimable ? (
                  <button
                    onClick={handleConfirmClaim}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                  >
                    {lang === 'en' ? '✓ Claim Route' : '✓ 確認佔領路線'}
                  </button>
                ) : (
                  !game.claimedRoutes[selectedRoute.id] && (
                    <span className="text-xs text-rose-400 font-medium">
                      {!isMyTurn
                        ? lang === 'en' ? 'Waiting for your turn' : '等待你的回合'
                        : !canStartAction
                        ? lang === 'en' ? 'Finish drawing cards first' : '請先完成抽卡'
                        : currentPlayer.trainsRemaining < selectedRoute.length
                        ? lang === 'en' ? 'Not enough trains' : '列車數量不足'
                        : lang === 'en' ? 'Need matching train cards' : '對應顏色車票不足'}
                    </span>
                  )
                )}

                <button
                  onClick={() => setSelectedRoute(null)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  {lang === 'en' ? 'Close' : '關閉'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Landscape Floating Bottom Route Claim Pill when Drawer is Collapsed (never opens the right drawer!) */}
        {selectedRoute && isDrawerCollapsed && (
          <div className="hidden landscape:flex items-center gap-3 fixed bottom-3 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-2xl bg-[#0B1325]/95 backdrop-blur-md border border-[#00F5D4]/50 shadow-2xl text-xs max-w-[92vw]">
            <span className="font-bold text-white whitespace-nowrap">
              {getCityDisplayName(selectedRoute.from)} ↔ {getCityDisplayName(selectedRoute.to)}
            </span>
            <span className="text-slate-300 whitespace-nowrap">
              {selectedRoute.color === 'gray'
                ? lang === 'en' ? 'Any Color' : '任意顏色'
                : getCardLabel(selectedRoute.color, lang)}{' '}
              ×{getRouteEffectiveCost(selectedRoute, currentPlayer)}
            </span>
            {selectedRouteClaimable && selectedRouteValidColors.length > 1 && (
              <div className="flex items-center gap-1">
                {selectedRouteValidColors.map((col) => (
                  <button
                    key={`pill-${col}`}
                    onClick={() => setChosenPayColor(col)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                      TRAIN_CARD_STYLES[col].bg
                    } ${TRAIN_CARD_STYLES[col].text} ${
                      chosenPayColor === col ? 'ring-2 ring-amber-300 border-white' : 'opacity-70 border-transparent'
                    }`}
                  >
                    {getCardLabel(col, lang)}
                  </button>
                ))}
              </div>
            )}
            {selectedRouteClaimable ? (
              <button
                onClick={handleConfirmClaim}
                className="px-3.5 py-1.5 rounded-xl bg-[#00F5D4] hover:bg-teal-300 text-[#070B14] font-extrabold text-xs whitespace-nowrap cursor-pointer"
              >
                {lang === 'en' ? '✓ Claim' : '✓ 確認佔領'}
              </button>
            ) : (
              !game.claimedRoutes[selectedRoute.id] && (
                <span className="text-rose-400 font-semibold whitespace-nowrap">
                  {!isMyTurn
                    ? lang === 'en' ? 'Wait' : '等待回合'
                    : !canStartAction
                    ? lang === 'en' ? 'Finish draw' : '先完成抽卡'
                    : lang === 'en' ? 'Need cards' : '車票不足'}
                </span>
              )
            )}
            <button
              onClick={() => setSelectedRoute(null)}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* Right / Bottom Control Panel (Collapsible Floating Drawer in Landscape!) */}
        {!isFullMap && (
        <div
          className={`flex-1 min-h-0 min-w-0 bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden landscape:absolute landscape:top-0 landscape:right-0 landscape:bottom-0 landscape:z-30 landscape:w-[min(275px,34vw)] landscape:bg-[#0B1325]/92 landscape:backdrop-blur-md landscape:border-y-0 landscape:border-r-0 landscape:border-l landscape:border-slate-700/80 landscape:rounded-none landscape:shadow-2xl landscape:transition-transform landscape:duration-300 landscape:pb-[env(safe-area-inset-bottom)] ${
            isDrawerCollapsed ? 'landscape:translate-x-full' : 'landscape:translate-x-0'
          }`}
        >

          {/* Landscape Multi-Row Wrapped Hand (Pinned at top of Right Drawer, never clipped!) */}
          <div className="hidden landscape:block shrink-0 px-3 py-2 border-b border-slate-700/80 bg-[#101827]/70">
            <div className="text-[11px] font-bold text-[#00F5D4] mb-1.5 flex items-center justify-between">
              <span>
                🃏 {lang === 'en' ? `My Hand (${currentPlayer.hand.length})` : `我的手牌 (${currentPlayer.hand.length})`}
              </span>
            </div>
            {isViewingBot ? (
              <div className="text-[11px] font-semibold text-[#E0AAFF]">
                🔒 {lang === 'en'
                  ? `${currentPlayer.name} holds ${currentPlayer.hand.length} hidden cards`
                  : `${currentPlayer.name} 持有 ${currentPlayer.hand.length} 張手牌（思考中...）`}
              </div>
            ) : currentPlayer.hand.length === 0 ? (
              <div className="text-[11px] text-slate-500">
                {lang === 'en' ? 'No cards in hand' : '暫無車票卡'}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {(['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'white', 'wild'] as TrainColor[])
                  .filter((c) => handCounts[c] > 0)
                  .map((color) => {
                    const st = TRAIN_CARD_STYLES[color];
                    const labelText = getCardLabel(color, lang);
                    return (
                      <span
                        key={`drawer-hand-${color}`}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold shadow-sm ${st.bg} ${st.border} ${st.text}`}
                      >
                        <span>{labelText}</span>
                        <span className="px-1 rounded bg-black/25 text-[10px]">
                          ×{handCounts[color]}
                        </span>
                      </span>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Landscape Compact Selected Route Bar inside Drawer */}
          {selectedRoute && (
            <div className="hidden landscape:flex flex-col gap-1.5 shrink-0 px-3 py-2 border-b border-amber-500/40 bg-amber-500/10 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white truncate">
                  {getCityDisplayName(selectedRoute.from)} ↔ {getCityDisplayName(selectedRoute.to)}
                </span>
                <button
                  onClick={() => setSelectedRoute(null)}
                  className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 cursor-pointer shrink-0"
                >
                  {lang === 'en' ? 'Close' : '關閉'}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                <span>
                  {selectedRoute.color === 'gray'
                    ? lang === 'en' ? 'Any Color' : '任意顏色'
                    : getCardLabel(selectedRoute.color, lang)}{' '}
                  • {getRouteEffectiveCost(selectedRoute, currentPlayer)} {lang === 'en' ? 'cards' : '張'}
                </span>
                {selectedRouteClaimable ? (
                  <button
                    onClick={handleConfirmClaim}
                    className="px-3 py-1 rounded-lg bg-[#00F5D4] hover:bg-teal-300 text-[#070B14] font-extrabold text-xs cursor-pointer"
                  >
                    {lang === 'en' ? '✓ Claim' : '✓ 確認佔領'}
                  </button>
                ) : (
                  !game.claimedRoutes[selectedRoute.id] && (
                    <span className="text-rose-400 font-semibold">
                      {!isMyTurn
                        ? lang === 'en' ? 'Wait' : '等待回合'
                        : !canStartAction
                        ? lang === 'en' ? 'Finish draw' : '先完成抽卡'
                        : lang === 'en' ? 'Need cards' : '車票不足'}
                    </span>
                  )
                )}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="shrink-0 grid grid-cols-3 border-b border-slate-800 bg-slate-950/60">
            <button
              onClick={() => setActiveTab('cards')}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-b-2 transition cursor-pointer ${
                activeTab === 'cards'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              {lang === 'en' ? 'Cards' : '抽卡'}
            </button>
            <button
              onClick={() => setActiveTab('missions')}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-b-2 transition cursor-pointer ${
                activeTab === 'missions'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Ticket className="w-3.5 h-3.5 shrink-0" />
              {lang === 'en' ? 'Missions' : '任務'}
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-b-2 transition cursor-pointer ${
                activeTab === 'routes'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <RouteIcon className="w-3.5 h-3.5 shrink-0" />
              {lang === 'en' ? `Routes(${claimableRoutes.length})` : `路線(${claimableRoutes.length})`}
            </button>
          </div>

          <div className="p-2.5 sm:p-3 overflow-y-auto flex-1 space-y-3">
            {activeTab === 'cards' && (
              <>
                {/* Active Event Card if any */}
                {currentPlayer.activeEvent && (
                  <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-xs">
                    <div className="font-bold text-sky-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      效果中: {currentPlayer.activeEvent.name}
                    </div>
                    <div className="text-slate-300 mt-0.5 text-[11px]">
                      {currentPlayer.activeEvent.description}
                    </div>
                  </div>
                )}

                {/* Train Card Market */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {lang === 'en'
                        ? `Card Market (${game.trainDeck.length} left)`
                        : `車票牌面 (餘 ${game.trainDeck.length})`}
                    </h3>
                    {isDrawingSecond && (
                      <span className="text-[11px] font-bold text-amber-400">
                        {lang === 'en' ? 'Pick 1 more' : '再抽 1 張'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {game.faceUpCards.map((card, idx) => {
                      const style = TRAIN_CARD_STYLES[card];
                      const disabled = !isMyTurn || (isDrawingSecond && card === 'wild');
                      const isPicked =
                        pendingDrawChoice?.type === 'faceUp' &&
                        pendingDrawChoice.index === idx;
                      return (
                        <button
                          key={`${card}-${idx}`}
                          disabled={disabled}
                          onClick={() =>
                            setPendingDrawChoice(
                              isPicked ? null : { type: 'faceUp', index: idx, card }
                            )
                          }
                          className={`h-11 px-1.5 rounded-xl border-2 font-bold text-[11px] shadow transition flex flex-col items-center justify-center leading-tight ${
                            style.bg
                          } ${style.border} ${style.text} ${
                            isPicked
                              ? 'ring-2 ring-amber-300 scale-[1.03]'
                              : ''
                          } ${
                            disabled
                              ? 'opacity-35 cursor-not-allowed'
                              : 'hover:scale-[1.03] cursor-pointer'
                          }`}
                        >
                          <span>
                            {card === 'wild'
                              ? lang === 'en' ? '★ Wild' : '★ 萬能'
                              : getCardLabel(card, lang)}
                          </span>
                          {card === 'wild' && (
                            <span className="text-[9px] opacity-80">
                              {lang === 'en' ? 'Full Turn' : '全回合'}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      onClick={() =>
                        setPendingDrawChoice(
                          pendingDrawChoice?.type === 'deck' ? null : { type: 'deck' }
                        )
                      }
                      disabled={!isMyTurn || (game.trainDeck.length === 0 && game.trainDiscard.length === 0)}
                      className={`h-11 px-1.5 rounded-xl border-2 border-dashed bg-slate-950 text-slate-200 font-bold text-[11px] transition flex items-center justify-center cursor-pointer ${
                        pendingDrawChoice?.type === 'deck'
                          ? 'border-amber-400 ring-2 ring-amber-300'
                          : 'border-slate-600 hover:border-amber-400'
                      }`}
                    >
                      <span>{lang === 'en' ? 'Deck' : '抽牌庫'}</span>
                    </button>
                  </div>

                  {/* Confirmation Bar for Card Draw */}
                  {pendingDrawChoice && (
                    <div className="mt-2 p-2 rounded-xl bg-amber-500/15 border border-amber-400/50 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-amber-200 truncate">
                        {lang === 'en' ? 'Selected: ' : '已選：'}
                        {pendingDrawChoice.type === 'deck'
                          ? lang === 'en' ? 'Deck' : '牌庫盲抽'
                          : getCardLabel(pendingDrawChoice.card, lang)}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            if (pendingDrawChoice.type === 'deck') {
                              onDrawDeck();
                            } else {
                              onDrawFaceUp(pendingDrawChoice.index);
                            }
                            setPendingDrawChoice(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                        >
                          {lang === 'en' ? '✓ Confirm' : '✓ 確認'}
                        </button>
                        <button
                          onClick={() => setPendingDrawChoice(null)}
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                        >
                          {lang === 'en' ? 'Cancel' : '取消'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Special Turn Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={!canStartAction || game.missionDeck.length === 0}
                    onClick={onStartDrawMissions}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition ${
                      canStartAction && game.missionDeck.length > 0
                        ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white cursor-pointer'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <Ticket className="w-4 h-4 text-emerald-400 shrink-0" />
                    {lang === 'en' ? 'Missions' : '抽任務'}
                  </button>

                  <button
                    disabled={!canStartAction}
                    onClick={onDrawEvent}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition ${
                      canStartAction
                        ? 'bg-indigo-600/20 hover:bg-indigo-600/30 border-indigo-500/40 text-indigo-200 cursor-pointer'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                    {lang === 'en' ? 'Event Card' : '列車事件卡'}
                  </button>
                </div>

                {/* Current Player Hand (Hidden when viewing CPU turn) */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    {isViewingBot
                      ? (lang === "en" ? `${currentPlayer.name} (Encrypted Hand)` : `${currentPlayer.name} 手牌（已隱藏）`)
                      : (lang === "en" ? `${currentPlayer.name}'s Hand (${currentPlayer.hand.length} cards)` : `${currentPlayer.name} 的手牌（${currentPlayer.hand.length} 張）`)}
                  </h3>
                  {isViewingBot ? (
                    <div className="p-3 rounded-xl bg-[#0B1325] border border-[#9B5DE5]/40 text-center text-xs text-[#E0AAFF] font-semibold">
                      🔒 {lang === "en" ? `${currentPlayer.name} holds ${currentPlayer.hand.length} cards` : `${currentPlayer.name} 持有 ${currentPlayer.hand.length} 張手牌（思考中...）`}
                    </div>
                  ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {HAND_ORDER.map((color) => {
                      const count = handCounts[color];
                      const style = TRAIN_CARD_STYLES[color];
                      return (
                        <div
                          key={color}
                          className={`rounded-lg p-2 border text-center transition ${
                            count > 0
                              ? `${style.bg} ${style.border} ${style.text}`
                              : 'bg-slate-950/60 border-slate-800 text-slate-600'
                          }`}
                        >
                          <div className="text-[10px] font-bold uppercase truncate">
                            {style.label}
                          </div>
                          <div className="text-base font-extrabold leading-tight">
                            {count}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  )}
                </div>
              </>
            )}

            {activeTab === 'missions' && (
              <>
                {/* Destination Missions */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Destination Missions
                    </h3>
                    {highlightedCities.length > 0 && (
                      <button
                        onClick={() => setHighlightedCities([])}
                        className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                      >
                        Clear Highlight
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {currentPlayer.missions.map((m) => {
                      const done = currentPlayer.completedMissionIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          onClick={() => setHighlightedCities([m.from, m.to])}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                            done
                              ? 'bg-emerald-500/10 border-emerald-500/40'
                              : 'bg-slate-950/80 border-slate-800 hover:border-amber-400/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-white">
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                            )}
                            <span>
                              {getCityDisplayName(m.from)} → {getCityDisplayName(m.to)}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-amber-400">
                            +{m.points}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* NBA Road Trips */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-2">
                    🚇 地鐵路線挑戰 METRO Line Challenges
                  </h3>
                  <div className="space-y-2">
                    {NBA_ROAD_TRIPS.map((rt) => {
                      const done = currentPlayer.completedRoadTripIds.includes(rt.id);
                      return (
                        <button
                          key={rt.id}
                          onClick={() => setHighlightedCities(rt.cities)}
                          className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                            done
                              ? 'bg-amber-500/15 border-amber-400/50'
                              : 'bg-slate-950/80 border-slate-800 hover:border-orange-400/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              {done && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                              {rt.name}
                            </span>
                            <span className="text-xs font-bold text-orange-400">
                              +{rt.bonusPoints} pts
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1">
                            {rt.cities.map(getCityDisplayName).join(' → ')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'routes' && (
              <>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Claimable Routes Right Now
                  </h3>
                  {claimableRoutes.length === 0 ? (
                    <div className="text-xs text-slate-500 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
                      No claimable routes yet. Draw more train cards!
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {claimableRoutes.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => handleSelectRoute(r)}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between text-xs transition cursor-pointer ${
                            selectedRoute?.id === r.id
                              ? 'bg-amber-500/15 border-amber-400'
                              : 'bg-slate-950/80 border-slate-800 hover:border-sky-400/50'
                          }`}
                        >
                          <span className="font-semibold text-white">
                            {getCityDisplayName(r.from)} – {getCityDisplayName(r.to)}
                          </span>
                          <span className="text-[11px] text-slate-300 capitalize">
                            {r.length}× {r.color}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Log */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Match Log
                  </h3>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {game.logs.map((entry) => (
                      <div
                        key={entry.id}
                        className="text-[11px] text-slate-300 bg-slate-950/60 rounded-lg px-2.5 py-1.5 border border-slate-800/70"
                      >
                        <span
                          className="font-bold mr-1"
                          style={{ color: entry.playerColor }}
                        >
                          {entry.playerName}
                        </span>
                        {entry.message}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        )}
      </main>

      {/* Mission Selection Modal (only for the player taking their turn) */}
      {isMyTurn && game.turnState === 'picking_missions' && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white uppercase">
              Choose Destination Missions
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Select at least 1 mission to keep. Unselected missions return to the deck.
            </p>

            <div className="mt-4 space-y-2.5">
              {game.pendingMissions.map((m) => {
                const picked = selectedMissionIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleMissionPick(m.id)}
                    className={`w-full p-3.5 rounded-xl border-2 flex items-center justify-between transition cursor-pointer ${
                      picked
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-semibold text-sm">
                      {getCityDisplayName(m.from)} → {getCityDisplayName(m.to)}
                    </span>
                    <span className="font-bold text-amber-400">+{m.points} pts</span>
                  </button>
                );
              })}
            </div>

            <button
              disabled={selectedMissionIds.length === 0}
              onClick={handleConfirmMissionModal}
              className={`mt-5 w-full py-3 rounded-xl font-bold text-sm transition ${
                selectedMissionIds.length > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Keep {selectedMissionIds.length} Mission
              {selectedMissionIds.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
