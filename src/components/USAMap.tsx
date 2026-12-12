import React, { useState, useRef, useMemo, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, X, Train, Trophy, MapPin } from 'lucide-react';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  CITIES,
  CITY_MAP,
  ROUTES,
  ROUTE_COLOR_HEX,
  getCityLabel,
} from '../data/usaMap';
import { City, Route, Player } from '../types/game';
import { canClaimRoute, getPlayerLiveScore } from '../engine/gameLogic';
import { getPlayerShape, PlayerShapeIcon } from './PlayerShapeIcon';

interface USAMapProps {
  players: Player[];
  currentPlayer: Player;
  activePlayerId?: string;
  localPlayerId?: string;
  claimedRoutes: Record<string, string>;
  canAct: boolean;
  selectedRouteId: string | null;
  highlightedCities: string[];
  onSelectRoute: (route: Route) => void;
  isFullMap?: boolean;
  onToggleFullMap?: () => void;
  lang?: 'zh' | 'en';
}

function getRouteCurve(from: City, to: City, curveOffset = 0) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;

  const midX = 0.25 * from.x + 0.5 * cx + 0.25 * to.x;
  const midY = 0.25 * from.y + 0.5 * cy + 0.25 * to.y;

  const path =
    curveOffset === 0
      ? `M ${from.x} ${from.y} L ${to.x} ${to.y}`
      : `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;

  return { path, midX, midY };
}

export const USAMap: React.FC<USAMapProps> = ({
  players,
  currentPlayer,
  activePlayerId,
  localPlayerId,
  claimedRoutes,
  canAct,
  selectedRouteId,
  highlightedCities,
  onSelectRoute,
  isFullMap = false,
  onToggleFullMap,
  lang = 'zh',
}) => {
  const isEn = lang === 'en';
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midX: number;
    midY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [inspectedPlayerId, setInspectedPlayerId] = useState<string | null>(null);

  const playerColorById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.colorHex;
    return map;
  }, [players]);

  const rankedPlayerIds = useMemo(() => {
    return [...players]
      .sort((a, b) => getPlayerLiveScore(b) - getPlayerLiveScore(a))
      .map((p) => p.id);
  }, [players]);

  // Group players by their current station (only after they claim their first route)
  const playersByStation = useMemo(() => {
    const map: Record<string, Player[]> = {};
    for (const p of players) {
      if (!p.currentStationId || !CITY_MAP[p.currentStationId]) continue;
      const sid = p.currentStationId;
      if (!map[sid]) map[sid] = [];
      map[sid].push(p);
    }
    return map;
  }, [players]);

  const highlightSet = useMemo(() => new Set(highlightedCities), [highlightedCities]);
  const selfId = localPlayerId ?? activePlayerId ?? currentPlayer.id;

  const handleZoomIn = () => setZoom((z) => Math.min(3.2, +(z + 0.3).toFixed(2)));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.3).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Auto-center & fit map when rotating between portrait and landscape
  useEffect(() => {
    let lastLandscape = window.innerWidth > window.innerHeight;
    const onResize = () => {
      const nowLandscape = window.innerWidth > window.innerHeight;
      if (nowLandscape !== lastLandscape) {
        lastLandscape = nowLandscape;
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const isInteractive = Boolean((e.target as HTMLElement).closest('[data-interactive="true"]'));
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchStartRef.current = {
        dist: Math.max(dist, 10),
        zoom,
        midX,
        midY,
        panX: pan.x,
        panY: pan.y,
      };
      setIsDragging(false);
      dragStartRef.current = null;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      return;
    }

    if (isInteractive) return;
    setSelectedCity(null);
    setInspectedPlayerId(null);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = MAP_WIDTH / Math.max(rect.width, 1);
    const scaleY = MAP_HEIGHT / Math.max(rect.height, 1);
    const svgScale = Math.max(scaleX, scaleY);

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const scale = dist / pinchStartRef.current.dist;
      const nextZoom = Math.max(1, Math.min(3.2, +(pinchStartRef.current.zoom * scale).toFixed(2)));
      setZoom(nextZoom);

      if (nextZoom === 1) {
        setPan({ x: 0, y: 0 });
      } else {
        const dx = (midX - pinchStartRef.current.midX) * svgScale;
        const dy = (midY - pinchStartRef.current.midY) * svgScale;
        const maxPanX = (MAP_WIDTH * (nextZoom - 1)) / 2 + 220;
        const maxPanY = (MAP_HEIGHT * (nextZoom - 1)) / 2 + 160;
        setPan({
          x: Math.max(-maxPanX, Math.min(maxPanX, pinchStartRef.current.panX + dx)),
          y: Math.max(-maxPanY, Math.min(maxPanY, pinchStartRef.current.panY + dy)),
        });
      }
      return;
    }

    if (!isDragging || !dragStartRef.current) return;
    const dx = (e.clientX - dragStartRef.current.x) * svgScale;
    const dy = (e.clientY - dragStartRef.current.y) * svgScale;
    const maxPanX = (MAP_WIDTH * (zoom - 1)) / 2 + 220;
    const maxPanY = (MAP_HEIGHT * (zoom - 1)) / 2 + 160;
    setPan({
      x: Math.max(-maxPanX, Math.min(maxPanX, dragStartRef.current.panX + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 1) {
      const remaining = Array.from(activePointersRef.current.values())[0];
      setIsDragging(true);
      dragStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        panX: pan.x,
        panY: pan.y,
      };
    } else if (activePointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      setZoom((z) => {
        const next = Math.max(1, Math.min(3.2, +(z + delta).toFixed(2)));
        if (next === 1) setPan({ x: 0, y: 0 });
        return next;
      });
    }
  };

  const inspectedPlayer = inspectedPlayerId
    ? players.find((p) => p.id === inspectedPlayerId) ?? null
    : null;
  const inspectedPlayerIdx = inspectedPlayer
    ? players.findIndex((p) => p.id === inspectedPlayer.id)
    : -1;

  return (
    <div className="relative w-full h-full bg-[#F1F5F9] overflow-hidden select-none">
      {/* Zoom & Fullscreen Controls */}
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 bg-[#101827]/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-lg">
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-100 transition cursor-pointer"
          title={isEn ? 'Zoom In' : '放大'}
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-100 transition cursor-pointer"
          title={isEn ? 'Zoom Out' : '縮小'}
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-100 transition cursor-pointer"
          title={isEn ? 'Reset View' : '重設視角'}
          aria-label="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        {onToggleFullMap && (
          <button
            onClick={onToggleFullMap}
            className={`px-2 py-1.5 rounded flex items-center gap-1 text-xs font-bold transition cursor-pointer ${
              isFullMap
                ? 'bg-[#14B8A6] text-slate-950 hover:bg-teal-400'
                : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
            }`}
            title={isFullMap ? 'Show Panel' : 'Fullscreen Map'}
          >
            {isFullMap ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Show Panel' : '展開出牌'}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Full Map' : '全幕地圖'}</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Interactive Player Info Popover */}
      {inspectedPlayer && (
        <div className="absolute top-2.5 left-2.5 z-30 bg-[#1E293B]/95 backdrop-blur border border-slate-600/80 rounded-xl p-3 text-xs shadow-2xl w-[225px] text-slate-100">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-700/80">
            <div className="flex items-center gap-2 min-w-0">
              <PlayerShapeIcon
                shape={getPlayerShape(inspectedPlayerIdx, inspectedPlayer.shape)}
                color={inspectedPlayer.colorHex}
                size={18}
              />
              <span className="font-bold text-sm text-white truncate">
                {inspectedPlayer.name}
              </span>
              {inspectedPlayer.id === selfId && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#14B8A6]/20 text-[#14B8A6] font-bold">
                  {isEn ? 'YOU' : '你'}
                </span>
              )}
            </div>
            <button
              onClick={() => setInspectedPlayerId(null)}
              className="p-0.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-2 space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#14B8A6]" />
                {isEn ? 'Station' : '目前車站'}
              </span>
              <span className="font-semibold text-white">
                {getCityLabel(inspectedPlayer.currentStationId ?? 'central', lang)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" />
                {isEn ? 'Rank / Score' : '排名 / 積分'}
              </span>
              <span className="font-bold text-amber-300">
                #{rankedPlayerIds.indexOf(inspectedPlayer.id) + 1} • {getPlayerLiveScore(inspectedPlayer)} {isEn ? 'pts' : '分'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Train className="w-3 h-3 text-sky-400" />
                {isEn ? 'Trains Left' : '剩餘列車'}
              </span>
              <span className="font-semibold text-slate-200">
                {inspectedPlayer.trainsRemaining}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">{isEn ? 'Routes Claimed' : '已佔路線'}</span>
              <span className="font-semibold text-slate-200">
                {inspectedPlayer.claimedRouteIds.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Station Info Popover */}
      {selectedCity && !inspectedPlayer && (
        <div className="absolute top-2.5 left-2.5 z-30 bg-[#1E293B]/95 backdrop-blur border border-slate-600/80 rounded-xl p-3 text-xs shadow-2xl w-[235px] text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-sm text-white flex items-center gap-1.5">
              {selectedCity.isNBA && <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />}
              {getCityLabel(selectedCity, lang)}
            </div>
            <button
              onClick={() => setSelectedCity(null)}
              className="p-0.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {selectedCity.isNBA
              ? isEn
                ? 'Major METRO Interchange Hub'
                : `轉車樞紐：${selectedCity.teams?.join(' / ') ?? ''}`
              : isEn
              ? 'METRO Station'
              : '地鐵車站'}
          </div>
          {(playersByStation[selectedCity.id]?.length ?? 0) > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-700/80 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {isEn ? 'Players Here' : '在此站玩家'}
              </div>
              {playersByStation[selectedCity.id].map((p) => {
                const pIdx = players.findIndex((pl) => pl.id === p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedCity(null);
                      setInspectedPlayerId(p.id);
                    }}
                    className="w-full flex items-center justify-between px-2 py-1 rounded-lg bg-[#263449] hover:bg-slate-700 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 font-semibold text-white">
                      <PlayerShapeIcon shape={getPlayerShape(pIdx, p.shape)} color={p.colorHex} size={14} />
                      {p.name}
                    </span>
                    <span className="text-amber-300 font-bold">{getPlayerLiveScore(p)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className={`w-full h-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <defs>
          <filter id="markerShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#0f172a" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* Clean Light Off-White Map Background */}
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#F1F5F9" />

        <g
          transform={`translate(${MAP_WIDTH / 2 + pan.x}, ${MAP_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
        >
          {/* Subtle transit map grid */}
          <g stroke="#E2E8F0" strokeWidth="1">
            {[200, 400, 600, 800, 1000].map((x) => (
              <line key={`gx-${x}`} x1={x} y1={20} x2={x} y2={MAP_HEIGHT - 20} />
            ))}
            {[160, 320, 480, 640].map((y) => (
              <line key={`gy-${y}`} x1={20} y1={y} x2={MAP_WIDTH - 20} y2={y} />
            ))}
          </g>

          {/* Soft Victoria Harbour water band */}
          <path
            d="M 240,478 Q 480,494 640,490 T 1010,496"
            fill="none"
            stroke="#DBEAFE"
            strokeWidth="42"
            strokeLinecap="round"
          />

          {/* Subtle Brand Watermark */}
          <text
            x="40"
            y="690"
            fill="#94A3B8"
            fontSize="12"
            fontWeight="700"
            letterSpacing="3"
            opacity="0.7"
          >
            {isEn ? 'METRO RUSH • HONG KONG NETWORK' : 'METRO RUSH • 全港鐵路網絡'}
          </text>

          {/* Layer 1: Railway Routes (Muted official METRO colors so player markers dominate) */}
          {ROUTES.map((route) => {
            const from = CITY_MAP[route.from];
            const to = CITY_MAP[route.to];
            if (!from || !to) return null;

            const { path, midX, midY } = getRouteCurve(from, to, route.curveOffset ?? 0);
            const ownerId = claimedRoutes[route.id];
            const isClaimed = Boolean(ownerId);
            const isSelected = selectedRouteId === route.id;
            const claimable =
              canAct && !isClaimed && canClaimRoute(currentPlayer, route, claimedRoutes);

            const strokeColor = isClaimed
              ? playerColorById[ownerId] ?? '#14B8A6'
              : (route.customHex ?? ROUTE_COLOR_HEX[route.color]);
            const ownerIdx = isClaimed ? players.findIndex((p) => p.id === ownerId) : -1;
            const ownerTag = ownerIdx >= 0 ? `P${ownerIdx + 1}` : '';

            return (
              <g
                key={route.id}
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoute(route);
                }}
                className="cursor-pointer"
              >
                {/* Touch hit target */}
                <path d={path} fill="none" stroke="transparent" strokeWidth="18" />

                {/* Selection or claimable subtle highlight */}
                {(isSelected || claimable) && !isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke={isSelected ? '#14B8A6' : '#0284C7'}
                    strokeWidth={isSelected ? 10 : 6.5}
                    strokeOpacity={isSelected ? 0.35 : 0.18}
                    strokeLinecap="round"
                  />
                )}

                {/* White outer casing for claimed routes */}
                {isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="9.5"
                    strokeLinecap="round"
                  />
                )}

                {/* Main track line */}
                <path
                  d={path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isClaimed ? 6 : 2.8}
                  strokeDasharray={isClaimed ? 'none' : '7 5'}
                  strokeLinecap="round"
                  opacity={isClaimed ? 0.95 : claimable ? 0.85 : 0.52}
                />

                {/* Crisp white train dashes on claimed routes */}
                {isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    strokeDasharray="5 6"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                )}

                {/* Midpoint Badge: Owner Tag when claimed, Route Length when unclaimed */}
                {isClaimed ? (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle r="9.5" fill={strokeColor} stroke="#ffffff" strokeWidth="2" />
                    <text
                      y="3.2"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="8"
                      fontWeight="800"
                    >
                      {ownerTag}
                    </text>
                  </g>
                ) : (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle
                      r={isSelected ? 9.5 : 8}
                      fill="#ffffff"
                      stroke={isSelected ? '#14B8A6' : strokeColor}
                      strokeWidth={isSelected ? 2.2 : 1.6}
                    />
                    <text
                      y="3.2"
                      textAnchor="middle"
                      fill="#334155"
                      fontSize="9"
                      fontWeight="700"
                    >
                      {route.length}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Layer 2: Station Markers & Readable Labels */}
          {CITIES.map((city) => {
            const isHighlighted = highlightSet.has(city.id);
            const isSelectedCity = selectedCity?.id === city.id;
            const label = getCityLabel(city, lang);

            return (
              <g
                key={city.id}
                transform={`translate(${city.x}, ${city.y})`}
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setInspectedPlayerId(null);
                  setSelectedCity((prev) => (prev?.id === city.id ? null : city));
                }}
                className="cursor-pointer"
              >
                {(isHighlighted || isSelectedCity) && (
                  <circle
                    r={city.isNBA ? 14 : 11}
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                  />
                )}

                {city.isNBA ? (
                  /* Clean Interchange Hub Marker */
                  <g>
                    <circle
                      r="7.5"
                      fill="#ffffff"
                      stroke="#DC2626"
                      strokeWidth="2.6"
                    />
                    <circle r="2.6" fill="#DC2626" />
                  </g>
                ) : (
                  /* Standard METRO Station Marker */
                  <circle
                    r="4.8"
                    fill="#ffffff"
                    stroke="#64748B"
                    strokeWidth="2"
                  />
                )}

                {/* Readable Station Label with light halo */}
                <text
                  x={city.labelDx ?? 0}
                  y={city.labelDy ?? -12}
                  textAnchor={city.labelAnchor ?? 'middle'}
                  fontSize={city.isNBA ? '10.2' : '9'}
                  fontWeight={city.isNBA ? '700' : '600'}
                  fill={isHighlighted || isSelectedCity ? '#0F766E' : city.isNBA ? '#1E293B' : '#475569'}
                  stroke="#F1F5F9"
                  strokeWidth="3.2"
                  paintOrder="stroke"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Layer 3: Player Movement Indicators (Most recent claimed route dashed highlight) */}
          {players.map((p) => {
            if (!p.lastRouteId) return null;
            const lastRoute = ROUTES.find((r) => r.id === p.lastRouteId);
            if (!lastRoute) return null;
            const from = CITY_MAP[lastRoute.from];
            const to = CITY_MAP[lastRoute.to];
            if (!from || !to) return null;
            const { path } = getRouteCurve(from, to, (lastRoute.curveOffset ?? 0) + 12);
            return (
              <path
                key={`move-${p.id}`}
                d={path}
                fill="none"
                stroke={p.colorHex}
                strokeWidth="2.5"
                strokeDasharray="4 4"
                strokeLinecap="round"
                opacity="0.7"
                pointerEvents="none"
              />
            );
          })}

          {/* Layer 4 (TOP): Multiplayer Player Markers with Radial Overlap Management */}
          {Object.entries(playersByStation).map(([stationId, group]) => {
            const station = CITY_MAP[stationId];
            if (!station) return null;
            const count = group.length;
            const radius = count === 1 ? 0 : count === 2 ? 19 : 23;

            return group.map((player, idxInGroup) => {
              const pIdx = players.findIndex((p) => p.id === player.id);
              const shape = getPlayerShape(pIdx, player.shape);
              const isSelf = player.id === selfId;
              const isActiveTurn = player.id === (activePlayerId ?? currentPlayer.id);

              const angle = count === 1 ? -Math.PI / 2 : -Math.PI / 2 + (2 * Math.PI * idxInGroup) / count;
              const offsetX = count === 1 ? 0 : Math.cos(angle) * radius;
              const offsetY = count === 1 ? -16 : Math.sin(angle) * radius;
              const mx = station.x + offsetX;
              const my = station.y + offsetY;

              const shortLabel = isSelf
                ? isEn ? 'YOU' : '你'
                : player.name.length > 6
                ? `${player.name.slice(0, 5)}…`
                : player.name;

              const labelY = offsetY > 6 ? 21 : -15;

              return (
                <g key={`marker-${player.id}`} className="mtr-marker-move">
                  {/* Subtle tether line linking offset marker to its station */}
                  <line
                    x1={station.x}
                    y1={station.y}
                    x2={mx}
                    y2={my}
                    stroke="#475569"
                    strokeWidth="1.3"
                    strokeDasharray="2 2"
                    opacity="0.55"
                    pointerEvents="none"
                  />

                  <g
                    transform={`translate(${mx}, ${my})`}
                    data-interactive="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCity(null);
                      setInspectedPlayerId((prev) => (prev === player.id ? null : player.id));
                    }}
                    className="cursor-pointer"
                    filter="url(#markerShadow)"
                  >
                    {/* Current Player / Active Turn Pulse Ring */}
                    {(isSelf || isActiveTurn) && (
                      <circle
                        r="15"
                        fill="none"
                        stroke={isSelf ? '#14B8A6' : '#F59E0B'}
                        strokeWidth="2.8"
                        className="mtr-pulse-ring"
                      />
                    )}

                    {/* Subtle dark outer border */}
                    <circle r="12.5" fill="none" stroke="#0F172A" strokeWidth="1" opacity="0.25" />

                    {/* Unique Geometric Player Shape with Thick White Outline */}
                    {shape === 'circle' && (
                      <circle r="10.5" fill={player.colorHex} stroke="#ffffff" strokeWidth="3" />
                    )}
                    {shape === 'triangle' && (
                      <polygon
                        points="0,-11.5 11,9 -11,9"
                        fill={player.colorHex}
                        stroke="#ffffff"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                    )}
                    {shape === 'square' && (
                      <rect
                        x="-9.5"
                        y="-9.5"
                        width="19"
                        height="19"
                        rx="3.5"
                        fill={player.colorHex}
                        stroke="#ffffff"
                        strokeWidth="2.8"
                      />
                    )}
                    {shape === 'diamond' && (
                      <polygon
                        points="0,-12 12,0 0,12 -12,0"
                        fill={player.colorHex}
                        stroke="#ffffff"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                    )}
                    {shape === 'pentagon' && (
                      <polygon
                        points="0,-11.5 11,-3.5 6.8,9.5 -6.8,9.5 -11,-3.5"
                        fill={player.colorHex}
                        stroke="#ffffff"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                    )}

                    {/* Compact High-Contrast Name Pill */}
                    <g transform={`translate(0, ${labelY})`}>
                      <rect
                        x="-22"
                        y="-7.5"
                        width="44"
                        height="13.5"
                        rx="4"
                        fill={isSelf ? '#101827' : '#1E293B'}
                        stroke={isSelf ? '#14B8A6' : '#ffffff'}
                        strokeWidth={isSelf ? '1.3' : '0.8'}
                        opacity="0.94"
                      />
                      <text
                        y="2"
                        textAnchor="middle"
                        fill={isSelf ? '#5EEAD4' : '#F8FAFC'}
                        fontSize="7.8"
                        fontWeight="800"
                      >
                        {shortLabel}
                      </text>
                    </g>
                  </g>
                </g>
              );
            });
          })}
        </g>
      </svg>
    </div>
  );
};
